
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, Sparkles, BookHeart, Plus, Trash2, Pencil,
  Check, X, Mail, Lock, Star, Flower2
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import './InnerWorld.css'

type MoodEntry = {
  id: string
  mood: string
  note: string
  date: string
}

type JournalEntry = {
  id: string
  title: string
  content: string
  date: string
}

type FutureLetter = {
  id: string
  title: string
  content: string
  unlockDate: string
  createdAt: string
}

const moods = [
  { name: 'Radiant', emoji: '☀️', message: 'You are glowing today.' },
  { name: 'Happy', emoji: '🌷', message: 'Let yourself enjoy this happiness.' },
  { name: 'Calm', emoji: '🕊️', message: 'There is beauty in your peace.' },
  { name: 'Okay', emoji: '🌿', message: 'You do not need to feel extraordinary every day.' },
  { name: 'Anxious', emoji: '☁️', message: 'Take one gentle breath at a time.' },
  { name: 'Sad', emoji: '🌧️', message: 'You are allowed to have difficult days.' },
  { name: 'Overwhelmed', emoji: '🦋', message: 'You can take things one step at a time.' },
]

const affirmations = [
  'I am becoming the woman I once dreamed of being.',
  'I deserve love, kindness and beautiful things.',
  'I am allowed to take up space and be seen.',
  'My worth is not measured by my productivity.',
  'I trust myself to figure things out.',
  'I am proud of how far I have come.',
  'I do not need to rush my becoming.',
  'I can begin again as many times as I need.',
  'I am worthy even on the days I do nothing.',
  'I choose to speak to myself with love.',
]

const JOURNAL_KEY = 'as-within-journal'
const MOOD_KEY = 'as-within-moods'
const LETTER_KEY = 'as-within-future-letters'
const FAVORITE_KEY = 'as-within-favorite-affirmations'

function getTodayKey() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function readLocal<T>(key: string): T[] {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function InnerWorld() {
  const [moodsSaved, setMoodsSaved] = useState<MoodEntry[]>([])
  const [journal, setJournal] = useState<JournalEntry[]>([])
  const [letters, setLetters] = useState<FutureLetter[]>([])
  const [favorites, setFavorites] = useState<string[]>([])

  const [selectedMood, setSelectedMood] = useState('')
  const [moodNote, setMoodNote] = useState('')

  const [journalTitle, setJournalTitle] = useState('')
  const [journalContent, setJournalContent] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  const [letterTitle, setLetterTitle] = useState('')
  const [letterContent, setLetterContent] = useState('')
  const [unlockDate, setUnlockDate] = useState('')
  const [openLetter, setOpenLetter] = useState<FutureLetter | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const today = getTodayKey()

  const [affirmationIndex, setAffirmationIndex] = useState(
    () => Math.floor(Math.random() * affirmations.length)
  )

  // Load all Inner World data and migrate existing local data.
  useEffect(() => {
    let active = true

    const loadData = async () => {
      setLoading(true)
      setMessage('')

      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        const user = userData.user
        if (!user) throw new Error('Please log in to access your Inner World.')

        const [
          moodResult,
          journalResult,
          letterResult,
          favoriteResult
        ] = await Promise.all([
          supabase
            .from('inner_mood_entries')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),

          supabase
            .from('journal_entries')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),

          supabase
            .from('future_letters')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),

          supabase
            .from('favorite_affirmations')
            .select('*')
            .eq('user_id', user.id)
        ])

        if (moodResult.error) throw moodResult.error
        if (journalResult.error) throw journalResult.error
        if (letterResult.error) throw letterResult.error
        if (favoriteResult.error) throw favoriteResult.error

        const cloudMoods: MoodEntry[] = (moodResult.data || []).map(item => ({
          id: item.id,
          mood: item.mood,
          note: item.note || '',
          date: item.mood_date
        }))

        const cloudJournal: JournalEntry[] = (journalResult.data || []).map(item => ({
          id: item.id,
          title: item.title || 'My journal',
          content: item.content,
          date: item.entry_date
        }))

        const cloudLetters: FutureLetter[] = (letterResult.data || []).map(item => ({
          id: item.id,
          title: item.title,
          content: item.content,
          unlockDate: item.unlock_date,
          createdAt: item.created_at
        }))

        const cloudFavorites: string[] = (favoriteResult.data || []).map(
          item => item.affirmation
        )

        // Migrate old mood entries from localStorage.
        const oldMoods = readLocal<MoodEntry>(MOOD_KEY)

        for (const item of oldMoods) {
          const alreadyExists = cloudMoods.some(
            saved => saved.mood === item.mood &&
              saved.date === item.date &&
              saved.note === item.note
          )

          if (!alreadyExists) {
            const { data, error } = await supabase
              .from('inner_mood_entries')
              .insert({
                user_id: user.id,
                mood: item.mood,
                note: item.note || '',
                mood_date: item.date
              })
              .select()
              .single()

            if (error) throw error

            cloudMoods.push({
              id: data.id,
              mood: data.mood,
              note: data.note || '',
              date: data.mood_date
            })
          }
        }

        // Migrate old journal entries.
        const oldJournal = readLocal<JournalEntry>(JOURNAL_KEY)

        for (const item of oldJournal) {
          const alreadyExists = cloudJournal.some(
            saved => saved.title === item.title &&
              saved.content === item.content &&
              saved.date === item.date
          )

          if (!alreadyExists) {
            const { data, error } = await supabase
              .from('journal_entries')
              .insert({
                user_id: user.id,
                title: item.title,
                content: item.content,
                entry_date: item.date
              })
              .select()
              .single()

            if (error) throw error

            cloudJournal.push({
              id: data.id,
              title: data.title,
              content: data.content,
              date: data.entry_date
            })
          }
        }

        // Migrate old future letters.
        const oldLetters = readLocal<FutureLetter>(LETTER_KEY)

        for (const item of oldLetters) {
          const alreadyExists = cloudLetters.some(
            saved => saved.title === item.title &&
              saved.content === item.content &&
              saved.unlockDate === item.unlockDate
          )

          if (!alreadyExists) {
            const { data, error } = await supabase
              .from('future_letters')
              .insert({
                user_id: user.id,
                title: item.title,
                content: item.content,
                unlock_date: item.unlockDate,
                created_at: item.createdAt || new Date().toISOString()
              })
              .select()
              .single()

            if (error) throw error

            cloudLetters.push({
              id: data.id,
              title: data.title,
              content: data.content,
              unlockDate: data.unlock_date,
              createdAt: data.created_at
            })
          }
        }

        // Migrate saved affirmations.
        const oldFavorites = readLocal<string>(FAVORITE_KEY)

        for (const affirmation of oldFavorites) {
          if (!cloudFavorites.includes(affirmation)) {
            const { error } = await supabase
              .from('favorite_affirmations')
              .insert({
                user_id: user.id,
                affirmation
              })

            if (error && error.code !== '23505') throw error
            cloudFavorites.push(affirmation)
          }
        }

        if (!active) return

        cloudMoods.sort((a, b) => b.date.localeCompare(a.date))
        cloudJournal.sort((a, b) => b.date.localeCompare(a.date))
        cloudLetters.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

        setMoodsSaved(cloudMoods)
        setJournal(cloudJournal)
        setLetters(cloudLetters)
        setFavorites([...new Set(cloudFavorites)])

        // Refresh local backups after loading and migration.
        localStorage.setItem(MOOD_KEY, JSON.stringify(cloudMoods))
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(cloudJournal))
        localStorage.setItem(LETTER_KEY, JSON.stringify(cloudLetters))
        localStorage.setItem(FAVORITE_KEY, JSON.stringify([...new Set(cloudFavorites)]))
      } catch (error) {
        console.error('Inner World loading error:', error)
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : 'Could not load your Inner World data.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [])

  // Keep local backups updated.
  useEffect(() => {
    localStorage.setItem(MOOD_KEY, JSON.stringify(moodsSaved))
  }, [moodsSaved])

  useEffect(() => {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal))
  }, [journal])

  useEffect(() => {
    localStorage.setItem(LETTER_KEY, JSON.stringify(letters))
  }, [letters])

  useEffect(() => {
    localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites))
  }, [favorites])

  const saveMood = async () => {
    if (!selectedMood || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please log in again.')

      const { data, error } = await supabase
        .from('inner_mood_entries')
        .insert({
          user_id: userData.user.id,
          mood: selectedMood,
          note: moodNote.trim(),
          mood_date: today
        })
        .select()
        .single()

      if (error) throw error

      const entry: MoodEntry = {
        id: data.id,
        mood: data.mood,
        note: data.note || '',
        date: data.mood_date
      }

      setMoodsSaved(prev => [entry, ...prev])
      setSelectedMood('')
      setMoodNote('')
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not save your mood.')
    } finally {
      setSaving(false)
    }
  }

  const todayMood = moodsSaved.find(item => item.date === today)

  const addJournal = async () => {
    if (!journalTitle.trim() || !journalContent.trim() || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please log in again.')

      const { data, error } = await supabase
        .from('journal_entries')
        .insert({
          user_id: userData.user.id,
          title: journalTitle.trim(),
          content: journalContent.trim(),
          entry_date: today
        })
        .select()
        .single()

      if (error) throw error

      const entry: JournalEntry = {
        id: data.id,
        title: data.title,
        content: data.content,
        date: data.entry_date
      }

      setJournal(prev => [entry, ...prev])
      setJournalTitle('')
      setJournalContent('')
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not save your journal entry.')
    } finally {
      setSaving(false)
    }
  }

  const startJournalEdit = (entry: JournalEntry) => {
    setEditingId(entry.id)
    setEditTitle(entry.title)
    setEditContent(entry.content)
  }

  const saveJournalEdit = async (id: string) => {
    if (!editTitle.trim() || !editContent.trim() || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('journal_entries')
        .update({
          title: editTitle.trim(),
          content: editContent.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (error) throw error

      setJournal(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, title: editTitle.trim(), content: editContent.trim() }
            : item
        )
      )

      setEditingId(null)
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not update your journal entry.')
    } finally {
      setSaving(false)
    }
  }

  const deleteJournal = async (id: string) => {
    if (saving) return

    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', id)

      if (error) throw error

      setJournal(prev => prev.filter(item => item.id !== id))
      if (editingId === id) setEditingId(null)
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not delete your journal entry.')
    } finally {
      setSaving(false)
    }
  }

  const addLetter = async () => {
    if (!letterTitle.trim() || !letterContent.trim() || !unlockDate || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please log in again.')

      const { data, error } = await supabase
        .from('future_letters')
        .insert({
          user_id: userData.user.id,
          title: letterTitle.trim(),
          content: letterContent.trim(),
          unlock_date: unlockDate
        })
        .select()
        .single()

      if (error) throw error

      const letter: FutureLetter = {
        id: data.id,
        title: data.title,
        content: data.content,
        unlockDate: data.unlock_date,
        createdAt: data.created_at
      }

      setLetters(prev => [letter, ...prev])
      setLetterTitle('')
      setLetterContent('')
      setUnlockDate('')
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not seal your letter.')
    } finally {
      setSaving(false)
    }
  }

  const deleteLetter = async (id: string) => {
    if (saving) return

    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('future_letters')
        .delete()
        .eq('id', id)

      if (error) throw error

      setLetters(prev => prev.filter(item => item.id !== id))

      if (openLetter?.id === id) setOpenLetter(null)
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not delete your letter.')
    } finally {
      setSaving(false)
    }
  }

  const toggleFavorite = async (value: string) => {
    if (saving) return

    setSaving(true)
    setMessage('')

    const isFavorite = favorites.includes(value)

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please log in again.')

      if (isFavorite) {
        const { error } = await supabase
          .from('favorite_affirmations')
          .delete()
          .eq('user_id', userData.user.id)
          .eq('affirmation', value)

        if (error) throw error

        setFavorites(prev => prev.filter(item => item !== value))
      } else {
        const { error } = await supabase
          .from('favorite_affirmations')
          .insert({
            user_id: userData.user.id,
            affirmation: value
          })

        if (error) throw error

        setFavorites(prev => [...prev, value])
      }
    } catch (error) {
      console.error(error)
      setMessage(error instanceof Error ? error.message : 'Could not update your saved affirmations.')
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const currentAffirmation = affirmations[affirmationIndex]

  if (loading) {
    return (
      <section className="inner-section" id="inner-world">
        <div className="inner-heading">
          <span className="inner-eyebrow">
            <Heart size={14} /> COME HOME TO YOURSELF
          </span>
          <h2>Welcome to your Inner World</h2>
          <p>Gathering your little moments and memories...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="inner-section" id="inner-world">
      <div className="inner-heading">
        <span className="inner-eyebrow">
          <Heart size={14} /> COME HOME TO YOURSELF
        </span>
        <h2>Welcome to your Inner World</h2>
        <p>
          A gentle reminder that you deserve the same love you give to the world.
        </p>
      </div>

      {message && (
        <div className="inner-error-message" role="alert">
          {message}
        </div>
      )}

      {/* MOOD GARDEN */}
      <div className="inner-card mood-card">
        <div className="inner-card-heading">
          <div>
            <span className="inner-eyebrow">CHECK IN WITH YOURSELF</span>
            <h3>How is your heart today?</h3>
          </div>
          <Flower2 size={25} />
        </div>

        {todayMood ? (
          <div className="mood-already-saved">
            <span className="mood-big-emoji">
              {moods.find(m => m.name === todayMood.mood)?.emoji}
            </span>
            <div>
              <h4>You checked in today: {todayMood.mood}</h4>
              <p>{todayMood.note || 'Thank you for listening to yourself.'}</p>
            </div>
          </div>
        ) : (
          <>
            <p className="inner-muted">
              There is no right or wrong way to feel. Choose what feels closest.
            </p>

            <div className="mood-options">
              {moods.map(mood => (
                <button
                  key={mood.name}
                  className={`mood-option ${selectedMood === mood.name ? 'chosen' : ''}`}
                  onClick={() => setSelectedMood(mood.name)}
                  disabled={saving}
                >
                  <span>{mood.emoji}</span>
                  <small>{mood.name}</small>
                </button>
              ))}
            </div>

            {selectedMood && (
              <motion.div
                className="mood-note-area"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p>
                  {moods.find(m => m.name === selectedMood)?.message}
                </p>
                <textarea
                  value={moodNote}
                  onChange={e => setMoodNote(e.target.value)}
                  placeholder="Would you like to tell yourself anything about today?"
                  rows={2}
                />
                <button
                  className="inner-primary-btn"
                  onClick={saveMood}
                  disabled={saving}
                >
                  <Heart size={15} /> {saving ? 'Saving...' : "Save today's mood"}
                </button>
              </motion.div>
            )}
          </>
        )}

        <div className="mood-history">
          <h4>Your recent check-ins</h4>
          {moodsSaved.length === 0 ? (
            <p className="inner-empty-text">Your mood journey will appear here.</p>
          ) : (
            moodsSaved.slice(0, 7).map(item => (
              <div className="mood-history-item" key={item.id}>
                <span>{moods.find(m => m.name === item.mood)?.emoji}</span>
                <strong>{item.mood}</strong>
                <small>{formatDate(item.date)}</small>
                {item.note && <p>{item.note}</p>}
              </div>
            ))
          )}
        </div>
      </div>

      {/* SELF LOVE */}
      <div className="inner-card affirmation-card">
        <div className="affirmation-decoration">
          <Sparkles size={26} />
        </div>
        <span className="inner-eyebrow">A NOTE TO YOUR SOUL</span>
        <h3>A little self-love reminder</h3>
        <blockquote>“{currentAffirmation}”</blockquote>

        <div className="affirmation-actions">
          <button
            className="inner-primary-btn"
            onClick={() => setAffirmationIndex(prev => (prev + 1) % affirmations.length)}
          >
            <Sparkles size={15} /> Another reminder
          </button>
          <button
            className={`inner-favorite-btn ${favorites.includes(currentAffirmation) ? 'is-favorite' : ''}`}
            onClick={() => toggleFavorite(currentAffirmation)}
            disabled={saving}
          >
            <Heart size={16} fill={favorites.includes(currentAffirmation) ? 'currentColor' : 'none'} />
            {favorites.includes(currentAffirmation) ? 'Saved' : 'Save affirmation'}
          </button>
        </div>

        <div className="favorite-list">
          <h4><Heart size={15} /> Your saved affirmations</h4>
          {favorites.length === 0 ? (
            <p className="inner-empty-text">Save the words you want to remember.</p>
          ) : (
            favorites.map(item => (
              <div className="favorite-item" key={item}>
                <span>“{item}”</span>
                <button
                  onClick={() => toggleFavorite(item)}
                  aria-label="Remove favorite"
                  disabled={saving}
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* JOURNAL */}
      <div className="inner-card journal-card">
        <div className="inner-card-heading">
          <div>
            <span className="inner-eyebrow">YOUR THOUGHTS ARE SAFE HERE</span>
            <h3>Dear Diary...</h3>
          </div>
          <BookHeart size={25} />
        </div>

        <p className="inner-muted">
          No perfect words needed. Just you, being honest with yourself.
        </p>

        <div className="journal-form">
          <input
            value={journalTitle}
            onChange={e => setJournalTitle(e.target.value)}
            placeholder="Give today's entry a title..."
          />
          <textarea
            value={journalContent}
            onChange={e => setJournalContent(e.target.value)}
            placeholder="Dear diary, today I..."
            rows={5}
          />
          <button
            className="inner-primary-btn"
            onClick={addJournal}
            disabled={!journalTitle.trim() || !journalContent.trim() || saving}
          >
            <Plus size={16} /> {saving ? 'Saving...' : 'Save journal entry'}
          </button>
        </div>

        <div className="journal-history">
          <h4>Your journal pages ({journal.length})</h4>

          {journal.length === 0 ? (
            <div className="inner-empty-state">
              <BookHeart size={25} />
              <p>Your first page is waiting to be written.</p>
            </div>
          ) : (
            journal.map(entry => (
              <motion.article className="journal-entry" key={entry.id}>
                {editingId === entry.id ? (
                  <div className="journal-edit-form">
                    <input
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                    />
                    <textarea
                      value={editContent}
                      onChange={e => setEditContent(e.target.value)}
                      rows={4}
                    />
                    <div className="inner-actions">
                      <button
                        onClick={() => saveJournalEdit(entry.id)}
                        disabled={saving}
                      >
                        <Check size={14} /> Save
                      </button>
                      <button onClick={() => setEditingId(null)} disabled={saving}>
                        <X size={14} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="journal-entry-top">
                      <div>
                        <span>{formatDate(entry.date)}</span>
                        <h4>{entry.title}</h4>
                      </div>
                      <div className="journal-entry-actions">
                        <button
                          onClick={() => startJournalEdit(entry)}
                          aria-label="Edit entry"
                          disabled={saving}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deleteJournal(entry.id)}
                          aria-label="Delete entry"
                          disabled={saving}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p>{entry.content}</p>
                  </>
                )}
              </motion.article>
            ))
          )}
        </div>
      </div>

      {/* FUTURE LETTERS */}
      <div className="inner-card future-letter-card">
        <div className="inner-card-heading">
          <div>
            <span className="inner-eyebrow">A MESSAGE THROUGH TIME</span>
            <h3>Letters to Future Me</h3>
          </div>
          <Mail size={25} />
        </div>

        <p className="inner-muted">
          Write to the woman you're becoming. Choose a date when you would
          like to open your letter.
        </p>

        <div className="journal-form">
          <input
            value={letterTitle}
            onChange={e => setLetterTitle(e.target.value)}
            placeholder="e.g. To me, one year from now..."
          />
          <textarea
            value={letterContent}
            onChange={e => setLetterContent(e.target.value)}
            placeholder="Dear future me, I hope you remember..."
            rows={5}
          />
          <label htmlFor="letter-date">When should this letter unlock?</label>
          <input
            id="letter-date"
            type="date"
            min={today}
            value={unlockDate}
            onChange={e => setUnlockDate(e.target.value)}
          />
          <button
            className="inner-primary-btn"
            onClick={addLetter}
            disabled={!letterTitle.trim() || !letterContent.trim() || !unlockDate || saving}
          >
            <Mail size={16} /> {saving ? 'Sealing...' : 'Seal my letter'}
          </button>
        </div>

        <div className="letter-list">
          <h4>Your sealed letters ({letters.length})</h4>
          {letters.length === 0 ? (
            <p className="inner-empty-text">Your future self is waiting for your words.</p>
          ) : (
            letters.map(letter => {
              const unlocked = letter.unlockDate <= today

              return (
                <div className="letter-item" key={letter.id}>
                  <div className="letter-item-icon">
                    {unlocked ? <Mail size={19} /> : <Lock size={19} />}
                  </div>
                  <div>
                    <h4>{letter.title}</h4>
                    <p>
                      {unlocked
                        ? `Ready to open · ${formatDate(letter.unlockDate)}`
                        : `Opens on ${formatDate(letter.unlockDate)}`}
                    </p>
                  </div>
                  {unlocked && (
                    <button onClick={() => setOpenLetter(letter)}>
                      Open letter
                    </button>
                  )}
                  <button
                    className="letter-delete"
                    onClick={() => deleteLetter(letter.id)}
                    aria-label="Delete letter"
                    disabled={saving}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="inner-closing">
        <Star size={18} />
        <p>You are a work of art, still in progress. Be gentle with yourself.</p>
        <span>♡</span>
      </div>

      <AnimatePresence>
        {openLetter && (
          <motion.div
            className="inner-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenLetter(null)}
          >
            <motion.div
              className="inner-letter-modal"
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={e => e.stopPropagation()}
            >
              <button className="inner-modal-close" onClick={() => setOpenLetter(null)}>
                <X size={19} />
              </button>
              <Mail size={29} />
              <span>A LETTER FROM YOUR PAST SELF</span>
              <h3>{openLetter.title}</h3>
              <p className="letter-modal-date">
                Written on {formatDate(openLetter.createdAt.slice(0, 10))}
              </p>
              <div className="letter-modal-content">{openLetter.content}</div>
              <p className="letter-modal-signoff">With love, from a past version of you ♡</p>
              <button className="inner-primary-btn" onClick={() => setOpenLetter(null)}>
                <Heart size={15} /> Close with love
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default InnerWorld

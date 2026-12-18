
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart, Sparkles, BookHeart, Plus, Trash2, Pencil,
  Check, X, Mail, Lock, Star, Flower2
} from 'lucide-react'
import './InnerWorld.css'

type MoodEntry = {
  id: number
  mood: string
  note: string
  date: string
}

type JournalEntry = {
  id: number
  title: string
  content: string
  date: string
}

type FutureLetter = {
  id: number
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

function InnerWorld() {
  const [moodsSaved, setMoodsSaved] = useState<MoodEntry[]>([])
  const [journal, setJournal] = useState<JournalEntry[]>([])
  const [letters, setLetters] = useState<FutureLetter[]>([])
  const [favorites, setFavorites] = useState<string[]>([])

  const [selectedMood, setSelectedMood] = useState('')
  const [moodNote, setMoodNote] = useState('')

  const [journalTitle, setJournalTitle] = useState('')
  const [journalContent, setJournalContent] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  const [letterTitle, setLetterTitle] = useState('')
  const [letterContent, setLetterContent] = useState('')
  const [unlockDate, setUnlockDate] = useState('')
  const [openLetter, setOpenLetter] = useState<FutureLetter | null>(null)

  const today = new Date().toISOString().slice(0, 10)
  const [affirmationIndex, setAffirmationIndex] = useState(
    () => Math.floor(Math.random() * affirmations.length)
  )

  useEffect(() => {
    const load = <T,>(key: string, setter: (value: T) => void) => {
      try {
        const saved = localStorage.getItem(key)
        if (saved) setter(JSON.parse(saved))
      } catch {
        console.error(`Could not load ${key}`)
      }
    }

    load<MoodEntry[]>(MOOD_KEY, setMoodsSaved)
    load<JournalEntry[]>(JOURNAL_KEY, setJournal)
    load<FutureLetter[]>(LETTER_KEY, setLetters)
    load<string[]>(FAVORITE_KEY, setFavorites)
  }, [])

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

  const saveMood = () => {
    if (!selectedMood) return

    const entry: MoodEntry = {
      id: Date.now(),
      mood: selectedMood,
      note: moodNote.trim(),
      date: today,
    }

    setMoodsSaved(prev => [entry, ...prev])
    setSelectedMood('')
    setMoodNote('')
  }

  const todayMood = moodsSaved.find(item => item.date === today)

  const addJournal = () => {
    if (!journalTitle.trim() || !journalContent.trim()) return

    const entry: JournalEntry = {
      id: Date.now(),
      title: journalTitle.trim(),
      content: journalContent.trim(),
      date: today,
    }

    setJournal(prev => [entry, ...prev])
    setJournalTitle('')
    setJournalContent('')
  }

  const startJournalEdit = (entry: JournalEntry) => {
    setEditingId(entry.id)
    setEditTitle(entry.title)
    setEditContent(entry.content)
  }

  const saveJournalEdit = (id: number) => {
    if (!editTitle.trim() || !editContent.trim()) return

    setJournal(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, title: editTitle.trim(), content: editContent.trim() }
          : item
      )
    )
    setEditingId(null)
  }

  const addLetter = () => {
    if (!letterTitle.trim() || !letterContent.trim() || !unlockDate) return

    const letter: FutureLetter = {
      id: Date.now(),
      title: letterTitle.trim(),
      content: letterContent.trim(),
      unlockDate,
      createdAt: new Date().toISOString(),
    }

    setLetters(prev => [letter, ...prev])
    setLetterTitle('')
    setLetterContent('')
    setUnlockDate('')
  }

  const toggleFavorite = (value: string) => {
    setFavorites(prev =>
      prev.includes(value)
        ? prev.filter(item => item !== value)
        : [...prev, value]
    )
  }

  const formatDate = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const currentAffirmation = affirmations[affirmationIndex]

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
                <button className="inner-primary-btn" onClick={saveMood}>
                  <Heart size={15} /> Save today's mood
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
                <button onClick={() => toggleFavorite(item)} aria-label="Remove favorite">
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
            disabled={!journalTitle.trim() || !journalContent.trim()}
          >
            <Plus size={16} /> Save journal entry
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
                      <button onClick={() => saveJournalEdit(entry.id)}>
                        <Check size={14} /> Save
                      </button>
                      <button onClick={() => setEditingId(null)}>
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
                        <button onClick={() => startJournalEdit(entry)} aria-label="Edit entry">
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setJournal(prev => prev.filter(item => item.id !== entry.id))}
                          aria-label="Delete entry"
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
            disabled={!letterTitle.trim() || !letterContent.trim() || !unlockDate}
          >
            <Mail size={16} /> Seal my letter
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
                    onClick={() => setLetters(prev => prev.filter(item => item.id !== letter.id))}
                    aria-label="Delete letter"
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


import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Star, Sparkles, Plus, Trash2, Pencil, X, Check,
  Trophy, Heart, GraduationCap, Briefcase, Sun, Gem,
  Search, RotateCcw
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import './BecomingJourney.css'

type Milestone = {
  id: string
  title: string
  description: string
  category: string
  date: string
}

const categories = [
  { name: 'Achievement', icon: Trophy, emoji: '🏆' },
  { name: 'Personal Growth', icon: Heart, emoji: '🌷' },
  { name: 'Education', icon: GraduationCap, emoji: '📚' },
  { name: 'Career', icon: Briefcase, emoji: '💼' },
  { name: 'A Happy Moment', icon: Sun, emoji: '☀️' },
  { name: 'Something Special', icon: Gem, emoji: '💎' },
]

const STORAGE_KEY = 'as-within-milestones'

function BecomingJourney() {
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loaded, setLoaded] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Achievement')
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [editDate, setEditDate] = useState('')

  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  // Load milestones from Supabase and migrate old local data if needed.
  useEffect(() => {
    const loadMilestones = async () => {
      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        const user = userData.user

        if (!user) {
          setMessage('Please log in to access your journey.')
          return
        }

        const { data, error } = await supabase
          .from('journey_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('entry_date', { ascending: false })

        if (error) throw error

        let databaseMilestones: Milestone[] = (data || []).map(item => ({
          id: item.id,
          title: item.title,
          description: item.content,
          category: item.category || 'Achievement',
          date: item.entry_date,
        }))

        // Migrate existing localStorage milestones if the database is empty.
        if (databaseMilestones.length === 0) {
          const saved = localStorage.getItem(STORAGE_KEY)

          if (saved) {
            const oldMilestones: Milestone[] = JSON.parse(saved)

            if (Array.isArray(oldMilestones) && oldMilestones.length > 0) {
              const rows = oldMilestones.map(item => ({
                user_id: user.id,
                title: item.title,
                content: item.description,
                category: item.category,
                entry_date: item.date,
              }))

              const { error: migrationError } = await supabase
                .from('journey_entries')
                .insert(rows)

              if (migrationError) throw migrationError

              const { data: migratedData, error: fetchError } = await supabase
                .from('journey_entries')
                .select('*')
                .eq('user_id', user.id)
                .order('entry_date', { ascending: false })

              if (fetchError) throw fetchError

              databaseMilestones = (migratedData || []).map(item => ({
                id: item.id,
                title: item.title,
                description: item.content,
                category: item.category || 'Achievement',
                date: item.entry_date,
              }))
            }
          }
        }

        setMilestones(databaseMilestones)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(databaseMilestones))
        setMessage('')
      } catch (error) {
        console.error('Error loading milestones:', error)

        // Show local backup if Supabase cannot be reached.
        try {
          const saved = localStorage.getItem(STORAGE_KEY)
          if (saved) {
            const parsed = JSON.parse(saved)
            if (Array.isArray(parsed)) setMilestones(parsed)
          }
        } catch {
          console.error('Could not load local milestones.')
        }

        setMessage('Could not sync your journey. Your saved local backup is available.')
      } finally {
        setLoaded(true)
      }
    }

    loadMilestones()
  }, [])

  // Keep a local backup of the milestones.
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(milestones))
    }
  }, [milestones, loaded])

  const addMilestone = async () => {
    if (!title.trim() || !description.trim() || !date || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Please log in first.')

      const { data, error } = await supabase
        .from('journey_entries')
        .insert({
          user_id: userData.user.id,
          title: title.trim(),
          content: description.trim(),
          category,
          entry_date: date,
        })
        .select()
        .single()

      if (error) throw error

      const newMilestone: Milestone = {
        id: data.id,
        title: data.title,
        description: data.content,
        category: data.category || 'Achievement',
        date: data.entry_date,
      }

      setMilestones(prev => [...prev, newMilestone])
      setTitle('')
      setDescription('')
      setCategory('Achievement')
      setDate(new Date().toLocaleDateString('en-CA'))
      setMessage('Your moment has been saved ✨')
    } catch (error) {
      console.error('Error adding milestone:', error)
      setMessage('Could not save your moment. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const startEditing = (item: Milestone) => {
    setEditingId(item.id)
    setEditTitle(item.title)
    setEditDescription(item.description)
    setEditCategory(item.category)
    setEditDate(item.date)
  }

  const saveEdit = async (id: string) => {
    if (!editTitle.trim() || !editDescription.trim() || !editDate || saving) return

    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('journey_entries')
        .update({
          title: editTitle.trim(),
          content: editDescription.trim(),
          category: editCategory,
          entry_date: editDate,
        })
        .eq('id', id)

      if (error) throw error

      setMilestones(prev =>
        prev.map(item =>
          item.id === id
            ? {
                ...item,
                title: editTitle.trim(),
                description: editDescription.trim(),
                category: editCategory,
                date: editDate,
              }
            : item
        )
      )

      setEditingId(null)
      setMessage('Your changes have been saved ✨')
    } catch (error) {
      console.error('Error updating milestone:', error)
      setMessage('Could not update this moment. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const deleteMilestone = async (id: string) => {
    if (saving) return

    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('journey_entries')
        .delete()
        .eq('id', id)

      if (error) throw error

      setMilestones(prev => prev.filter(item => item.id !== id))
      setMessage('Moment removed from your journey.')
    } catch (error) {
      console.error('Error deleting milestone:', error)
      setMessage('Could not delete this moment. Please try again.')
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

  const years = [...new Set(milestones.map(item => item.date.slice(0, 4)))]

  const filteredMilestones = useMemo(() => {
    const query = search.trim().toLowerCase()

    return [...milestones]
      .filter(item => {
        const matchesSearch =
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)

        const matchesCategory =
          filterCategory === 'All' || item.category === filterCategory

        return matchesSearch && matchesCategory
      })
      .sort((a, b) => {
        if (sortOrder === 'oldest') return a.date.localeCompare(b.date)
        if (sortOrder === 'alphabetical') return a.title.localeCompare(b.title)
        return b.date.localeCompare(a.date)
      })
  }, [milestones, search, filterCategory, sortOrder])

  const clearFilters = () => {
    setSearch('')
    setFilterCategory('All')
    setSortOrder('newest')
  }

  const hasActiveFilters =
    search !== '' || filterCategory !== 'All' || sortOrder !== 'newest'

  if (!loaded) {
    return (
      <section className="becoming-section" id="becoming-journey">
        <div className="becoming-empty">
          <Sparkles size={28} />
          <p>Gathering your beautiful moments...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="becoming-section" id="becoming-journey">
      <div className="becoming-heading">
        <span className="becoming-eyebrow">
          <Sparkles size={14} /> LOOK HOW FAR YOU HAVE COME
        </span>
        <h2>Your Becoming Journey</h2>
        <p>
          Every version of you deserves to be celebrated.
          This is your reminder that you are growing, even when you cannot see it.
        </p>
      </div>

      <div className="becoming-hero">
        <div className="constellation-art">
          <div className="constellation-circle circle-one" />
          <div className="constellation-circle circle-two" />
          <Star className="constellation-star cs-one" size={24} />
          <Star className="constellation-star cs-two" size={15} />
          <Star className="constellation-star cs-three" size={18} />
          <Sparkles className="constellation-star cs-four" size={22} />
          <span className="constellation-center">✦</span>
        </div>

        <div className="becoming-hero-copy">
          <span>YOUR STORY IS STILL UNFOLDING</span>
          <h3>You are not the same person you were yesterday.</h3>
          <p>
            Look at every little thing you have overcome, every dream you have
            chased and every moment you chose yourself.
          </p>

          <div className="becoming-stats">
            <div>
              <strong>{milestones.length}</strong>
              <span>Moments saved</span>
            </div>
            <div>
              <strong>{years.length}</strong>
              <span>Years celebrated</span>
            </div>
            <div>
              <strong>{new Set(milestones.map(item => item.category)).size}</strong>
              <span>Ways you've grown</span>
            </div>
          </div>
        </div>
      </div>

      <div className="milestone-form-card">
        <div className="becoming-card-heading">
          <div>
            <span className="becoming-eyebrow">MAKE THIS MOMENT LAST</span>
            <h3>Add a little piece of your story</h3>
          </div>
          <div className="becoming-heading-icon"><Plus size={22} /></div>
        </div>

        <div className="milestone-form">
          <label htmlFor="milestone-title">What do you want to remember?</label>
          <input
            id="milestone-title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. I became a hackathon finalist!"
          />

          <label htmlFor="milestone-description">Tell your story</label>
          <textarea
            id="milestone-description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Write about why this moment matters to you..."
            rows={4}
          />

          <div className="milestone-form-row">
            <div>
              <label htmlFor="milestone-category">Choose a category</label>
              <select
                id="milestone-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {categories.map(item => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="milestone-date">When did it happen?</label>
              <input
                id="milestone-date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </div>

          <button
            className="becoming-save-btn"
            onClick={addMilestone}
            disabled={!title.trim() || !description.trim() || !date || saving}
          >
            <Sparkles size={16} />
            {saving ? 'Saving...' : 'Add to my journey'}
          </button>

          {message && <p role="status">{message}</p>}
        </div>
      </div>

      <div className="timeline-heading">
        <div>
          <span className="becoming-eyebrow">A COLLECTION OF YOU</span>
          <h3>Your constellation of moments</h3>
        </div>
        <span className="timeline-count">
          {filteredMilestones.length} of {milestones.length} moments
        </span>
      </div>

      <div className="milestone-filters">
        <div className="milestone-search">
          <Search size={17} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search your memories..."
            aria-label="Search milestones"
          />
        </div>

        <div className="milestone-filter-row">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {categories.map(item => (
              <option key={item.name} value={item.name}>{item.name}</option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            aria-label="Sort milestones"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="alphabetical">A to Z</option>
          </select>

          {hasActiveFilters && (
            <button className="milestone-reset-btn" onClick={clearFilters}>
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>

      {filteredMilestones.length === 0 ? (
        <div className="becoming-empty">
          <div><Star size={30} /></div>
          <h3>{milestones.length === 0 ? 'Your story starts here.' : 'No moments found.'}</h3>
          <p>
            {milestones.length === 0
              ? 'Your first achievement, a moment of courage, a happy surprise — save anything that makes you proud.'
              : 'Try another search or category. Your memories are still here.'}
          </p>
          {milestones.length > 0 && (
            <button className="becoming-save-btn" onClick={clearFilters}>
              Show all my moments
            </button>
          )}
        </div>
      ) : (
        <div className="milestone-timeline">
          <div className="timeline-line" />

          {filteredMilestones.map((item, index) => {
            const selectedCategory = categories.find(c => c.name === item.category)
            const Icon = selectedCategory?.icon || Star

            return (
              <motion.article
                className="milestone-item"
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.2) }}
              >
                <div className="timeline-marker">
                  <Icon size={17} />
                </div>

                <div className="milestone-content">
                  {editingId === item.id ? (
                    <div className="milestone-edit-form">
                      <input
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        placeholder="Milestone title"
                      />
                      <textarea
                        value={editDescription}
                        onChange={e => setEditDescription(e.target.value)}
                        rows={4}
                      />
                      <select
                        value={editCategory}
                        onChange={e => setEditCategory(e.target.value)}
                      >
                        {categories.map(c => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={editDate}
                        onChange={e => setEditDate(e.target.value)}
                      />
                      <div className="milestone-actions">
                        <button
                          onClick={() => saveEdit(item.id)}
                          disabled={saving}
                        >
                          <Check size={14} /> Save changes
                        </button>
                        <button onClick={() => setEditingId(null)}>
                          <X size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="milestone-meta">
                        <span>{formatDate(item.date)}</span>
                        <span className="milestone-category">
                          {selectedCategory?.emoji} {item.category}
                        </span>
                      </div>

                      <h4>{item.title}</h4>
                      <p>{item.description}</p>

                      <div className="milestone-bottom">
                        <span><Heart size={13} /> A moment worth remembering</span>
                        <div>
                          <button
                            onClick={() => startEditing(item)}
                            aria-label="Edit milestone"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => deleteMilestone(item.id)}
                            aria-label="Delete milestone"
                            disabled={saving}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      <div className="becoming-footer">
        <Sparkles size={19} />
        <p>
          One day, you'll look back and realise that all those little moments
          were building the woman you always wanted to become.
        </p>
        <span>With love, from you to you ♡</span>
      </div>
    </section>
  )
}

export default BecomingJourney

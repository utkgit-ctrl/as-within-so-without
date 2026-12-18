
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Plus, X, Trash2, Pencil, Check,
  ImagePlus, Telescope, Heart, Search, SlidersHorizontal,
} from 'lucide-react'
import './DreamWorld.css'

type Dream = {
  id: number
  title: string
  description: string
  category: string
  image: string
  createdAt: string
}

const STORAGE_KEY = 'as-within-dream-board'

const categories = [
  'Career',
  'Travel',
  'Lifestyle',
  'Love & Relationships',
  'Health & Wellness',
  'Personal Growth',
  'Experiences',
  'Other',
]

function DreamWorld() {
  const [dreams, setDreams] = useState<Dream[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [image, setImage] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState(categories[0])
  const [editImage, setEditImage] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setDreams(JSON.parse(saved))
      }
    } catch {
      setError('Could not load your saved dreams.')
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!loaded) return

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams))
    } catch {
      setError('Storage is full. Try using smaller images or deleting an old dream.')
    }
  }, [dreams, loaded])

  const filteredDreams = useMemo(() => {
    const result = dreams.filter((dream) => {
      const matchesSearch =
        dream.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dream.description.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCategory =
        filterCategory === 'All' || dream.category === filterCategory

      return matchesSearch && matchesCategory
    })

    return result.sort((a, b) => {
      if (sortOrder === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      }

      if (sortOrder === 'alphabetical') {
        return a.title.localeCompare(b.title)
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [dreams, searchTerm, filterCategory, sortOrder])

  const categoryCounts = categories.map((item) => ({
    name: item,
    count: dreams.filter((dream) => dream.category === item).length,
  }))

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('Please choose an image file.'))
        return
      }

      const reader = new FileReader()

      reader.onload = () => {
        const img = new Image()

        img.onload = () => {
          const canvas = document.createElement('canvas')
          const maxSize = 1000
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height))

          canvas.width = Math.round(img.width * scale)
          canvas.height = Math.round(img.height * scale)

          const context = canvas.getContext('2d')

          if (!context) {
            reject(new Error('Could not process this image.'))
            return
          }

          context.drawImage(img, 0, 0, canvas.width, canvas.height)
          resolve(canvas.toDataURL('image/jpeg', 0.75))
        }

        img.onerror = () => reject(new Error('Could not read this image.'))
        img.src = reader.result as string
      }

      reader.onerror = () => reject(new Error('Could not upload this image.'))
      reader.readAsDataURL(file)
    })
  }

  const handleImage = async (
    file: File | undefined,
    mode: 'new' | 'edit'
  ) => {
    if (!file) return

    try {
      setError('')
      const compressed = await compressImage(file)

      if (mode === 'new') {
        setImage(compressed)
      } else {
        setEditImage(compressed)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.')
    }
  }

  const addDream = () => {
    if (!title.trim() || !description.trim()) {
      setError('Please add a title and description for your dream.')
      return
    }

    const dream: Dream = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      category,
      image,
      createdAt: new Date().toISOString(),
    }

    setDreams((prev) => [dream, ...prev])
    setTitle('')
    setDescription('')
    setCategory(categories[0])
    setImage('')
    setError('')
  }

  const deleteDream = (id: number) => {
    setDreams((prev) => prev.filter((dream) => dream.id !== id))
    if (editingId === id) setEditingId(null)
  }

  const startEditing = (dream: Dream) => {
    setEditingId(dream.id)
    setEditTitle(dream.title)
    setEditDescription(dream.description)
    setEditCategory(dream.category)
    setEditImage(dream.image)
  }

  const saveEdit = (id: number) => {
    if (!editTitle.trim() || !editDescription.trim()) return

    setDreams((prev) =>
      prev.map((dream) =>
        dream.id === id
          ? {
              ...dream,
              title: editTitle.trim(),
              description: editDescription.trim(),
              category: editCategory,
              image: editImage,
            }
          : dream
      )
    )

    setEditingId(null)
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilterCategory('All')
    setSortOrder('newest')
  }

  return (
    <section className="dream-section" id="dream-world">
      <div className="dream-heading">
        <span className="dream-eyebrow">
          <Sparkles size={14} /> DREAM IT · SEE IT · BECOME IT
        </span>

        <h2>Welcome to your Dream World</h2>

        <p>
          Give your dreams a place to live. Let your imagination
          remind you of everything that's possible.
        </p>
      </div>

      <div className="dream-intro">
        <div className="dream-intro-icon">
          <Telescope size={28} />
        </div>

        <div>
          <h3>Your future is a beautiful place to imagine.</h3>
          <p>
            Collect the pictures, feelings and little details
            that represent the life you want to create.
          </p>
        </div>
      </div>

      <div className="dream-stats">
        <div className="dream-stat-card">
          <span className="dream-stat-icon"><Heart size={18} /></span>
          <div>
            <strong>{dreams.length}</strong>
            <span>Total dreams</span>
          </div>
        </div>

        <div className="dream-stat-card">
          <span className="dream-stat-icon"><Sparkles size={18} /></span>
          <div>
            <strong>{new Set(dreams.map((dream) => dream.category)).size}</strong>
            <span>Categories explored</span>
          </div>
        </div>

        <div className="dream-stat-card">
          <span className="dream-stat-icon"><ImagePlus size={18} /></span>
          <div>
            <strong>{dreams.filter((dream) => dream.image).length}</strong>
            <span>Visual inspirations</span>
          </div>
        </div>
      </div>

      <div className="dream-builder">
        <div className="dream-form">
          <div className="dream-form-heading">
            <Sparkles size={18} />
            <h3>Add a dream to your board</h3>
          </div>

          <label htmlFor="dream-title">Give your dream a name</label>
          <input
            id="dream-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. My dream career..."
          />

          <label htmlFor="dream-description">Describe your dream</label>
          <textarea
            id="dream-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this dream look and feel like?"
            rows={4}
          />

          <label htmlFor="dream-category">Choose a category</label>
          <select
            id="dream-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label>Your inspiration picture</label>

          <label className="dream-upload-area" htmlFor="dream-image">
            {image ? (
              <img src={image} alt="Dream inspiration preview" />
            ) : (
              <>
                <ImagePlus size={28} />
                <strong>Upload an inspiration picture</strong>
                <span>Choose an image from your device</span>
              </>
            )}
          </label>

          <input
            id="dream-image"
            className="dream-file-input"
            type="file"
            accept="image/*"
            onChange={(e) => handleImage(e.target.files?.[0], 'new')}
          />

          {image && (
            <button
              className="dream-remove-image"
              onClick={() => setImage('')}
              type="button"
            >
              <X size={14} /> Remove picture
            </button>
          )}

          <button
            className="dream-add-button"
            onClick={addDream}
            disabled={!title.trim() || !description.trim()}
          >
            <Plus size={17} /> Add to my vision board
          </button>

          {error && <p className="dream-error">{error}</p>}
        </div>

        <div className="dream-board">
          <div className="dream-board-heading">
            <div>
              <span className="dream-eyebrow">A COLLECTION OF POSSIBILITIES</span>
              <h3>My Vision Board</h3>
            </div>

            <span className="dream-count">
              {dreams.length} {dreams.length === 1 ? 'dream' : 'dreams'}
            </span>
          </div>

          <div className="dream-tools">
            <div className="dream-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search your dreams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search dreams"
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm('')}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="dream-filter-row">
              <div className="dream-filter">
                <SlidersHorizontal size={15} />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All categories ({dreams.length})</option>
                  {categoryCounts.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} ({item.count})
                    </option>
                  ))}
                </select>
              </div>

              <select
                className="dream-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort dreams"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="alphabetical">A to Z</option>
              </select>
            </div>

            {(searchTerm || filterCategory !== 'All' || sortOrder !== 'newest') && (
              <button className="dream-clear-filters" onClick={clearFilters}>
                <X size={13} /> Clear filters
              </button>
            )}
          </div>

          <div className="dream-results-label">
            Showing {filteredDreams.length} of {dreams.length} dreams
          </div>

          {filteredDreams.length === 0 ? (
            <div className="dream-empty">
              <div className="dream-empty-icon">
                <Heart size={27} />
              </div>

              <h4>
                {dreams.length === 0
                  ? 'Your dream board is waiting for you.'
                  : 'No dreams found just yet.'}
              </h4>

              <p>
                {dreams.length === 0
                  ? 'Start with one dream. One picture. One possibility. Build your beautiful future, one card at a time.'
                  : 'Try another search or category. Your dreams are still here!'}
              </p>

              {dreams.length > 0 && (
                <button className="dream-clear-filters" onClick={clearFilters}>
                  Show all dreams
                </button>
              )}
            </div>
          ) : (
            <div className="dream-grid">
              <AnimatePresence>
                {filteredDreams.map((dream) => (
                  <motion.article
                    className="dream-card"
                    key={dream.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                  >
                    {editingId === dream.id ? (
                      <div className="dream-edit">
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Dream title"
                        />

                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          rows={3}
                        />

                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                        >
                          {categories.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>

                        {editImage && (
                          <img
                            className="dream-edit-preview"
                            src={editImage}
                            alt="Updated dream preview"
                          />
                        )}

                        <label
                          className="dream-edit-upload"
                          htmlFor={`edit-image-${dream.id}`}
                        >
                          <ImagePlus size={15} /> Change picture
                        </label>

                        <input
                          id={`edit-image-${dream.id}`}
                          className="dream-file-input"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImage(e.target.files?.[0], 'edit')}
                        />

                        <button
                          className="dream-remove-image"
                          onClick={() => setEditImage('')}
                          type="button"
                        >
                          <X size={13} /> Remove picture
                        </button>

                        <div className="dream-edit-actions">
                          <button onClick={() => saveEdit(dream.id)}>
                            <Check size={14} /> Save
                          </button>
                          <button onClick={() => setEditingId(null)}>
                            <X size={14} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {dream.image ? (
                          <img
                            className="dream-card-image"
                            src={dream.image}
                            alt={dream.title}
                          />
                        ) : (
                          <div className="dream-card-placeholder">
                            <Sparkles size={28} />
                          </div>
                        )}

                        <div className="dream-card-content">
                          <span className="dream-category">
                            {dream.category}
                          </span>

                          <h4>{dream.title}</h4>
                          <p>{dream.description}</p>

                          <div className="dream-card-footer">
                            <span>
                              <Heart size={13} /> A dream worth believing in
                            </span>

                            <div>
                              <button
                                aria-label="Edit dream"
                                onClick={() => startEditing(dream)}
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                aria-label="Delete dream"
                                onClick={() => deleteDream(dream.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default DreamWorld

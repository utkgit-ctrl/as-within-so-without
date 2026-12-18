
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, Plus, X, Trash2, Pencil, Check,
  ImagePlus, Telescope, Heart, Search, SlidersHorizontal,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import './DreamWorld.css'

type Dream = {
  id: string
  title: string
  description: string
  category: string
  image: string
  imagePath: string | null
  createdAt: string
}

const STORAGE_KEY = 'as-within-dream-board'
const BUCKET = 'dream-images'

const categories = [
  'Career', 'Travel', 'Lifestyle', 'Love & Relationships',
  'Health & Wellness', 'Personal Growth', 'Experiences', 'Other',
]

function DreamWorld() {
  const [dreams, setDreams] = useState<Dream[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [image, setImage] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState(categories[0])
  const [editImage, setEditImage] = useState('')
  const [editImagePath, setEditImagePath] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  const getUser = async () => {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    if (!data.user) throw new Error('Please log in again.')
    return data.user
  }

  const getImageUrl = async (path: string | null): Promise<string> => {
    if (!path) return ''

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 60 * 60 * 24)

    if (error) throw error
    return data.signedUrl
  }

  const uploadImage = async (dataUrl: string, userId: string) => {
    if (!dataUrl) return null

    const response = await fetch(dataUrl)
    const blob = await response.blob()
    const path = `${userId}/${crypto.randomUUID()}.jpg`

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, blob, {
        contentType: 'image/jpeg',
        upsert: false,
      })

    if (error) throw error
    return path
  }

  const deleteImage = async (path: string | null) => {
    if (!path) return
    const { error } = await supabase.storage.from(BUCKET).remove([path])
    if (error) console.error('Could not delete image:', error.message)
  }

  useEffect(() => {
    let active = true

    const loadDreams = async () => {
      try {
        const user = await getUser()

        const { data, error } = await supabase
          .from('dreams')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error

        const cloudDreams: Dream[] = await Promise.all(
          (data || []).map(async (item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description || '',
            category: item.category || 'Other',
            image: await getImageUrl(item.image_path),
            imagePath: item.image_path,
            createdAt: item.created_at,
          }))
        )

        if (!active) return

        setDreams(cloudDreams)

        // Migrate old browser-only dreams if the cloud table is empty.
        if (cloudDreams.length === 0) {
          const saved = localStorage.getItem(STORAGE_KEY)

          if (saved) {
            const oldDreams = JSON.parse(saved)

            for (const old of oldDreams) {
              let imagePath: string | null = null

              if (old.image?.startsWith('data:image/')) {
                imagePath = await uploadImage(old.image, user.id)
              }

              const { data: inserted, error: insertError } = await supabase
                .from('dreams')
                .insert({
                  user_id: user.id,
                  title: old.title,
                  description: old.description,
                  category: old.category,
                  status: 'dreaming',
                  target_date: null,
                  image_path: imagePath,
                  created_at: old.createdAt || new Date().toISOString(),
                })
                .select()
                .single()

              if (insertError) throw insertError

              if (inserted) {
                cloudDreams.push({
                  id: inserted.id,
                  title: inserted.title,
                  description: inserted.description || '',
                  category: inserted.category || 'Other',
                  image: await getImageUrl(inserted.image_path),
                  imagePath: inserted.image_path,
                  createdAt: inserted.created_at,
                })
              }
            }

            if (active) setDreams([...cloudDreams])
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load dreams.')
        }
      } finally {
        if (active) setLoaded(true)
      }
    }

    loadDreams()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!loaded) return

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(dreams.map(d => ({
          ...d,
          image: d.imagePath ? '' : d.image,
        })))
      )
    } catch {
      // Cloud data remains the primary copy.
    }
  }, [dreams, loaded])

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

  const handleImage = async (file: File | undefined, mode: 'new' | 'edit') => {
    if (!file) return

    try {
      setError('')
      const compressed = await compressImage(file)

      if (mode === 'new') setImage(compressed)
      else setEditImage(compressed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.')
    }
  }

  const addDream = async () => {
    if (!title.trim() || !description.trim()) {
      setError('Please add a title and description for your dream.')
      return
    }

    setSaving(true)
    setError('')

    let uploadedPath: string | null = null

    try {
      const user = await getUser()

      if (image) uploadedPath = await uploadImage(image, user.id)

      const { data, error } = await supabase
        .from('dreams')
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
          status: 'dreaming',
          target_date: null,
          image_path: uploadedPath,
        })
        .select()
        .single()

      if (error) throw error

      const dream: Dream = {
        id: data.id,
        title: data.title,
        description: data.description || '',
        category: data.category || category,
        image: await getImageUrl(data.image_path),
        imagePath: data.image_path,
        createdAt: data.created_at,
      }

      setDreams(prev => [dream, ...prev])
      setTitle('')
      setDescription('')
      setCategory(categories[0])
      setImage('')
    } catch (err) {
      if (uploadedPath) await deleteImage(uploadedPath)
      setError(err instanceof Error ? err.message : 'Could not save your dream.')
    } finally {
      setSaving(false)
    }
  }

  const deleteDream = async (id: string) => {
    const dream = dreams.find(item => item.id === id)
    if (!dream) return

    try {
      const { error } = await supabase
        .from('dreams')
        .delete()
        .eq('id', id)

      if (error) throw error

      setDreams(prev => prev.filter(item => item.id !== id))
      if (editingId === id) setEditingId(null)
      await deleteImage(dream.imagePath)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete dream.')
    }
  }

  const startEditing = (dream: Dream) => {
    setEditingId(dream.id)
    setEditTitle(dream.title)
    setEditDescription(dream.description)
    setEditCategory(dream.category)
    setEditImage(dream.image)
    setEditImagePath(dream.imagePath)
  }

  const saveEdit = async (id: string) => {
    if (!editTitle.trim() || !editDescription.trim()) return

    setSaving(true)
    setError('')

    try {
      const user = await getUser()
      const oldDream = dreams.find(item => item.id === id)
      let imagePath = editImagePath

      if (editImage.startsWith('data:image/')) {
        imagePath = await uploadImage(editImage, user.id)
      }

      const { data, error } = await supabase
        .from('dreams')
        .update({
          title: editTitle.trim(),
          description: editDescription.trim(),
          category: editCategory,
          image_path: imagePath,
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const updatedImageUrl = await getImageUrl(data.image_path)

      setDreams(prev => prev.map(dream =>
        dream.id === id
          ? {
              ...dream,
              title: data.title,
              description: data.description || '',
              category: data.category,
              imagePath: data.image_path,
              image: updatedImageUrl,
            }
          : dream
      ))

      if (oldDream?.imagePath && oldDream.imagePath !== imagePath) {
        await deleteImage(oldDream.imagePath)
      }

      setEditingId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update dream.')
    } finally {
      setSaving(false)
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setFilterCategory('All')
    setSortOrder('newest')
  }

  const filteredDreams = useMemo(() => {
    const result = dreams.filter(dream => {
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
      if (sortOrder === 'alphabetical') return a.title.localeCompare(b.title)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [dreams, searchTerm, filterCategory, sortOrder])

  const categoryCounts = categories.map(item => ({
    name: item,
    count: dreams.filter(dream => dream.category === item).length,
  }))

  return (
    <section className="dream-section" id="dream-world">
      <div className="dream-heading">
        <span className="dream-eyebrow"><Sparkles size={14} /> DREAM IT · SEE IT · BECOME IT</span>
        <h2>Welcome to your Dream World</h2>
        <p>Give your dreams a place to live. Let your imagination remind you of everything that's possible.</p>
      </div>

      <div className="dream-intro">
        <div className="dream-intro-icon"><Telescope size={28} /></div>
        <div>
          <h3>Your future is a beautiful place to imagine.</h3>
          <p>Collect the pictures, feelings and little details that represent the life you want to create.</p>
        </div>
      </div>

      <div className="dream-stats">
        <div className="dream-stat-card">
          <span className="dream-stat-icon"><Heart size={18} /></span>
          <div><strong>{dreams.length}</strong><span>Total dreams</span></div>
        </div>
        <div className="dream-stat-card">
          <span className="dream-stat-icon"><Sparkles size={18} /></span>
          <div><strong>{new Set(dreams.map(d => d.category)).size}</strong><span>Categories explored</span></div>
        </div>
        <div className="dream-stat-card">
          <span className="dream-stat-icon"><ImagePlus size={18} /></span>
          <div><strong>{dreams.filter(d => d.image).length}</strong><span>Visual inspirations</span></div>
        </div>
      </div>

      <div className="dream-builder">
        <div className="dream-form">
          <div className="dream-form-heading"><Sparkles size={18} /><h3>Add a dream to your board</h3></div>

          <label htmlFor="dream-title">Give your dream a name</label>
          <input id="dream-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. My dream career..." />

          <label htmlFor="dream-description">Describe your dream</label>
          <textarea id="dream-description" value={description} onChange={e => setDescription(e.target.value)} placeholder="What does this dream look and feel like?" rows={4} />

          <label htmlFor="dream-category">Choose a category</label>
          <select id="dream-category" value={category} onChange={e => setCategory(e.target.value)}>
            {categories.map(item => <option key={item}>{item}</option>)}
          </select>

          <label>Your inspiration picture</label>
          <label className="dream-upload-area" htmlFor="dream-image">
            {image ? <img src={image} alt="Dream inspiration preview" /> : <>
              <ImagePlus size={28} /><strong>Upload an inspiration picture</strong><span>Choose an image from your device</span>
            </>}
          </label>
          <input id="dream-image" className="dream-file-input" type="file" accept="image/*" onChange={e => handleImage(e.target.files?.[0], 'new')} />

          {image && <button className="dream-remove-image" onClick={() => setImage('')} type="button"><X size={14} /> Remove picture</button>}

          <button className="dream-add-button" onClick={addDream} disabled={!title.trim() || !description.trim() || saving}>
            <Plus size={17} /> {saving ? 'Saving...' : 'Add to my vision board'}
          </button>
          {error && <p className="dream-error">{error}</p>}
          {!loaded && <p>Loading your dreams...</p>}
        </div>

        <div className="dream-board">
          <div className="dream-board-heading">
            <div><span className="dream-eyebrow">A COLLECTION OF POSSIBILITIES</span><h3>My Vision Board</h3></div>
            <span className="dream-count">{dreams.length} {dreams.length === 1 ? 'dream' : 'dreams'}</span>
          </div>

          <div className="dream-tools">
            <div className="dream-search">
              <Search size={17} />
              <input type="search" placeholder="Search your dreams..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} aria-label="Search dreams" />
              {searchTerm && <button type="button" aria-label="Clear search" onClick={() => setSearchTerm('')}><X size={15} /></button>}
            </div>

            <div className="dream-filter-row">
              <div className="dream-filter">
                <SlidersHorizontal size={15} />
                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} aria-label="Filter by category">
                  <option value="All">All categories ({dreams.length})</option>
                  {categoryCounts.map(item => <option key={item.name} value={item.name}>{item.name} ({item.count})</option>)}
                </select>
              </div>
              <select className="dream-sort" value={sortOrder} onChange={e => setSortOrder(e.target.value)} aria-label="Sort dreams">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="alphabetical">A to Z</option>
              </select>
            </div>

            {(searchTerm || filterCategory !== 'All' || sortOrder !== 'newest') && (
              <button className="dream-clear-filters" onClick={clearFilters}><X size={13} /> Clear filters</button>
            )}
          </div>

          <div className="dream-results-label">Showing {filteredDreams.length} of {dreams.length} dreams</div>

          {filteredDreams.length === 0 ? (
            <div className="dream-empty">
              <div className="dream-empty-icon"><Heart size={27} /></div>
              <h4>{dreams.length === 0 ? 'Your dream board is waiting for you.' : 'No dreams found just yet.'}</h4>
              <p>{dreams.length === 0 ? 'Start with one dream. One picture. One possibility. Build your beautiful future, one card at a time.' : 'Try another search or category. Your dreams are still here!'}</p>
              {dreams.length > 0 && <button className="dream-clear-filters" onClick={clearFilters}>Show all dreams</button>}
            </div>
          ) : (
            <div className="dream-grid">
              <AnimatePresence>
                {filteredDreams.map(dream => (
                  <motion.article className="dream-card" key={dream.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} layout>
                    {editingId === dream.id ? (
                      <div className="dream-edit">
                        <input value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Dream title" />
                        <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} rows={3} />
                        <select value={editCategory} onChange={e => setEditCategory(e.target.value)}>
                          {categories.map(item => <option key={item}>{item}</option>)}
                        </select>
                        {editImage && <img className="dream-edit-preview" src={editImage} alt="Updated dream preview" />}
                        <label className="dream-edit-upload" htmlFor={`edit-image-${dream.id}`}><ImagePlus size={15} /> Change picture</label>
                        <input id={`edit-image-${dream.id}`} className="dream-file-input" type="file" accept="image/*" onChange={e => handleImage(e.target.files?.[0], 'edit')} />
                        <button className="dream-remove-image" onClick={() => { setEditImage(''); setEditImagePath(null) }} type="button"><X size={13} /> Remove picture</button>
                        <div className="dream-edit-actions">
                          <button disabled={saving} onClick={() => saveEdit(dream.id)}><Check size={14} /> {saving ? 'Saving...' : 'Save'}</button>
                          <button onClick={() => setEditingId(null)}><X size={14} /> Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {dream.image ? <img className="dream-card-image" src={dream.image} alt={dream.title} /> : <div className="dream-card-placeholder"><Sparkles size={28} /></div>}
                        <div className="dream-card-content">
                          <span className="dream-category">{dream.category}</span>
                          <h4>{dream.title}</h4>
                          <p>{dream.description}</p>
                          <div className="dream-card-footer">
                            <span><Heart size={13} /> A dream worth believing in</span>
                            <div>
                              <button aria-label="Edit dream" onClick={() => startEditing(dream)}><Pencil size={14} /></button>
                              <button aria-label="Delete dream" onClick={() => deleteDream(dream.id)}><Trash2 size={14} /></button>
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

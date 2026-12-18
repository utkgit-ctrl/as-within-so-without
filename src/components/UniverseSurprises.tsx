
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  Heart,
  Pencil,
  Trash2,
  X,
  Check,
  Gift,
  Star,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "./UniverseSurprises.css";

type Surprise = {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  createdAt: string;
};

type SavedSurprise = {
  id: string | number;
  title: string;
  description: string;
  category: string;
  date: string;
  createdAt: string;
};

const STORAGE_KEY = "as-within-universe-surprises";

const categories = [
  "Unexpected blessing",
  "Beautiful coincidence",
  "New opportunity",
  "Kind gesture",
  "A sign from the universe",
  "Personal win",
  "Something else",
];

export default function UniverseSurprises() {
  const [surprises, setSurprises] = useState<Surprise[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState(categories[0]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const saveLocalBackup = (items: Surprise[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      setError("Could not update your local backup.");
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadSurprises = async () => {
      try {
        setError("");

        const savedText = localStorage.getItem(STORAGE_KEY);
        const savedSurprises: SavedSurprise[] = savedText
          ? JSON.parse(savedText)
          : [];

        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          throw new Error("Please log in to access your Memory Garden.");
        }

        const userId = userData.user.id;

        const { data: databaseSurprises, error: databaseError } =
          await supabase
            .from("memories")
            .select("*")
            .eq("user_id", userId)
            .order("memory_date", { ascending: false });

        if (databaseError) throw databaseError;

        const existingSurprises: Surprise[] = (
          databaseSurprises || []
        ).map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description || "",
          category: item.category || "Something else",
          date: item.memory_date,
          createdAt: item.created_at,
        }));

        const oldSurprises = savedSurprises.filter(
          (saved) =>
            typeof saved.id === "number" ||
            !existingSurprises.some(
              (item) => item.id === String(saved.id)
            )
        );

        const migratedSurprises: Surprise[] = [];

        for (const oldItem of oldSurprises) {
          const { data: insertedItem, error: insertError } =
            await supabase
              .from("memories")
              .insert({
                user_id: userId,
                title: oldItem.title,
                description: oldItem.description,
                category: oldItem.category,
                memory_date: oldItem.date,
                created_at: oldItem.createdAt || new Date().toISOString(),
              })
              .select()
              .single();

          if (insertError) {
            console.error("Memory migration error:", insertError);
            continue;
          }

          migratedSurprises.push({
            id: insertedItem.id,
            title: insertedItem.title,
            description: insertedItem.description || "",
            category: insertedItem.category || "Something else",
            date: insertedItem.memory_date,
            createdAt: insertedItem.created_at,
          });
        }

        if (cancelled) return;

        const allSurprises = [
          ...migratedSurprises,
          ...existingSurprises,
        ].sort((a, b) => b.date.localeCompare(a.date));

        setSurprises(allSurprises);
        saveLocalBackup(allSurprises);
      } catch (err) {
        if (cancelled) return;

        console.error("Could not load memories:", err);

        try {
          const savedText = localStorage.getItem(STORAGE_KEY);
          const savedSurprises: SavedSurprise[] = savedText
            ? JSON.parse(savedText)
            : [];

          setSurprises(
            savedSurprises.map((item) => ({
              id: String(item.id),
              title: item.title,
              description: item.description,
              category: item.category,
              date: item.date,
              createdAt: item.createdAt,
            }))
          );
        } catch {
          setSurprises([]);
        }

        setError(
          err instanceof Error
            ? err.message
            : "Could not load your saved memories."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadSurprises();

    return () => {
      cancelled = true;
    };
  }, []);

  const addSurprise = async () => {
    if (!title.trim() || !description.trim() || !date || saving) return;

    setSaving(true);
    setError("");

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please log in to save your memory.");
      }

      const { data, error: insertError } = await supabase
        .from("memories")
        .insert({
          user_id: userData.user.id,
          title: title.trim(),
          description: description.trim(),
          category,
          memory_date: date,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const newSurprise: Surprise = {
        id: data.id,
        title: data.title,
        description: data.description || "",
        category: data.category || "Something else",
        date: data.memory_date,
        createdAt: data.created_at,
      };

      setSurprises((prev) => {
        const updated = [newSurprise, ...prev].sort(
          (a, b) => b.date.localeCompare(a.date)
        );

        saveLocalBackup(updated);
        return updated;
      });

      setTitle("");
      setDescription("");
      setCategory(categories[0]);
      setDate(new Date().toISOString().slice(0, 10));
    } catch (err) {
      console.error("Add memory error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not save this memory."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteSurprise = async (id: string) => {
    setError("");

    try {
      const { error: deleteError } = await supabase
        .from("memories")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      setSurprises((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveLocalBackup(updated);
        return updated;
      });

      if (editingId === id) setEditingId(null);
    } catch (err) {
      console.error("Delete memory error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete this memory."
      );
    }
  };

  const startEditing = (item: Surprise) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditCategory(item.category);
    setError("");
  };

  const saveEdit = async (id: string) => {
    if (!editTitle.trim() || !editDescription.trim()) {
      setError("Please add a title and description.");
      return;
    }

    setError("");

    try {
      const { error: updateError } = await supabase
        .from("memories")
        .update({
          title: editTitle.trim(),
          description: editDescription.trim(),
          category: editCategory,
        })
        .eq("id", id);

      if (updateError) throw updateError;

      setSurprises((prev) => {
        const updated = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                title: editTitle.trim(),
                description: editDescription.trim(),
                category: editCategory,
              }
            : item
        );

        saveLocalBackup(updated);
        return updated;
      });

      setEditingId(null);
    } catch (err) {
      console.error("Update memory error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not update this memory."
      );
    }
  };

  const formatDate = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <section className="universe-section" id="universe-surprises">
      <div className="universe-heading">
        <span className="universe-eyebrow">
          <Sparkles size={14} /> LITTLE MIRACLES, BIG FEELINGS
        </span>

        <h2>The Universe Loves Surprising Me</h2>

        <p>
          A place to remember the beautiful things you never saw coming.
        </p>
      </div>

      <div className="universe-layout">
        <div className="universe-form-card">
          <div className="universe-form-icon">
            <Gift size={25} />
          </div>

          <h3>Something lovely happened?</h3>

          <p className="universe-form-subtitle">
            Don't let the little miracles slip away. Save them here.
          </p>

          <label htmlFor="surprise-title">What happened?</label>
          <input
            id="surprise-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A surprise phone call, a new opportunity..."
          />

          <label htmlFor="surprise-description">Tell me the story</label>
          <textarea
            id="surprise-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write down what happened and how it made you feel..."
            rows={4}
          />

          <label htmlFor="surprise-category">
            What kind of magic was it?
          </label>

          <select
            id="surprise-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="surprise-date">When did it happen?</label>
          <input
            id="surprise-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <button
            className="universe-submit"
            onClick={addSurprise}
            disabled={
              !title.trim() || !description.trim() || !date || saving
            }
          >
            <Plus size={17} />
            {saving ? "Saving..." : "Save this little miracle"}
          </button>

          {error && <p className="universe-error">{error}</p>}
        </div>

        <div className="universe-timeline-card">
          <div className="universe-timeline-heading">
            <div>
              <span className="universe-eyebrow">
                <Star size={13} /> YOUR COLLECTION
              </span>

              <h3>Your moments of magic</h3>
            </div>

            <span className="universe-count">
              {surprises.length} saved
            </span>
          </div>

          {loading ? (
            <div className="universe-empty">
              <div className="universe-empty-icon">
                <Sparkles size={27} />
              </div>
              <h4>Gathering your little miracles...</h4>
            </div>
          ) : surprises.length === 0 ? (
            <div className="universe-empty">
              <div className="universe-empty-icon">
                <Sparkles size={27} />
              </div>

              <h4>Your story of magic starts here.</h4>

              <p>
                Every unexpected smile, answered wish and beautiful
                coincidence deserves a place in your story.
              </p>
            </div>
          ) : (
            <div className="universe-timeline">
              <AnimatePresence>
                {surprises.map((item) => (
                  <motion.article
                    className="universe-memory"
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                  >
                    <div className="universe-memory-marker">
                      <Heart size={14} />
                    </div>

                    <div className="universe-memory-content">
                      {editingId === item.id ? (
                        <div className="universe-edit-form">
                          <input
                            value={editTitle}
                            onChange={(e) =>
                              setEditTitle(e.target.value)
                            }
                            placeholder="Title"
                          />

                          <textarea
                            value={editDescription}
                            onChange={(e) =>
                              setEditDescription(e.target.value)
                            }
                            rows={3}
                          />

                          <select
                            value={editCategory}
                            onChange={(e) =>
                              setEditCategory(e.target.value)
                            }
                          >
                            {categories.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>

                          <div className="universe-edit-actions">
                            <button onClick={() => saveEdit(item.id)}>
                              <Check size={14} /> Save
                            </button>

                            <button onClick={() => setEditingId(null)}>
                              <X size={14} /> Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="universe-memory-top">
                            <span className="universe-memory-date">
                              {formatDate(item.date)}
                            </span>

                            <span className="universe-category">
                              {item.category}
                            </span>
                          </div>

                          <h4>{item.title}</h4>
                          <p>{item.description}</p>

                          <div className="universe-memory-actions">
                            <button onClick={() => startEditing(item)}>
                              <Pencil size={13} /> Edit
                            </button>

                            <button
                              onClick={() => deleteSurprise(item.id)}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

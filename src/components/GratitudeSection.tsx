
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Trash2,
  Gift,
  Sparkles,
  X,
  Pencil,
  Check,
} from "lucide-react";
import "./GratitudeSection.css";

type GratitudeEntry = {
  id: number;
  text: string;
  createdAt: string;
};

const STORAGE_KEY = "as-within-gratitude";

function dateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function GratitudeSection() {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [input, setInput] = useState("");
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const [month, setMonth] = useState(new Date());
  const [randomEntry, setRandomEntry] = useState<GratitudeEntry | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch {
        setEntries([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const addEntry = () => {
    const text = input.trim();
    if (!text) return;

    const newEntry: GratitudeEntry = {
      id: Date.now(),
      text,
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    setSelectedDate(dateKey(new Date()));
    setMonth(new Date());
    setInput("");
  };

  const deleteEntry = (id: number) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const saveEdit = (id: number) => {
    if (!editText.trim()) return;

    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, text: editText.trim() } : entry
      )
    );
    setEditingId(null);
    setEditText("");
  };

  const selectedEntries = useMemo(
    () =>
      entries.filter(
        (entry) => dateKey(new Date(entry.createdAt)) === selectedDate
      ),
    [entries, selectedDate]
  );

  const entriesByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((entry) => {
      const key = dateKey(new Date(entry.createdAt));
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [entries]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;

  const calendarDays = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const changeMonth = (direction: number) => {
    setMonth(new Date(year, monthIndex + direction, 1));
  };

  const pickRandomEntry = () => {
    if (entries.length === 0) return;
    const random = entries[Math.floor(Math.random() * entries.length)];
    setRandomEntry(random);
  };

  return (
    <section className="gratitude-section" id="gratitude">
      <div className="gratitude-heading">
        <span className="gratitude-eyebrow">
          <Sparkles size={14} /> A LITTLE MAGIC EVERY DAY
        </span>
        <h2>Your Gratitude Garden</h2>
        <p>
          The more you appreciate, the more beautiful things you notice.
        </p>
      </div>

      <div className="gratitude-layout">
        <div className="gratitude-left">
          <div className="gratitude-write-card">
            <div className="gratitude-card-heading">
              <Heart size={19} />
              <h3>Today's little blessings</h3>
            </div>
            <p className="gratitude-hint">
              What made your heart smile today?
            </p>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="I am grateful for..."
              rows={4}
            />

            <button className="gratitude-add-btn" onClick={addEntry}>
              <Plus size={17} /> Add to my gratitude garden
            </button>
          </div>

          <div className="gratitude-jar-card">
            <div className="jar-icon">
              <Gift size={31} />
              <Sparkles className="jar-sparkle" size={17} />
            </div>
            <h3>A little surprise from the universe</h3>
            <p>
              Revisit a beautiful moment. Let the universe remind you of
              everything you have to be grateful for.
            </p>
            <button
              className="gratitude-jar-btn"
              onClick={pickRandomEntry}
              disabled={entries.length === 0}
            >
              <Sparkles size={16} /> Pick a random memory
            </button>
            {entries.length === 0 && (
              <span className="jar-empty-note">
                Add your first gratitude note to fill your jar.
              </span>
            )}
          </div>
        </div>

        <div className="gratitude-calendar-card">
          <div className="gratitude-calendar-title">
            <div>
              <span className="gratitude-eyebrow">
                <CalendarDays size={14} /> YOUR LITTLE MEMORIES
              </span>
              <h3>Magic Calendar</h3>
            </div>
            <span className="gratitude-total">
              {entries.length} {entries.length === 1 ? "memory" : "memories"}
            </span>
          </div>

          <div className="calendar-month-row">
            <button onClick={() => changeMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={19} />
            </button>
            <strong>
              {month.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </strong>
            <button onClick={() => changeMonth(1)} aria-label="Next month">
              <ChevronRight size={19} />
            </button>
          </div>

          <div className="calendar-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div className="calendar-day empty" key={`empty-${index}`} />;
              }

              const date = new Date(year, monthIndex, day);
              const key = dateKey(date);
              const hasEntries = Boolean(entriesByDate[key]);
              const isSelected = selectedDate === key;
              const isToday = key === dateKey(new Date());

              return (
                <button
                  key={key}
                  className={[
                    "calendar-day",
                    hasEntries ? "has-memory" : "",
                    isSelected ? "selected" : "",
                    isToday ? "today" : "",
                  ].join(" ")}
                  onClick={() => setSelectedDate(key)}
                >
                  {day}
                  {hasEntries && <span className="calendar-dot" />}
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span><i /> Days with gratitude memories</span>
            <button
              onClick={() => {
                setSelectedDate(dateKey(new Date()));
                setMonth(new Date());
              }}
            >
              Back to today
            </button>
          </div>

          <div className="selected-day-heading">
            <div>
              <span className="gratitude-eyebrow">YOUR MEMORIES</span>
              <h4>
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  "en-US",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </h4>
            </div>
            <span>{selectedEntries.length} saved</span>
          </div>

          <div className="gratitude-history">
            {selectedEntries.length === 0 ? (
              <div className="gratitude-no-entry">
                <Sparkles size={23} />
                <p>No memories saved for this day yet.</p>
                <span>Every day holds a little something beautiful.</span>
              </div>
            ) : (
              selectedEntries.map((entry) => (
                <motion.div
                  className="gratitude-entry"
                  key={entry.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Heart size={16} className="entry-heart" />

                  <div className="entry-content">
                    {editingId === entry.id ? (
                      <div className="entry-edit">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={2}
                        />
                        <button onClick={() => saveEdit(entry.id)}>
                          <Check size={15} /> Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditText("");
                          }}
                        >
                          <X size={15} /> Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <p>{entry.text}</p>
                        <span>
                          {new Date(entry.createdAt).toLocaleTimeString(
                            "en-US",
                            { hour: "numeric", minute: "2-digit" }
                          )}
                        </span>
                      </>
                    )}
                  </div>

                  {editingId !== entry.id && (
                    <div className="entry-actions">
                      <button
                        aria-label="Edit memory"
                        onClick={() => {
                          setEditingId(entry.id);
                          setEditText(entry.text);
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label="Delete memory"
                        onClick={() => deleteEntry(entry.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {randomEntry && (
          <motion.div
            className="gratitude-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRandomEntry(null)}
          >
            <motion.div
              className="gratitude-reveal-modal"
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="gratitude-modal-close"
                onClick={() => setRandomEntry(null)}
              >
                <X size={19} />
              </button>
              <Sparkles size={30} className="reveal-sparkle" />
              <span>A LITTLE REMINDER FROM THE UNIVERSE</span>
              <h3>Look how much beauty already exists in your life.</h3>
              <blockquote>“{randomEntry.text}”</blockquote>
              <p>
                Saved on{" "}
                {new Date(randomEntry.createdAt).toLocaleDateString(
                  "en-US",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </p>
              <button
                className="gratitude-add-btn"
                onClick={() => setRandomEntry(null)}
              >
                <Heart size={16} /> Keep this feeling close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

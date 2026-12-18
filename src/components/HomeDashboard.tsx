
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Heart,
  BookHeart,
  Image,
  Sun,
  Moon,
  ArrowUpRight,
  Flower2,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "./HomeDashboard.css";

type Props = {
  onNavigate: (page: string) => void;
};

const affirmations = [
  "I am becoming the woman I have always dreamed of being.",
  "Everything meant for me is finding its way to me.",
  "I deserve a life that feels as beautiful as it looks.",
  "I trust my timing, my journey and my growth.",
  "I am allowed to grow at my own pace.",
  "I attract opportunities that align with my highest self.",
  "I am worthy of the love and life I desire.",
  "Little by little, I am creating a life I adore.",
];

const moods = [
  { label: "Radiant", emoji: "☀️" },
  { label: "Happy", emoji: "🌷" },
  { label: "Calm", emoji: "🕊️" },
  { label: "Okay", emoji: "☁️" },
  { label: "Low", emoji: "🌧️" },
  { label: "Overwhelmed", emoji: "🌙" },
];

const JOURNAL_KEY = "as-within-daily-journal";
const MOOD_KEY = "as-within-daily-mood";

function getTodayKey() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function getLocalEntry(key: string, todayKey: string) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;

    return parsed?.date === todayKey ? parsed : null;
  } catch {
    return null;
  }
}

export default function HomeDashboard({ onNavigate }: Props) {
  const today = new Date();
  const todayKey = getTodayKey();

  const affirmation = useMemo(() => {
    const start = new Date(today.getFullYear(), 0, 0);
    const day = Math.floor(
      (today.getTime() - start.getTime()) / 86400000
    );

    return affirmations[day % affirmations.length];
  }, []);

  const [selectedMood, setSelectedMood] = useState("");
  const [journal, setJournal] = useState("");
  const [journalSaved, setJournalSaved] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [moodSaving, setMoodSaving] = useState(false);
  const [journalSaving, setJournalSaving] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  // Load today's entries from Supabase.
  // If an entry exists only in localStorage, migrate it to Supabase.
  useEffect(() => {
    let active = true;

    async function loadEntries() {
      setLoadingEntries(true);
      setSyncMessage("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) throw new Error("Please log in again.");

        const [moodResult, journalResult] = await Promise.all([
          supabase
            .from("mood_entries")
            .select("id, mood")
            .eq("user_id", user.id)
            .eq("mood_date", todayKey)
            .limit(1)
            .maybeSingle(),

          supabase
            .from("journal_entries")
            .select("id, content")
            .eq("user_id", user.id)
            .eq("entry_date", todayKey)
            .limit(1)
            .maybeSingle(),
        ]);

        if (moodResult.error) throw moodResult.error;
        if (journalResult.error) throw journalResult.error;

        let mood = moodResult.data?.mood || "";
        let journalText = journalResult.data?.content || "";

        // Migrate today's old mood from localStorage if needed.
        if (!moodResult.data) {
          const localMood = getLocalEntry(MOOD_KEY, todayKey);

          if (localMood?.mood) {
            const { error } = await supabase
              .from("mood_entries")
              .insert({
                user_id: user.id,
                mood: localMood.mood,
                mood_date: todayKey,
              });

            if (error) throw error;

            mood = localMood.mood;
          }
        }

        // Migrate today's old journal entry if needed.
        if (!journalResult.data) {
          const localJournal = getLocalEntry(JOURNAL_KEY, todayKey);

          if (localJournal?.text) {
            const { error } = await supabase
              .from("journal_entries")
              .insert({
                user_id: user.id,
                title: "Daily Journal",
                content: localJournal.text,
                entry_date: todayKey,
              });

            if (error) throw error;

            journalText = localJournal.text;
          }
        }

        if (active) {
          setSelectedMood(mood);
          setJournal(journalText);
          setJournalSaved(Boolean(journalText));
          setSyncMessage("Your personal space is synced ♡");
        }
      } catch (error) {
        console.error("Error loading dashboard entries:", error);

        if (active) {
          setSyncMessage(
            "We couldn't sync your entries. Please refresh and try again."
          );
        }
      } finally {
        if (active) setLoadingEntries(false);
      }
    }

    loadEntries();

    return () => {
      active = false;
    };
  }, [todayKey]);

  // Save mood to Supabase.
  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setMoodSaving(true);
    setSyncMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please log in again.");

      const { data: existing, error: fetchError } = await supabase
        .from("mood_entries")
        .select("id")
        .eq("user_id", user.id)
        .eq("mood_date", todayKey)
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("mood_entries")
          .update({ mood })
          .eq("id", existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("mood_entries")
          .insert({
            user_id: user.id,
            mood,
            mood_date: todayKey,
          });

        if (error) throw error;
      }

      localStorage.setItem(
        MOOD_KEY,
        JSON.stringify({ date: todayKey, mood })
      );

      setSyncMessage("Mood saved with love ♡");
    } catch (error) {
      console.error("Error saving mood:", error);
      setSyncMessage("Couldn't save your mood. Please try again.");
    } finally {
      setMoodSaving(false);
    }
  };

  // Save journal to Supabase.
  const saveJournal = async () => {
    if (!journal.trim()) return;

    setJournalSaving(true);
    setSyncMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please log in again.");

      const { data: existing, error: fetchError } = await supabase
        .from("journal_entries")
        .select("id")
        .eq("user_id", user.id)
        .eq("entry_date", todayKey)
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existing) {
        const { error } = await supabase
          .from("journal_entries")
          .update({
            title: "Daily Journal",
            content: journal,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("journal_entries")
          .insert({
            user_id: user.id,
            title: "Daily Journal",
            content: journal,
            entry_date: todayKey,
          });

        if (error) throw error;
      }

      localStorage.setItem(
        JOURNAL_KEY,
        JSON.stringify({ date: todayKey, text: journal })
      );

      setJournalSaved(true);
      setSyncMessage("Your thoughts are saved safely ♡");
    } catch (error) {
      console.error("Error saving journal:", error);
      setJournalSaved(false);
      setSyncMessage("Couldn't save your thoughts. Please try again.");
    } finally {
      setJournalSaving(false);
    }
  };

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const hour = today.getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  return (
    <section className="home-sanctuary">
      <div className="sanctuary-welcome">
        <div className="welcome-copy">
          <span className="sanctuary-eyebrow">
            <Sparkles size={14} /> YOUR LITTLE CORNER OF THE UNIVERSE
          </span>

          <h1>
            {greeting},
            <br />
            beautiful soul <span>♡</span>
          </h1>

          <p>{formattedDate}</p>

          <div className="welcome-message">
            A gentle reminder: you don't have to have it all figured out.
            Just keep becoming.
          </div>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-moon">☾</div>
          <span className="art-star star-one">✧</span>
          <span className="art-star star-two">✦</span>
          <span className="art-star star-three">✧</span>
          <span className="art-flower">✿</span>
        </div>
      </div>

      <div className="sanctuary-section-label">
        <span>YOUR DAILY RITUALS</span>
        <span className="section-label-line" />
        <Sparkles size={14} />
      </div>

      <div className="sanctuary-top-grid">
        <motion.div
          className="sanctuary-card affirmation-card"
          whileHover={{ y: -4 }}
        >
          <div className="mini-card-heading">
            <div className="mini-icon pink-icon">
              <Sparkles size={18} />
            </div>
            <span>WORD OF THE DAY</span>
          </div>

          <h2>Today's affirmation</h2>
          <p className="affirmation-quote">“{affirmation}”</p>

          <span className="card-footnote">
            Read it. Believe it. Become it. ♡
          </span>
        </motion.div>

        <motion.div
          className="sanctuary-card mood-card"
          whileHover={{ y: -4 }}
        >
          <div className="mini-card-heading">
            <div className="mini-icon lavender-icon">
              <Heart size={18} />
            </div>
            <span>CHECK IN WITH YOURSELF</span>
          </div>

          <h2>How is your heart today?</h2>

          <p className="card-description">
            Every feeling deserves a little space.
          </p>

          <div className="mood-options">
            {moods.map((mood) => (
              <button
                key={mood.label}
                className={`mood-option ${
                  selectedMood === mood.label ? "mood-selected" : ""
                }`}
                onClick={() => handleMoodSelect(mood.label)}
                aria-pressed={selectedMood === mood.label}
                disabled={loadingEntries || moodSaving}
              >
                <span>{mood.emoji}</span>
                <small>{mood.label}</small>
              </button>
            ))}
          </div>

          <span className="mood-feedback">
            {loadingEntries
              ? "Loading your daily check-in..."
              : selectedMood
              ? `Your mood today: ${selectedMood} ♡`
              : "Choose the feeling closest to your heart."}
          </span>
        </motion.div>
      </div>

      <div className="sanctuary-section-label">
        <span>MAKE SPACE FOR YOURSELF</span>
        <span className="section-label-line" />
        <Flower2 size={14} />
      </div>

      <div className="sanctuary-bottom-grid">
        <motion.div
          className="sanctuary-card journal-card"
          whileHover={{ y: -4 }}
        >
          <div className="mini-card-heading">
            <div className="mini-icon peach-icon">
              <BookHeart size={18} />
            </div>
            <span>A MOMENT WITH YOU</span>
          </div>

          <h2>Dear diary...</h2>

          <p className="card-description">
            What is one thing on your mind today?
          </p>

          <textarea
            value={journal}
            onChange={(e) => {
              setJournal(e.target.value);
              setJournalSaved(false);
            }}
            placeholder="Today, I feel... I want... I am grateful for..."
            rows={4}
            disabled={loadingEntries || journalSaving}
          />

          <button
            className="sanctuary-action-btn"
            onClick={saveJournal}
            disabled={!journal.trim() || loadingEntries || journalSaving}
          >
            {journalSaving
              ? "Saving..."
              : journalSaved
              ? "Saved with love ♡"
              : "Save today's thoughts"}
            <Heart size={15} />
          </button>
        </motion.div>

        <div className="sanctuary-side-stack">
          <motion.button
            className="sanctuary-card vision-card"
            onClick={() => onNavigate("dream")}
            whileHover={{ y: -4 }}
          >
            <div className="mini-card-heading">
              <div className="mini-icon lavender-icon">
                <Image size={18} />
              </div>
              <span>PICTURE YOUR FUTURE</span>
            </div>

            <h2>Your dream life awaits.</h2>

            <p>
              Visit your vision board and give your dreams a home.
            </p>

            <span className="text-link">
              Enter your dream world <ArrowUpRight size={15} />
            </span>

            <span className="vision-decoration">✧</span>
          </motion.button>
        </div>
      </div>

      <div className="sanctuary-closing">
        <Moon size={15} />
        <span>As within, so without. Keep becoming her.</span>
        <Sun size={15} />
      </div>

      {syncMessage && (
        <p
          style={{
            textAlign: "center",
            marginTop: "16px",
            fontSize: "13px",
            color: "#927b9f",
          }}
          role="status"
        >
          {syncMessage}
        </p>
      )}
    </section>
  );
}

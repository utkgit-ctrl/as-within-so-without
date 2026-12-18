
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

  const [selectedMood, setSelectedMood] = useState(() => {
    try {
      const saved = localStorage.getItem(MOOD_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed?.date === todayKey ? parsed.mood : "";
    } catch {
      return "";
    }
  });

  const [journal, setJournal] = useState(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed?.date === todayKey ? parsed.text : "";
    } catch {
      return "";
    }
  });

  const [journalSaved, setJournalSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      MOOD_KEY,
      JSON.stringify({ date: todayKey, mood: selectedMood })
    );
  }, [selectedMood, todayKey]);

  const saveJournal = () => {
    localStorage.setItem(
      JOURNAL_KEY,
      JSON.stringify({ date: todayKey, text: journal })
    );
    setJournalSaved(true);
  };

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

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
                onClick={() => setSelectedMood(mood.label)}
                aria-pressed={selectedMood === mood.label}
              >
                <span>{mood.emoji}</span>
                <small>{mood.label}</small>
              </button>
            ))}
          </div>

          <span className="mood-feedback">
            {selectedMood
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
          />

          <button
            className="sanctuary-action-btn"
            onClick={saveJournal}
            disabled={!journal.trim()}
          >
            {journalSaved ? "Saved with love ♡" : "Save today's thoughts"}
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
            <p>Visit your vision board and give your dreams a home.</p>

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
    </section>
  );
}

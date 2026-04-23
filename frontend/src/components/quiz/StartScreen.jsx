import { useState } from "react";
import { motion } from "framer-motion";

const HERO_IMG =
  "https://static.prod-images.emergentagent.com/jobs/01a0b5c3-43fd-415b-aa0d-f62a445cf7e9/images/1073ae50382cd2023fd1b286172e945929e2b30d1c5ee8a25288d1cfe2a1c8b1.png";

export default function StartScreen({ onStart, initialName }) {
  const [name, setName] = useState(initialName || "");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setErr("Enter a name to start");
      return;
    }
    onStart(clean.slice(0, 24));
  };

  return (
    <div className="tactile-card p-7 md:p-12" data-testid="start-screen">
      <div className="grid md:grid-cols-5 gap-8 items-center">
        <div className="md:col-span-3">
          <span className="label-mono text-[#ff7a59]" data-testid="start-eyebrow">
            A general knowledge quiz
          </span>

          <h1 className="font-heading text-5xl md:text-6xl font-black tracking-tight mt-3 text-[#263247]">
            Quiz <span className="text-[#ff7a59]">Pop.</span>
          </h1>

          <p className="font-body text-lg text-[#4A5873] mt-4 max-w-md">
            Ten quick questions. Ten seconds of glory.
            Instant feedback, final score, leaderboard bragging rights.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-3" data-testid="start-form">
            <label className="label-mono text-[#4A5873] block" htmlFor="player-name">
              Your Name
            </label>
            <input
              id="player-name"
              value={name}
              onChange={(e) => { setName(e.target.value); setErr(""); }}
              placeholder="e.g. Alex"
              maxLength={24}
              className="w-full bg-white border-2 border-[#e8dcc4] rounded-2xl px-5 py-4 text-lg font-body text-[#263247] focus:outline-none focus:border-[#ff7a59] focus:ring-4 focus:ring-[#ff7a59]/20 transition-all"
              data-testid="player-name-input"
              autoFocus
            />
            {err && (
              <p className="text-sm text-[#d04a66] font-semibold" data-testid="start-error">
                {err}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary text-xl px-8 py-4 mt-2 w-full md:w-auto"
              data-testid="start-quiz-button"
            >
              Start Quiz →
            </button>
          </form>

          <div className="grid grid-cols-3 gap-3 mt-10">
            <Fact num="15" label="Questions" />
            <Fact num="+10" label="Per Correct" />
            <Fact num="∞" label="Tries" />
          </div>
        </div>

        <motion.div
          className="md:col-span-2 flex justify-center"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src={HERO_IMG}
            alt="Floating question mark"
            className="w-52 md:w-full max-w-xs drop-shadow-[0_20px_30px_rgba(38,50,71,0.2)]"
            data-testid="hero-image"
          />
        </motion.div>
      </div>
    </div>
  );
}

function Fact({ num, label }) {
  return (
    <div className="bg-[#fff4e3] border-2 border-[#ffd1b8] rounded-2xl p-4">
      <div className="font-mono text-2xl md:text-3xl font-black text-[#ff7a59]">{num}</div>
      <div className="label-mono text-[#4A5873] mt-1">{label}</div>
    </div>
  );
}

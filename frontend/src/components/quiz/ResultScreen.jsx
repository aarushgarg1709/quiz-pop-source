import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { submitScore } from "@/lib/api";
import { toast } from "sonner";

const TROPHY_IMG =
  "https://static.prod-images.emergentagent.com/jobs/01a0b5c3-43fd-415b-aa0d-f62a445cf7e9/images/cf7fb23f29adde5c5a45e65b1904eb9ac705721adf68ce047f9ed4236630635f.png";

function tierMessage(score, total) {
  if (score === total) return "Perfect run! You got every question right.";
  const pct = (score / total) * 100;
  if (pct >= 70) return "Great work! You know your stuff.";
  if (pct >= 40) return "Nice try! Beat your score next time.";
  return "Good effort! Play again and climb the board.";
}

export default function ResultScreen({ score, total, playerName, onPlayAgain, onLeaderboard }) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setSaving(true);
    submitScore(playerName, score, total)
      .then(() => {
        if (!active) return;
        setSaved(true);
        setSaving(false);
        toast.success("Score saved to leaderboard!");
      })
      .catch(() => {
        if (!active) return;
        setSaving(false);
        toast.error("Could not save score. You can still play again.");
      });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="tactile-card p-8 md:p-12" data-testid="result-screen">
      <div className="grid md:grid-cols-5 gap-8 items-center">
        <motion.div
          className="md:col-span-2 flex justify-center"
          initial={{ rotate: -10, scale: 0.7, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
        >
          <img
            src={TROPHY_IMG}
            alt="Trophy"
            className="w-44 md:w-full max-w-[240px] drop-shadow-[0_20px_30px_rgba(38,50,71,0.2)]"
            data-testid="trophy-image"
          />
        </motion.div>

        <div className="md:col-span-3">
          <span className="label-mono text-[#ff7a59]">Quiz Complete</span>
          <h2 className="font-heading text-3xl md:text-4xl font-black text-[#263247] mt-2">
            Nice round, {playerName || "friend"}!
          </h2>

          <div className="mt-6" data-testid="final-score">
            <div className="label-mono text-[#4A5873]">Your final score</div>
            <div className="font-mono font-black text-6xl md:text-7xl text-[#ff7a59] leading-none mt-2">
              {score}
              <span className="text-[#4A5873] text-4xl md:text-5xl font-black"> / {total}</span>
            </div>
          </div>

          <p className="font-body text-lg text-[#4A5873] mt-5 max-w-md">
            {tierMessage(score, total)}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              className="btn-primary px-6 py-3"
              onClick={onPlayAgain}
              data-testid="play-again-button"
            >
              Play Again
            </button>
            <button
              className="btn-ghost px-6 py-3"
              onClick={onLeaderboard}
              data-testid="view-leaderboard-button"
            >
              View Leaderboard
            </button>
          </div>

          <div className="mt-4 label-mono text-[#4A5873]" data-testid="save-status">
            {saving && "Saving score…"}
            {!saving && saved && "✓ Saved to leaderboard"}
          </div>
        </div>
      </div>
    </div>
  );
}

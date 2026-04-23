import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchLeaderboard } from "@/lib/api";

export default function LeaderboardScreen({ onBack }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let active = true;
    fetchLeaderboard(10)
      .then((data) => {
        if (!active) return;
        setRows(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setErr("Could not load leaderboard.");
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="tactile-card p-6 md:p-10" data-testid="leaderboard-screen">
      <div className="flex items-start justify-between mb-8">
        <div>
          <span className="label-mono text-[#ff7a59]">Top Players</span>
          <h2 className="font-heading text-3xl md:text-4xl font-black text-[#263247] mt-2">
            Leaderboard
          </h2>
        </div>
        <button
          onClick={onBack}
          className="btn-ghost px-4 py-2 text-sm"
          data-testid="leaderboard-back-button"
        >
          ← Home
        </button>
      </div>

      {loading && <div className="font-body text-[#4A5873]">Loading…</div>}
      {err && <div className="font-heading text-[#d04a66]">{err}</div>}

      {!loading && !err && rows.length === 0 && (
        <div
          className="bg-[#fff4e3] border-2 border-dashed border-[#ffd1b8] rounded-2xl p-8 text-center"
          data-testid="leaderboard-empty"
        >
          <div className="font-heading text-2xl text-[#263247]">No scores yet</div>
          <p className="font-body text-[#4A5873] mt-2">
            Be the first to claim the top spot. Play a round!
          </p>
        </div>
      )}

      {!loading && !err && rows.length > 0 && (
        <div className="space-y-3" data-testid="leaderboard-list">
          {rows.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`grid grid-cols-[auto,1fr,auto] items-center gap-4 px-5 py-4 rounded-2xl border-2 ${
                i === 0
                  ? "bg-[#fff4e3] border-[#ff7a59] shadow-[0_4px_0_#ff7a59]"
                  : "bg-white border-[#e8dcc4]"
              }`}
              data-testid={`leaderboard-row-${i}`}
            >
              <div className={`font-mono font-black text-2xl w-10 text-center ${
                i === 0 ? "text-[#ff7a59]" : "text-[#4A5873]"
              }`}>
                {i + 1}
              </div>
              <div>
                <div className="font-heading font-bold text-lg text-[#263247]" data-testid={`leaderboard-name-${i}`}>
                  {r.name}
                  {i === 0 && <span className="ml-2">🏆</span>}
                </div>
                <div className="label-mono text-[#4A5873] mt-1">
                  {new Date(r.timestamp).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
              <div className="font-mono font-black text-2xl text-[#ff7a59]" data-testid={`leaderboard-score-${i}`}>
                {r.score}
                <span className="text-[#4A5873] text-sm font-black"> / {r.total}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

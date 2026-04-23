import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import StartScreen from "@/components/quiz/StartScreen";
import QuizScreen from "@/components/quiz/QuizScreen";
import ResultScreen from "@/components/quiz/ResultScreen";
import LeaderboardScreen from "@/components/quiz/LeaderboardScreen";

const POINTS_PER_CORRECT = 10;

export default function QuizPop() {
  const [screen, setScreen] = useState("start"); // start | quiz | result | leaderboard
  const [playerName, setPlayerName] = useState("");
  const [finalScore, setFinalScore] = useState(0);
  const [totalPossible, setTotalPossible] = useState(100);

  const handleStart = (name) => {
    setPlayerName(name);
    setScreen("quiz");
  };

  const handleFinish = (score, total) => {
    setFinalScore(score);
    setTotalPossible(total);
    setScreen("result");
  };

  const handlePlayAgain = () => {
    setScreen("quiz");
  };

  const handleShowLeaderboard = () => setScreen("leaderboard");
  const handleBackHome = () => setScreen("start");

  return (
    <div
      className="min-h-screen w-full bg-[#f7edd4] relative overflow-hidden flex items-center justify-center p-4 sm:p-8 noise"
      data-testid="app-root"
    >
      {/* soft color blobs */}
      <div className="absolute inset-0 bg-grain pointer-events-none" aria-hidden />
      <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#ff7a59]/15 blur-3xl" aria-hidden />
      <div className="absolute -bottom-40 -right-16 w-[480px] h-[480px] rounded-full bg-[#1f9d73]/15 blur-3xl" aria-hidden />

      <div className="relative z-10 w-full max-w-3xl">
        <div className="flex items-center justify-between mb-5 px-1">
          <button
            onClick={handleBackHome}
            className="flex items-center gap-2 text-[#263247] hover:text-[#ff7a59] transition-colors"
            data-testid="brand-home-button"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#ff7a59] text-white font-heading font-black shadow-[0_4px_0_#c9431f]">Q</span>
            <span className="font-heading font-black text-xl tracking-tight">Quiz Pop</span>
          </button>

          <button
            onClick={handleShowLeaderboard}
            className="btn-ghost px-4 py-2 text-sm"
            data-testid="nav-leaderboard-button"
          >
            Leaderboard
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            {screen === "start" && (
              <StartScreen onStart={handleStart} initialName={playerName} />
            )}
            {screen === "quiz" && (
              <QuizScreen
                onFinish={handleFinish}
                pointsPerCorrect={POINTS_PER_CORRECT}
              />
            )}
            {screen === "result" && (
              <ResultScreen
                score={finalScore}
                total={totalPossible}
                playerName={playerName}
                onPlayAgain={handlePlayAgain}
                onLeaderboard={handleShowLeaderboard}
              />
            )}
            {screen === "leaderboard" && (
              <LeaderboardScreen onBack={handleBackHome} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

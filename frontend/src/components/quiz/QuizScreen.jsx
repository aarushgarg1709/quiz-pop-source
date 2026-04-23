import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchQuestions } from "@/lib/api";

export default function QuizScreen({ onFinish, pointsPerCorrect = 10 }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null); // selected index
  const [answered, setAnswered] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchQuestions()
      .then((data) => {
        if (!active) return;
        setQuestions(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load questions. Please try again.");
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="tactile-card p-12 text-center" data-testid="quiz-loading">
        <div className="font-heading text-2xl text-[#263247]">Loading questions…</div>
        <div className="mt-4 flex gap-2 justify-center">
          {[0,1,2].map(i => (
            <motion.span
              key={i}
              className="inline-block w-3 h-3 bg-[#ff7a59] rounded-full"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tactile-card p-10 text-center" data-testid="quiz-error">
        <div className="font-heading text-2xl text-[#d04a66]">{error}</div>
      </div>
    );
  }

  const q = questions[idx];
  const total = questions.length;

  const handleSelect = (i) => {
    if (answered) return;
    const chosen = q.answers[i];
    const isCorrect = chosen === q.correct;
    setSelected(i);
    setAnswered(true);
    if (isCorrect) {
      setScore((s) => s + pointsPerCorrect);
    } else {
      setShakeKey((k) => k + 1);
    }
  };

  const handleNext = () => {
    if (idx === total - 1) {
      onFinish(score, total * pointsPerCorrect);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setAnswered(false);
  };

  const isLast = idx === total - 1;
  const selectedCorrect = answered && q.answers[selected] === q.correct;

  return (
    <motion.div
      key={shakeKey}
      className="tactile-card p-6 md:p-10"
      data-testid="quiz-screen"
      animate={
        answered && !selectedCorrect
          ? { x: [0, -8, 8, -6, 6, 0] }
          : { x: 0 }
      }
      transition={{ duration: 0.4 }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="label-mono text-[#ff7a59]">Question</div>
          <div
            className="font-mono font-black text-2xl text-[#263247]"
            data-testid="progress-label"
          >
            {idx + 1} <span className="text-[#4A5873]">/ {total}</span>
          </div>
        </div>

        <div
          className="bg-[#ff7a59]/10 border-2 border-[#ff7a59]/30 rounded-xl px-4 py-2 font-mono font-black text-[#ff7a59]"
          data-testid="score-label"
        >
          {score} pts
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 w-full bg-[#f0e0c2] rounded-full overflow-hidden mb-8">
        <motion.div
          className="h-full bg-[#ff7a59]"
          initial={false}
          animate={{ width: `${((idx + (answered ? 1 : 0)) / total) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      {/* Question */}
      <motion.h2
        key={q.id}
        className="font-heading font-black text-3xl md:text-4xl text-[#263247] leading-tight mb-8"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        data-testid="question-text"
      >
        {q.question}
      </motion.h2>

      {/* Answers */}
      <div className="grid md:grid-cols-2 gap-4">
        {q.answers.map((a, i) => {
          const isChosen = selected === i;
          const isCorrect = a === q.correct;
          const showCorrect = answered && isCorrect;
          const showWrong = answered && isChosen && !isCorrect;
          const cls = showCorrect
            ? "answer-btn correct"
            : showWrong
            ? "answer-btn incorrect"
            : "answer-btn";
          return (
            <motion.button
              key={`${q.id}-${i}`}
              whileTap={{ scale: 0.98 }}
              className={`${cls} text-left px-5 py-4 text-lg`}
              onClick={() => handleSelect(i)}
              disabled={answered}
              data-testid={`answer-option-${i}`}
            >
              <span className="font-mono text-xs font-black mr-3 opacity-60">
                {String.fromCharCode(65 + i)}
              </span>
              {a}
            </motion.button>
          );
        })}
      </div>

      {/* Feedback + Next */}
      <div className="mt-8 flex items-center justify-between gap-4 flex-wrap">
        <div className="min-h-[28px]" data-testid="feedback-label">
          {!answered && (
            <span className="font-body text-[#4A5873]">Choose the best answer.</span>
          )}
          {answered && selectedCorrect && (
            <span className="font-heading font-bold text-lg text-[#1f9d73]">
              Correct! +{pointsPerCorrect} points.
            </span>
          )}
          {answered && !selectedCorrect && (
            <span className="font-heading font-bold text-lg text-[#d04a66]">
              Not quite. Correct: {q.correct}.
            </span>
          )}
        </div>

        {answered && (
          <motion.button
            className="btn-primary px-6 py-3"
            onClick={handleNext}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            data-testid="next-button"
          >
            {isLast ? "See Results →" : "Next Question →"}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

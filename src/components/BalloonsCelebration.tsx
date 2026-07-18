import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playSound } from "./AudioEngine";

export interface Balloon {
  id: number;
  x: number; // percentage width
  speed: number; // rise duration in seconds
  size: number; // width in pixels
  color: string;
  sway: number; // sway distance
  delay: number; // start delay
}

interface BalloonsCelebrationProps {
  triggerCount: number; // Increment this to spawn a batch
}

export const BalloonsCelebration: React.FC<BalloonsCelebrationProps> = ({ triggerCount }) => {
  const [balloons, setBalloons] = useState<Balloon[]>([]);

  const colors = [
    "from-pink-500 to-rose-600 shadow-rose-500/40",
    "from-amber-400 to-orange-500 shadow-amber-500/40",
    "from-blue-400 to-indigo-600 shadow-blue-500/40",
    "from-emerald-400 to-teal-600 shadow-emerald-500/40",
    "from-purple-400 to-fuchsia-600 shadow-purple-500/40",
    "from-cyan-400 to-brand-blue shadow-cyan-500/40"
  ];

  useEffect(() => {
    if (triggerCount === 0) return;

    // Spawn 18 colorful celebration balloons
    const newBalloons: Balloon[] = Array.from({ length: 18 }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      x: 10 + Math.random() * 80, // keep away from edges
      speed: 6 + Math.random() * 5, // 6 to 11 seconds
      size: 40 + Math.random() * 25, // 40px to 65px
      color: colors[Math.floor(Math.random() * colors.length)],
      sway: 15 + Math.random() * 25,
      delay: Math.random() * 2.5, // staggered start
    }));

    setBalloons((prev) => [...prev, ...newBalloons]);

    // Cleanup old balloons after 14s
    const timer = setTimeout(() => {
      setBalloons((prev) => prev.slice(18));
    }, 14000);

    return () => clearTimeout(timer);
  }, [triggerCount]);

  const handlePop = (id: number) => {
    // Play the pop/click audio sound
    playSound.remove();
    setBalloons((prev) => prev.filter((b) => b.id !== id));

    // Show a mini particle explosion in the console or just beautiful element deletion
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[200]">
      <AnimatePresence>
        {balloons.map((balloon) => (
          <motion.div
            key={balloon.id}
            initial={{ y: "110vh", x: `${balloon.x}vw`, rotate: 0 }}
            animate={{
              y: "-20vh",
              x: [
                `${balloon.x}vw`,
                `${balloon.x + (balloon.sway / 10)}vw`,
                `${balloon.x - (balloon.sway / 10)}vw`,
                `${balloon.x}vw`,
              ],
              rotate: [-5, 5, -5, 5],
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              y: { duration: balloon.speed, ease: "linear", delay: balloon.delay },
              x: { duration: 4, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 3, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 0.15 },
            }}
            style={{
              width: balloon.size,
              height: balloon.size * 1.25,
              position: "absolute",
            }}
            className="pointer-events-auto cursor-pointer group"
            onClick={() => handlePop(balloon.id)}
            onMouseEnter={() => {
              // Hover popping challenge for gamification!
              if (Math.random() > 0.3) {
                handlePop(balloon.id);
              }
            }}
          >
            {/* Balloon Body */}
            <div
              className={`w-full h-full rounded-[50%_50%_50%_50%_/_40%_40%_60%_60%] bg-gradient-to-tr ${balloon.color} shadow-[inset_-6px_-6px_16px_rgba(0,0,0,0.3),0_10px_20px_rgba(0,0,0,0.15)] flex flex-col justify-between relative group-hover:scale-110 active:scale-95 transition-transform duration-100`}
            >
              {/* Highlight shine overlay */}
              <div className="absolute top-[10%] left-[15%] w-[25%] h-[15%] bg-white/40 rounded-[50%]" />

              {/* Knot at the bottom */}
              <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-3 h-2 bg-inherit border-b-2 border-black/10 rounded-t-sm" />

              {/* Balloon String */}
              <svg
                className="absolute bottom-[-35px] left-1/2 -translate-x-1/2 w-4 h-9 overflow-visible stroke-slate-400/40 fill-none"
                viewBox="0 0 10 30"
              >
                <path d="M5 0 Q2 10 7 15 T5 30" strokeWidth="1.2" />
              </svg>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

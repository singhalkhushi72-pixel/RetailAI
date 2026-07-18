import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Tag,
  X,
  Gift,
  Percent,
  CheckCircle,
  Copy,
  Sparkles,
  Zap,
  Ticket,
  ExternalLink,
  ChevronRight,
  HelpCircle,
} from "lucide-react";
import { playSound } from "./AudioEngine";
import { COUPONS } from "./Constants";

interface OffersHubProps {
  appliedCoupon: string | null;
  onApplyCoupon: (code: string | null) => void;
  onTriggerBalloons: () => void;
  subtotal: number;
}

export const OffersHub: React.FC<OffersHubProps> = ({
  appliedCoupon,
  onApplyCoupon,
  onTriggerBalloons,
  subtotal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string>("");

  useEffect(() => {
    // Show the offers popup automatically after 1.8 seconds on first load
    try {
      const hasSeenOffers = sessionStorage.getItem("seen_offers_pop_2026");
      if (!hasSeenOffers) {
        const timer = setTimeout(() => {
          setIsOpen(true);
          try {
            sessionStorage.setItem("seen_offers_pop_2026", "true");
          } catch (innerErr) {
            console.warn("Could not write to sessionStorage:", innerErr);
          }
          playSound.success();
        }, 1800);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.warn("Could not access sessionStorage, falling back to showing offer once:", e);
      const timer = setTimeout(() => {
        setIsOpen(true);
        playSound.success();
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    playSound.success();
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleApply = (code: string, minLimit: number) => {
    if (subtotal < minLimit) {
      setPromoMessage(`Add items worth ₹${(minLimit - subtotal).toLocaleString("en-IN")} more to apply ${code}!`);
      playSound.remove();
      setTimeout(() => setPromoMessage(""), 4000);
      return;
    }

    onApplyCoupon(code);
    playSound.success();
    setPromoMessage(`✓ Coupon ${code} applied successfully!`);
    setTimeout(() => setPromoMessage(""), 4000);
  };

  return (
    <>
      {/* Persistent Tiny Floating Offers Indicator Badge on the Left Margin */}
      <div className="fixed bottom-24 left-6 z-[90] pointer-events-none">
        <motion.button
          onClick={() => {
            setIsOpen(true);
            playSound.click();
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="pointer-events-auto bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white rounded-2xl px-3.5 py-2.5 shadow-[0_10px_25px_rgba(245,158,11,0.35)] border border-white/12 flex items-center gap-2 cursor-pointer text-xs font-bold font-display"
        >
          <Gift className="w-4 h-4 animate-bounce" />
          <span>🎁 Active Offers Hub</span>
          <span className="bg-white/20 text-[9px] font-bold px-1.5 py-0.5 rounded-full">3</span>
        </motion.button>
      </div>

      {/* Offers Hub Modal Popup Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            {/* Backdrop glass */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-[#02050A]/70 backdrop-blur-md cursor-pointer"
            />

            {/* Inner Content Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 320 }}
              className="bg-[#0A1121] border border-amber-500/35 rounded-[2.5rem] w-full max-w-lg p-6 md:p-8 relative overflow-hidden shadow-[0_25px_70px_rgba(245,158,11,0.2)]"
            >
              {/* Golden Ambient Glow Background */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-500/20 to-purple-600/20 blur-[60px] pointer-events-none rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-tr from-brand-blue/20 to-brand-green/15 blur-[60px] pointer-events-none rounded-full" />

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  playSound.click();
                }}
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 border border-white/8 hover:bg-white/10 text-brand-slate hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {/* Header Promo Titles */}
              <div className="text-center mb-6">
                <div className="mx-auto w-12 h-12 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 mb-3.5 border border-white/10">
                  <Ticket className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display font-black text-xl text-white tracking-tight uppercase">
                  ✦ Premium AI Offers Hub ✦
                </h3>
                <p className="text-xs text-brand-slate mt-1.5 max-w-[340px] mx-auto leading-relaxed">
                  Apply official RetailX codes directly, claim wholesale tier discounts, and pop floating rewards balloons!
                </p>
              </div>

              {/* Warning/Success banner */}
              {promoMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-4.5 p-3 rounded-xl text-center text-xs font-bold leading-relaxed ${
                    promoMessage.startsWith("✓")
                      ? "bg-brand-green/10 border border-brand-green/20 text-brand-green"
                      : "bg-brand-red/10 border border-brand-red/20 text-brand-red"
                  }`}
                >
                  {promoMessage}
                </motion.div>
              )}

              {/* Coupons List Container */}
              <div className="flex flex-col gap-3.5 mb-6">
                {Object.entries(COUPONS).map(([key, c]) => {
                  const isCurrentlyApplied = appliedCoupon === c.code;
                  const isEligible = subtotal >= c.min;

                  return (
                    <div
                      key={c.code}
                      className={`relative overflow-hidden rounded-2.5xl p-4 border transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-3.5 ${
                        isCurrentlyApplied
                          ? "bg-brand-blue/8 border-brand-blue shadow-[0_4px_16px_rgba(36,107,253,0.12)]"
                          : "bg-white/[0.03] border-white/8 hover:border-white/15"
                      }`}
                    >
                      {/* Left Coupon Core */}
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/6 text-amber-400">
                          <Percent className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs.5 text-white tracking-wider bg-white/8 px-2 py-0.5 rounded border border-white/10 uppercase">
                              {c.code}
                            </span>
                            {isCurrentlyApplied && (
                              <span className="text-[9px] bg-brand-cyan/20 text-brand-cyan font-bold px-2 py-0.5 rounded-full uppercase">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-200 mt-1.5">{c.label}</p>
                          <p className="text-[10px] text-brand-slate mt-0.5">
                            Min value: ₹{c.min.toLocaleString("en-IN")} (Your Subtotal: ₹
                            {subtotal.toLocaleString("en-IN")})
                          </p>
                        </div>
                      </div>

                      {/* Right Promo Action Buttons */}
                      <div className="flex gap-2 w-full md:w-auto self-stretch md:self-auto">
                        <button
                          onClick={() => handleCopyCode(c.code)}
                          className="flex-1 md:flex-initial py-2 px-3 bg-white/5 hover:bg-white/10 text-white text-[11px] font-bold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          title="Copy Code"
                        >
                          {copiedCode === c.code ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 text-brand-cyan" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-brand-slate" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleApply(c.code, c.min)}
                          disabled={isCurrentlyApplied}
                          className={`flex-1 md:flex-initial py-2 px-3.5 text-[11px] font-bold rounded-xl cursor-pointer transition-all ${
                            isCurrentlyApplied
                              ? "bg-brand-green/20 text-brand-green border border-brand-green/30 cursor-default"
                              : "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90"
                          }`}
                        >
                          {isCurrentlyApplied ? "Applied" : "Apply"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Extra Fun Gamified Rewards Interactive Launcher */}
              <div className="p-4 rounded-2.5xl bg-gradient-to-br from-[#10192C] to-[#0A101C] border border-white/6 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-white mb-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Launch Celebration Balloon Flight!</span>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-[10px] text-brand-slate leading-relaxed mb-3.5">
                  Launch a cohort of floating luxury balloons across your viewport! Click or hover to pop them for custom audio sound effects!
                </p>
                <button
                  onClick={() => {
                    onTriggerBalloons();
                    playSound.success();
                  }}
                  className="w-full bg-gradient-to-r from-brand-blue via-[#7D5FFF] to-[#FF5C7C] hover:scale-[1.01] text-white text-xs font-bold py-2.5 rounded-xl border border-white/10 flex items-center justify-center gap-2 cursor-pointer transition-transform"
                >
                  <span>🎈 Flight Up Balloons! (Interactive)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

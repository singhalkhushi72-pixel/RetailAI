import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  X,
  Send,
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Headphones,
  FileText,
  AlertCircle,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { Product, Order } from "../types";
import { playSound } from "./AudioEngine";

interface SupportWidgetProps {
  products: Product[];
  orders: Order[];
  onProductSelect: (id: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export const SupportWidget: React.FC<SupportWidgetProps> = ({
  products,
  orders,
  onProductSelect,
  isOpen,
  onToggle,
}) => {
  const [activeTab, setActiveTab] = useState<"chat" | "faq">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Hello! I'm your RetailX Support AI. How can I assist you with your premium electronics shopping today? You can ask me to track orders, recommend products, or explain our bulk wholesale rates!",
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric", hour12: true }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [faqSearch, setFaqSearch] = useState("");
  const [expandedFaqId, setExpandedFaqId] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const toggleWidget = () => {
    onToggle();
    playSound.click();
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    if (!textToSend) {
      setInputValue("");
    }

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: text,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric", hour12: true }),
    };

    setMessages((prev) => [...prev, userMsg]);
    playSound.addCart(); // Play custom click/action sound
    setIsLoading(true);

    try {
      // Map history to the format required by the Express endpoint
      const chatHistory = messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          history: chatHistory,
          products: products.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            stock: p.stock,
            sold: p.sold
          })),
          orders: orders.map(o => ({
            id: o.id,
            name: o.name,
            amt: o.amt,
            status: o.status,
            timestamp: o.timestamp,
            itemsCount: o.items.length
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get chat response");
      }

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "model",
        text: data.text || "I apologize, but I am experiencing difficulties responding right now. Please try again.",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric", hour12: true }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      playSound.success(); // Trigger a pleasant sound upon reply arrival
    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "model",
        text: "I couldn't establish a secure connection to my AI core. Please check your network or try again.",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric", hour12: true }),
      };
      setMessages((prev) => [...prev, errMsg]);
      playSound.remove(); // Alert sound
    } finally {
      setIsLoading(false);
    }
  };

  const quickSuggestions = [
    { text: "Where is my order?", icon: "📦" },
    { text: "Show gaming desktops", icon: "🎮" },
    { text: "How to save 18% GST?", icon: "🧾" },
    { text: "Bulk wholesale rules", icon: "⚡" },
  ];

  const faqs = [
    {
      id: 1,
      q: "What is the delivery timeline?",
      a: "We offer priority dispatch on all items. Orders exceeding ₹2,000 qualify for free express shipping. Standard deliveries take 1-3 business days nationwide.",
    },
    {
      id: 2,
      q: "Do you offer GST input tax credit?",
      a: "Absolutely! RetailX AI issues full B2B tax invoices. You can submit your company's business details & save 18% on your overall technology expenditure.",
    },
    {
      id: 3,
      q: "How do bulk wholesale discounts work?",
      a: "Discounts apply dynamically inside your shopping cart: 10+ units get 10% off, 20+ units get 15% off, and 50+ units get 20% off. Ideal for developer firms, offices, and high-density setups.",
    },
    {
      id: 4,
      q: "What is your return & warranty policy?",
      a: "We provide a standard 15-day refund and query period on all orders, alongside official, certified manufacturer brand warranty coverages.",
    },
    {
      id: 5,
      q: "How are loyalty points calculated?",
      a: "You earn 1 loyalty point for every ₹100 spent on completed orders. Points accumulate automatically on your customer profile and can be used for promo discounts.",
    },
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  // Auto-fill chatbot queries when clicking FAQ elements
  const handleFaqToChat = (qText: string) => {
    setActiveTab("chat");
    handleSendMessage(qText);
  };

  return (
    <>
      {/* Floating Support Activation Circle */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3 pointer-events-none">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-gradient-to-r from-brand-blue to-brand-purple text-white px-3.5 py-1.5 rounded-full shadow-2xl border border-white/10 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 pointer-events-auto"
            >
              <span className="w-1.5 h-1.5 bg-brand-green rounded-full animate-ping" />
              Support AI Online
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={toggleWidget}
          className="w-14 h-14 bg-gradient-to-tr from-[#246BFD] to-[#7D5FFF] hover:scale-105 active:scale-95 text-white rounded-full shadow-[0_8px_32px_rgba(36,107,253,0.4)] flex items-center justify-center cursor-pointer transition-all border border-white/10 pointer-events-auto relative group"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Headphones className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brand-green border-2 border-[#08111F] rounded-full animate-pulse" />
            </>
          )}
        </button>
      </div>

      {/* Support Panel Console Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-24 right-6 w-[400px] max-w-[calc(100vw-32px)] h-[560px] bg-[#08111F]/95 backdrop-blur-xl border border-white/12 rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden z-[110] flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#141E33] to-[#0A1629] border-b border-white/10 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-blue/15 flex items-center justify-center border border-brand-blue/20">
                  <Headphones className="w-5 h-5 text-brand-cyan" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                    RetailX Care AI
                    <span className="w-1.5 h-1.5 bg-brand-green rounded-full inline-block" />
                  </h3>
                  <p className="text-[10px] text-brand-slate">Real-time intelligent shop helper</p>
                </div>
              </div>
              <button
                onClick={toggleWidget}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-brand-slate hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Custom Support Tabs */}
            <div className="grid grid-cols-2 border-b border-white/6 bg-black/10">
              <button
                onClick={() => {
                  setActiveTab("chat");
                  playSound.click();
                }}
                className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === "chat"
                    ? "text-brand-cyan border-brand-cyan bg-white/[0.02]"
                    : "text-brand-slate border-transparent hover:text-white hover:bg-white/[0.01]"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                AI Smart Chat
              </button>
              <button
                onClick={() => {
                  setActiveTab("faq");
                  playSound.click();
                }}
                className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === "faq"
                    ? "text-brand-cyan border-brand-cyan bg-white/[0.02]"
                    : "text-brand-slate border-transparent hover:text-white hover:bg-white/[0.01]"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                Help &amp; FAQs
              </button>
            </div>

            {/* Content Switcher */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col bg-[#050A14]">
              {activeTab === "chat" ? (
                <>
                  {/* Messages container */}
                  <div className="flex-1 flex flex-col gap-4 overflow-y-auto mb-3 scrollbar-thin">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[82%] ${
                          msg.role === "user" ? "self-end items-end" : "self-start items-start"
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                            msg.role === "user"
                              ? "bg-gradient-to-tr from-[#246BFD] to-[#7D5FFF] text-white rounded-br-none shadow-[0_4px_16px_rgba(36,107,253,0.15)]"
                              : "bg-white/5 border border-white/8 text-slate-200 rounded-bl-none"
                          }`}
                        >
                          {/* Parse product mentions as clickable items */}
                          <div className="whitespace-pre-wrap">{msg.text}</div>

                          {/* Render automated helper links if message has matches */}
                          {msg.role === "model" && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {products.map((p) => {
                                const regex = new RegExp(p.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
                                if (regex.test(msg.text)) {
                                  return (
                                    <button
                                      key={`link-${p.id}`}
                                      onClick={() => {
                                        onProductSelect(p.id);
                                        playSound.success();
                                      }}
                                      className="text-[9px] bg-brand-cyan/15 hover:bg-brand-cyan/25 border border-brand-cyan/25 text-brand-cyan font-bold px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>🔍 View {p.name.split(" ")[0]}</span>
                                      <ArrowRight className="w-2.5 h-2.5" />
                                    </button>
                                  );
                                }
                                return null;
                              })}
                            </div>
                          )}
                        </div>
                        <span className="text-[9px] text-[#5A647E] mt-1 font-mono">{msg.timestamp}</span>
                      </div>
                    ))}

                    {/* AI Loading bubble */}
                    {isLoading && (
                      <div className="self-start flex flex-col max-w-[82%] items-start">
                        <div className="rounded-2xl px-4 py-3 bg-white/5 border border-white/8 text-brand-slate rounded-bl-none flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-bounce" />
                        </div>
                        <span className="text-[9px] text-[#5A647E] mt-1 font-mono">Typing...</span>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Suggestion Chips */}
                  {messages.length === 1 && !isLoading && (
                    <div className="mb-3.5">
                      <span className="text-[10px] font-mono text-brand-slate uppercase tracking-wider block mb-2">
                        Common Topics
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {quickSuggestions.map((chip, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(chip.text)}
                            className="bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl p-2.5 text-left text-[11px] text-slate-300 transition-all hover:border-brand-cyan/30 flex items-center gap-2 cursor-pointer group"
                          >
                            <span className="text-sm group-hover:scale-110 transition-transform">{chip.icon}</span>
                            <span className="font-semibold truncate">{chip.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Input container */}
                  <div className="flex gap-2 bg-[#0C1424] border border-white/8 p-1.5 rounded-2xl">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Type a message or order ID..."
                      className="flex-1 bg-transparent text-xs text-white placeholder-brand-slate px-3 focus:outline-none focus:ring-0"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      disabled={isLoading || !inputValue.trim()}
                      className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#246BFD] to-[#7D5FFF] disabled:opacity-40 hover:opacity-90 flex items-center justify-center text-white cursor-pointer transition-opacity shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* FAQs list with searchable header */}
                  <div className="relative mb-4 shrink-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-slate" />
                    <input
                      type="text"
                      value={faqSearch}
                      onChange={(e) => setFaqSearch(e.target.value)}
                      placeholder="Search general help questions..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-brand-slate focus:outline-none focus:border-brand-cyan transition-colors"
                    />
                  </div>

                  <div className="flex-1 flex flex-col gap-2.5 overflow-y-auto scrollbar-thin">
                    {filteredFaqs.length > 0 ? (
                      filteredFaqs.map((faq) => {
                        const isExpanded = expandedFaqId === faq.id;
                        return (
                          <div
                            key={faq.id}
                            className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden transition-all duration-300"
                          >
                            <button
                              onClick={() => {
                                setExpandedFaqId(isExpanded ? null : faq.id);
                                playSound.click();
                              }}
                              className="w-full flex items-center justify-between p-4 text-left text-xs font-bold text-white cursor-pointer hover:bg-white/[0.02]"
                            >
                              <div className="flex items-center gap-2.5">
                                <FileText className="w-4 h-4 text-brand-cyan shrink-0" />
                                <span>{faq.q}</span>
                              </div>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-brand-slate" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-brand-slate" />
                              )}
                            </button>

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="border-t border-white/6 bg-black/10"
                                >
                                  <div className="p-4 text-xs text-brand-slate leading-relaxed">
                                    <p>{faq.a}</p>
                                    <button
                                      onClick={() => handleFaqToChat(faq.q)}
                                      className="mt-3 text-[10px] text-brand-cyan hover:underline font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      Ask chatbot about this
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-12 text-center text-xs text-brand-slate flex flex-col items-center gap-2">
                        <AlertCircle className="w-6 h-6 text-brand-slate" />
                        No match found. Use our AI core Chatbot instead!
                      </div>
                    )}
                  </div>

                  <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-brand-blue/10 to-brand-purple/10 border border-brand-blue/20 text-center shrink-0">
                    <p className="text-xs font-semibold text-white">Need immediate human help?</p>
                    <p className="text-[10px] text-brand-slate mt-1">Our support specialists are 24/7 online.</p>
                    <a
                      href="mailto:support@retailx-ai.com"
                      className="mt-3.5 inline-block bg-brand-charcoal text-white text-[10px] font-bold px-4 py-2 rounded-xl border border-white/12 hover:bg-white/10 transition-colors"
                    >
                      ✉ Email support@retailx-ai.com
                    </a>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

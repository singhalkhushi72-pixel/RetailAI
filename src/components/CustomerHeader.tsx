import React, { useState, useRef, useEffect } from "react";
import { Search, Volume2, VolumeX, Heart, ShoppingCart, Sparkles, AlertCircle, HelpCircle } from "lucide-react";
import { Product } from "../types";
import { playSound } from "./AudioEngine";

interface CustomerHeaderProps {
  products: Product[];
  onProductSelect: (id: number) => void;
  loyaltyPoints: number;
  wishlistSize: number;
  cartCount: number;
  soundOn: boolean;
  onSoundToggle: () => void;
  onCartToggle: () => void;
  onSupportToggle?: () => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  products,
  onProductSelect,
  loyaltyPoints,
  wishlistSize,
  cartCount,
  soundOn,
  onSoundToggle,
  onCartToggle,
  onSupportToggle,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleResultClick = (id: number) => {
    onProductSelect(id);
    setSearchQuery("");
    setShowDropdown(false);
    playSound.click();
  };

  // Filter products for dropdown
  const query = searchQuery.trim().toLowerCase();
  const searchResults = query
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
        )
        .slice(0, 6)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-[#08111F]/75 backdrop-blur-md border-b border-white/8 px-6 py-3.5 flex items-center justify-between transition-all duration-300">
      {/* Brand Logo */}
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan shadow-[0_0_12px_rgba(47,212,255,0.6)] animate-pulse" />
        <span className="font-display font-bold text-lg tracking-tight text-white">
          RetailX <span className="text-brand-cyan">AI</span>
        </span>
      </div>

      {/* Dynamic Search Bar */}
      <div ref={searchContainerRef} className="relative flex-1 max-w-sm mx-4">
        <div className="relative group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-slate group-focus-within:text-brand-cyan transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => query && setShowDropdown(true)}
            placeholder="Search laptops, smartphones, license keys..."
            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-brand-cyan focus:bg-white/10 text-white placeholder-brand-slate text-xs py-2.5 pl-11 pr-4 rounded-xl outline-none transition-all duration-300 font-sans"
          />
        </div>

        {/* Live Search Dropdown */}
        {showDropdown && searchQuery && (
          <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-[#0D1B30] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
            {searchResults.length > 0 ? (
              <div className="p-1.5 flex flex-col gap-0.5">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleResultClick(p.id)}
                    className="flex items-center justify-between text-left px-3 py-2.5 rounded-xl hover:bg-white/5 text-white transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-brand-blue/10 flex items-center justify-center text-xs shrink-0 font-display font-bold text-brand-cyan group-hover:scale-110 transition-transform">
                        {p.category[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate max-w-[180px]">
                          {p.name}
                        </p>
                        <p className="text-[10px] text-brand-slate">
                          {p.category}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-brand-cyan font-bold whitespace-nowrap shrink-0">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-brand-slate text-xs flex flex-col items-center gap-1">
                <AlertCircle className="w-5 h-5 text-brand-slate" />
                No products match "{searchQuery}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Indicators */}
      <div className="flex items-center gap-3">
        {/* Loyalty Badge */}
        <div className="hidden sm:flex items-center gap-1.5 bg-brand-yellow/10 border border-brand-yellow/20 px-3 py-1.5 rounded-full text-xs font-bold text-brand-yellow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{loyaltyPoints} pts</span>
        </div>

        {/* Audio Toggler */}
        <button
          onClick={onSoundToggle}
          className="w-10 h-10 rounded-xl border border-white/12 bg-white/5 hover:border-brand-cyan hover:bg-brand-cyan/8 flex items-center justify-center text-brand-slate hover:text-white transition-all cursor-pointer"
          title={soundOn ? "Mute interface" : "Unmute interface"}
        >
          {soundOn ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5 opacity-55" />}
        </button>

        {/* Support AI Assistant Button */}
        {onSupportToggle && (
          <button
            onClick={onSupportToggle}
            className="w-10 h-10 rounded-xl border border-white/12 bg-white/5 hover:border-brand-cyan hover:bg-brand-cyan/8 flex items-center justify-center text-brand-slate hover:text-white transition-all cursor-pointer"
            title="Customer Support & Chatbot AI"
          >
            <HelpCircle className="w-4.5 h-4.5" />
          </button>
        )}

        {/* Wishlist Button (routes to cart drawer/wishlist tab) */}
        <button
          onClick={onCartToggle}
          className="w-10 h-10 rounded-xl border border-white/12 bg-white/5 hover:border-brand-cyan hover:bg-brand-cyan/8 flex items-center justify-center text-brand-slate hover:text-white transition-all relative cursor-pointer"
          title="Wishlist"
        >
          <Heart className="w-4.5 h-4.5" />
          {wishlistSize > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-brand-red text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#08111F]">
              {wishlistSize}
            </span>
          )}
        </button>

        {/* Cart Button */}
        <button
          onClick={onCartToggle}
          className="w-10 h-10 rounded-xl border border-white/12 bg-white/5 hover:border-brand-cyan hover:bg-brand-cyan/8 flex items-center justify-center text-brand-slate hover:text-white transition-all relative cursor-pointer"
          title="Shopping Cart"
        >
          <ShoppingCart className="w-4.5 h-4.5" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-brand-cyan text-brand-charcoal font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#08111F]">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

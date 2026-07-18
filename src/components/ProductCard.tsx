import React from "react";
import { Star, Heart, ShoppingBag } from "lucide-react";
import { Product } from "../types";
import { ProductIcon } from "./ProductIcon";
import { playSound } from "./AudioEngine";
import { CAT_METADATA } from "./Constants";

interface ProductCardProps {
  product: Product;
  isWished: boolean;
  onToggleWish: (id: number) => void;
  onAddToCart: (id: number) => void;
  onBuyNow: (id: number) => void;
  onOpenQuickView: (id: number) => void;
  isJustSynced?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWished,
  onToggleWish,
  onAddToCart,
  onBuyNow,
  onOpenQuickView,
  isJustSynced = false,
}) => {
  const { id, name, category, price, mrp, stock, rating, reviews, badge } = product;

  const offPercentage = Math.round((1 - price / mrp) * 100);
  const catMeta = CAT_METADATA[category] || { bg: "from-gray-500 to-gray-700", iconColor: "text-white" };

  // Stock status text & style
  let stockLabel = "";
  let stockClass = "text-brand-green";
  if (stock <= 0) {
    stockLabel = "Out of Stock";
    stockClass = "text-brand-red bg-brand-red/10 border-brand-red/20";
  } else if (stock <= 3) {
    stockLabel = `Only ${stock} left — Selling Fast!`;
    stockClass = "text-brand-orange bg-brand-orange/10 border-brand-orange/20";
  }

  // Handle wishlist click
  const handleWishClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWish(id);
  };

  // Badge rendering
  const renderBadge = () => {
    if (badge === "bestseller") {
      return (
        <span className="text-[9px] font-mono font-bold tracking-wider uppercase bg-gradient-to-r from-brand-orange to-brand-red text-white px-2.5 py-1 rounded-full shadow-lg">
          Best Seller
        </span>
      );
    }
    if (badge === "trending") {
      return (
        <span className="text-[9px] font-mono font-bold tracking-wider uppercase bg-gradient-to-r from-brand-purple to-brand-cyan text-white px-2.5 py-1 rounded-full shadow-lg">
          Trending
        </span>
      );
    }
    if (badge === "new") {
      return (
        <span className="text-[9px] font-mono font-bold tracking-wider uppercase bg-brand-yellow text-brand-charcoal font-black px-2.5 py-1 rounded-full shadow-lg">
          New Launch
        </span>
      );
    }
    return <span />;
  };

  return (
    <div
      onClick={() => {
        onOpenQuickView(id);
        playSound.click();
      }}
      className={`group bg-white border rounded-[1.5rem] p-4 flex flex-col justify-between transition-all duration-300 relative overflow-hidden cursor-pointer hover:-translate-y-1.5 ${
        isJustSynced
          ? "border-brand-yellow shadow-[0_0_20px_rgba(255,193,7,0.4)] animate-pulse"
          : "border-transparent hover:border-brand-blue hover:shadow-[0_20px_40px_rgba(36,107,253,0.15)]"
      }`}
    >
      {/* Media section */}
      <div className={`h-36 rounded-xl bg-gradient-to-br ${catMeta.bg} relative flex items-center justify-center p-3 overflow-hidden group-hover:scale-[1.02] transition-transform duration-300 shrink-0`}>
        {/* Badges in header */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10">
          {renderBadge()}
          <button
            onClick={handleWishClick}
            className={`w-7.5 h-7.5 rounded-full flex items-center justify-center border transition-all ${
              isWished
                ? "bg-brand-red/10 border-brand-red/20 text-brand-red scale-110"
                : "bg-white/90 border-white/20 text-brand-slate hover:scale-115 hover:text-brand-red"
            }`}
            title="Add to wishlist"
          >
            <Heart className={`w-4 h-4 ${isWished ? "fill-brand-red" : ""}`} />
          </button>
        </div>

        {/* Dynamic customized Vector product icon */}
        <div className="transform group-hover:rotate-1 group-hover:scale-108 transition-all duration-300">
          <ProductIcon product={product} size={64} />
        </div>

        {/* Ambient background blur accent */}
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-white/10 rounded-full filter blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
      </div>

      {/* Information details */}
      <div className="mt-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
            {category}
          </div>
          <h3 className="text-xs.5 font-bold text-brand-charcoal font-sans leading-snug group-hover:text-brand-blue transition-colors line-clamp-2 min-h-[36px]">
            {name}
          </h3>

          {/* Rating stars */}
          <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-1.5 mb-2.5">
            <span className="flex items-center text-brand-yellow font-bold">
              <Star className="w-3 h-3 fill-brand-yellow text-brand-yellow mr-0.5 shrink-0" />
              {rating}
            </span>
            <span className="text-gray-300">•</span>
            <span>({reviews} reviews)</span>
          </div>
        </div>

        <div>
          {/* Price blocks */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display font-black text-base text-brand-charcoal">
              ₹{price.toLocaleString("en-IN")}
            </span>
            {offPercentage > 0 && (
              <>
                <span className="text-xs text-gray-400 line-through">
                  ₹{mrp.toLocaleString("en-IN")}
                </span>
                <span className="text-xs font-extrabold text-brand-green">
                  {offPercentage}% OFF
                </span>
              </>
            )}
          </div>

          {/* EMI Indicator and Cashback offer */}
          <div className="text-[10px] text-brand-green font-bold mt-1.5 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-green" />
            <span>No-Cost EMI from ₹{Math.round(price / 6).toLocaleString("en-IN")}/mo</span>
          </div>

          {/* Stock lines */}
          {stockLabel && (
            <div className={`text-[10px] font-bold mt-1.5 px-2.5 py-1 border rounded-lg w-fit ${stockClass}`}>
              {stockLabel}
            </div>
          )}

          {/* Action Call-to-actions buttons */}
          <div className="grid grid-cols-2 gap-2 mt-4 pt-1 border-t border-gray-50">
            <button
              disabled={stock <= 0}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(id);
              }}
              className="py-2.5 rounded-xl text-xs font-bold font-sans text-white bg-gradient-to-r from-brand-blue to-brand-purple shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 disabled:from-gray-300 disabled:to-gray-400 disabled:shadow-none disabled:translate-y-0 cursor-pointer select-none text-center transition-all shrink-0"
            >
              {stock <= 0 ? "Out of stock" : "Add to Cart"}
            </button>
            <button
              disabled={stock <= 0}
              onClick={(e) => {
                e.stopPropagation();
                onBuyNow(id);
              }}
              className="py-2.5 rounded-xl text-xs font-bold font-sans text-brand-charcoal bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-300 cursor-pointer select-none text-center transition-all shrink-0"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

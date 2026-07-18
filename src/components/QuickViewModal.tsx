import React, { useState } from "react";
import { X, Star, ShieldCheck, Truck, Check, Percent, Heart, Sparkles, MapPin, AlertCircle, ShoppingBag } from "lucide-react";
import { Product } from "../types";
import { ProductIcon } from "./ProductIcon";
import { CAT_METADATA } from "./Constants";
import { playSound } from "./AudioEngine";

interface QuickViewModalProps {
  product: Product;
  isWished: boolean;
  onToggleWish: (id: number) => void;
  onAddToCart: (id: number) => void;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  isWished,
  onToggleWish,
  onAddToCart,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"specs" | "delivery" | "bulk">("specs");
  const [pinCode, setPinCode] = useState("");
  const [pinStatus, setPinStatus] = useState<{ checked: boolean; msg: string; success: boolean }>({
    checked: false,
    msg: "",
    success: false,
  });

  const { id, name, category, price, mrp, stock, rating, reviews } = product;
  const offPercentage = Math.round((1 - price / mrp) * 100);
  const catMeta = CAT_METADATA[category] || { bg: "from-gray-500 to-gray-700" };

  // Pin code handler
  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode.length !== 6 || isNaN(Number(pinCode))) {
      setPinStatus({
        checked: true,
        msg: "Please enter a valid 6-digit pin code",
        success: false,
      });
      playSound.remove();
      return;
    }
    const endsWithOdd = Number(pinCode[5]) % 2 !== 0;
    setPinStatus({
      checked: true,
      msg: endsWithOdd
        ? "⚡ Express 24-Hour delivery is available to your address!"
        : "Standard delivery available in 2-3 business days. Free shipping!",
      success: true,
    });
    playSound.success();
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-[#02050A]/70 backdrop-blur-md animate-in fade-in duration-200">
      {/* Click outside to close container */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl z-10 animate-in zoom-in-95 duration-200 flex flex-col scrollbar-thin">
        {/* Top Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white hover:bg-gray-100 border border-gray-100 flex items-center justify-center text-brand-charcoal hover:scale-110 active:scale-95 transition-all cursor-pointer z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Hero Graphic */}
        <div className={`relative h-48 bg-gradient-to-br ${catMeta.bg} flex items-center justify-center overflow-hidden shrink-0`}>
          <div className="scale-130 select-none pointer-events-none transform -rotate-1">
            <ProductIcon product={product} size={90} />
          </div>
          {/* Accent lighting gradients */}
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-white/10 rounded-full filter blur-2xl opacity-60" />
          <div className="absolute top-0 right-0 w-full h-full bg-radial-gradient from-transparent via-transparent to-black/10" />
        </div>

        {/* Content body */}
        <div className="p-6 md:p-8 flex-1 flex flex-col">
          {/* Breadcrumb / Category */}
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {category}
          </span>
          <h2 className="font-display font-bold text-xl md:text-2xl text-brand-charcoal mt-1 tracking-tight leading-tight">
            {name}
          </h2>

          {/* Social Proof Stats */}
          <div className="flex items-center gap-3 mt-3 flex-wrap text-xs text-gray-500">
            <div className="flex items-center text-brand-yellow font-bold">
              <Star className="w-4 h-4 fill-brand-yellow text-brand-yellow mr-1" />
              {rating}
            </div>
            <span className="text-gray-300">•</span>
            <span>{reviews} Verified Reviews</span>
            <span className="text-gray-300">•</span>
            <span className="text-brand-purple font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Over {product.sold} customers ordered
            </span>
          </div>

          {/* Pricing blocks */}
          <div className="mt-5 p-4 bg-gray-50/70 border border-gray-100 rounded-2xl">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display font-black text-2xl text-brand-charcoal">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {offPercentage > 0 && (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    ₹{mrp.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm font-black text-brand-green bg-brand-green/10 px-2 py-0.5 rounded-lg">
                    Save ₹{(mrp - price).toLocaleString("en-IN")} ({offPercentage}% OFF)
                  </span>
                </>
              )}
            </div>

            {/* Exclusive Bank Offers list */}
            <div className="mt-3.5 pt-3 border-t border-gray-200/50 flex flex-col gap-1.5">
              <div className="text-[11px] font-semibold text-brand-charcoal flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                <span>Special Bank Promotion: 10% instant discount on HDFC/ICICI Cards</span>
              </div>
              <div className="text-[11px] font-medium text-gray-500 pl-5">
                ✦ Get GST Invoice &amp; claim up to 18% Input Tax Credit at checkout
              </div>
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex border-b border-gray-100 mt-6 shrink-0">
            <button
              onClick={() => {
                setActiveTab("specs");
                playSound.click();
              }}
              className={`pb-2.5 text-xs font-bold mr-6 relative cursor-pointer ${
                activeTab === "specs" ? "text-brand-charcoal" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Specifications
              {activeTab === "specs" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple rounded-full" />
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab("delivery");
                playSound.click();
              }}
              className={`pb-2.5 text-xs font-bold mr-6 relative cursor-pointer ${
                activeTab === "delivery" ? "text-brand-charcoal" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Shipping &amp; Delivery
              {activeTab === "delivery" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple rounded-full" />
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab("bulk");
                playSound.click();
              }}
              className={`pb-2.5 text-xs font-bold mr-6 relative cursor-pointer ${
                activeTab === "bulk" ? "text-brand-charcoal" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Wholesale Bulk Tiers
              {activeTab === "bulk" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-purple rounded-full" />
              )}
            </button>
          </div>

          {/* Tab contents panel */}
          <div className="py-4 flex-1 text-xs text-gray-600 leading-relaxed font-sans min-h-[100px]">
            {activeTab === "specs" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="font-semibold text-gray-400">Manufacturer</span>
                  <span className="text-brand-charcoal font-medium">RetailX Official</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="font-semibold text-gray-400">Premium Rating</span>
                  <span className="text-brand-charcoal font-medium">✦ 5-Star Grade</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="font-semibold text-gray-400">Warranty Protection</span>
                  <span className="text-brand-charcoal font-medium">1-Year Brand Warranty</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="font-semibold text-gray-400">Availability</span>
                  <span className={`font-semibold ${stock > 0 ? "text-brand-green" : "text-brand-red"}`}>
                    {stock > 0 ? "In Stock (Ready to dispatch)" : "Out of stock"}
                  </span>
                </div>
                <div className="col-span-1 md:col-span-2 pt-2 text-gray-500">
                  This enterprise-grade {category.toLowerCase()} model offers optimized thermal performance, pristine component build structures, and instant local diagnostics tools pre-installed.
                </div>
              </div>
            )}

            {activeTab === "delivery" && (
              <div>
                <p className="mb-3 font-medium text-gray-500">
                  Enter your local pin code to estimate exact arrival dates &amp; view cod eligibility:
                </p>
                <form onSubmit={handlePinCheck} className="flex gap-2 mb-3.5">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="Enter 6-digit PIN (e.g. 400001)"
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white text-xs text-brand-charcoal focus:border-brand-purple outline-none transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-brand-charcoal hover:bg-brand-purple text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Check
                  </button>
                </form>

                {pinStatus.checked && (
                  <div className={`p-3 rounded-xl flex items-start gap-2 text-xs font-semibold ${
                    pinStatus.success ? "bg-brand-green/10 text-brand-green" : "bg-brand-red/10 text-brand-red"
                  }`}>
                    {pinStatus.success ? (
                      <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{pinStatus.msg}</span>
                  </div>
                )}
              </div>
            )}

            {activeTab === "bulk" && (
              <div>
                <p className="mb-3 font-semibold text-gray-500 flex items-center gap-1">
                  <Percent className="w-4 h-4 text-brand-purple" />
                  <span>Automatic Bulk Discounts cross-sku:</span>
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-sans">
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="text-gray-400 font-medium">10 - 19 units</div>
                    <div className="text-brand-green font-bold text-xs mt-0.5">10% Off Catalog</div>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="text-gray-400 font-medium">20 - 49 units</div>
                    <div className="text-brand-green font-bold text-xs mt-0.5">15% Off Catalog</div>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="text-gray-400 font-medium">50+ units</div>
                    <div className="text-brand-green font-bold text-xs mt-0.5">20% Off Catalog</div>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-3 italic text-center">
                  *No bulk codes needed! Discounts auto-apply in your checkout total the moment you increase item counts.
                </p>
              </div>
            )}
          </div>

          {/* Sticky footer action buttons */}
          <div className="border-t border-gray-100 pt-5 mt-auto flex items-center gap-3 shrink-0">
            <button
              disabled={stock <= 0}
              onClick={() => {
                onAddToCart(id);
                playSound.addCart();
              }}
              className="flex-1 bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 disabled:from-gray-300 disabled:to-gray-400 text-white text-xs font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {stock <= 0 ? "Temporarily Out of Stock" : "Add to Shopping Cart"}
            </button>

            <button
              onClick={() => {
                onToggleWish(id);
                playSound.click();
              }}
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
                isWished
                  ? "bg-brand-red/10 border-brand-red/20 text-brand-red scale-105"
                  : "bg-gray-50 border-gray-200 text-gray-400 hover:text-brand-red hover:bg-white"
              }`}
              title="Add to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWished ? "fill-brand-red" : ""}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

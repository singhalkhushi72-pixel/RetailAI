import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Trash2, Tag, Gift, ShoppingBag, Truck, Percent, Sparkles, Plus, Minus, ArrowRight, Heart, AlertCircle, Check } from "lucide-react";
import { Product, Cart, Coupon } from "../types";
import { ProductIcon } from "./ProductIcon";
import { playSound } from "./AudioEngine";
import { COUPONS, CAT_METADATA } from "./Constants";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Cart;
  products: Product[];
  wishlist: Set<number>;
  onQtyChange: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
  onMoveToCart: (id: number) => void;
  appliedCoupon: string | null;
  onApplyCoupon: (code: string | null) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  wishlist,
  onQtyChange,
  onRemove,
  onMoveToCart,
  appliedCoupon,
  onApplyCoupon,
  onCheckout,
}) => {
  const [couponText, setCouponText] = useState("");
  const [couponError, setCouponError] = useState("");

  const cartEntries = Object.entries(cart) as [string, number][];
  const totalItemsCount = cartEntries.reduce((acc, [, q]) => acc + q, 0);

  // Compute pricing totals
  let rawSubtotal = 0;
  let mrpTotal = 0;

  const cartDetails = cartEntries.map(([idStr, qty]) => {
    const id = parseInt(idStr);
    const p = products.find((x) => x.id === id);
    if (!p) return null;

    // Check bulk discount rate
    let bulkRate = 0;
    if (qty >= 50) bulkRate = 0.20;
    else if (qty >= 20) bulkRate = 0.15;
    else if (qty >= 10) bulkRate = 0.10;

    const singlePrice = p.price * (1 - bulkRate);
    const lineTotal = singlePrice * qty;
    const lineMrp = p.mrp * qty;

    rawSubtotal += lineTotal;
    mrpTotal += p.mrp * qty;

    return {
      product: p,
      qty,
      bulkRate,
      singlePrice,
      lineTotal,
    };
  }).filter(Boolean);

  // Apply Coupon discount
  let couponDiscount = 0;
  let couponStatusMsg = "";

  if (appliedCoupon) {
    const c = COUPONS[appliedCoupon];
    if (c) {
      if (rawSubtotal >= c.min) {
        couponDiscount = c.type === "pct" ? rawSubtotal * (c.value / 100) : c.value;
        couponStatusMsg = `✓ ${c.code} Applied: ${c.label}`;
      } else {
        couponStatusMsg = `Add ₹${(c.min - rawSubtotal).toLocaleString("en-IN")} more to activate ${c.code}`;
      }
    }
  }

  const subtotalAfterCoupon = Math.max(0, rawSubtotal - couponDiscount);
  const savings = mrpTotal - subtotalAfterCoupon;
  const gst = subtotalAfterCoupon * 0.18;
  const shippingLimit = 2000;
  const shipping = subtotalAfterCoupon >= shippingLimit || subtotalAfterCoupon === 0 ? 0 : 149;
  const finalTotal = subtotalAfterCoupon + gst + shipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponText.trim().toUpperCase();
    if (!code) return;

    if (COUPONS[code]) {
      const c = COUPONS[code];
      if (rawSubtotal < c.min) {
        setCouponError(`Min order value for ${code} is ₹${c.min.toLocaleString("en-IN")}`);
        playSound.remove();
      } else {
        onApplyCoupon(code);
        setCouponError("");
        playSound.success();
      }
    } else {
      setCouponError("Invalid promo coupon code");
      playSound.remove();
    }
  };

  const handleRemoveCoupon = () => {
    onApplyCoupon(null);
    setCouponText("");
    setCouponError("");
    playSound.remove();
  };

  // Shipping progress computations
  const shipPct = Math.min(100, Math.round((subtotalAfterCoupon / shippingLimit) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark Glassmorphism Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#02050A]/60 backdrop-blur-sm z-50 cursor-pointer"
          />

          {/* Sliding Cart Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 h-screen w-full max-w-md bg-white shadow-2xl z-50 flex flex-col justify-between"
          >
            {/* Header section */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-purple" />
                <h3 className="font-display font-bold text-base text-brand-charcoal">
                  Your Cart
                </h3>
                {totalItemsCount > 0 && (
                  <span className="text-[10px] font-mono font-bold bg-brand-cyan text-brand-charcoal px-2.5 py-0.5 rounded-full shrink-0">
                    {totalItemsCount} items
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-gray-200 border border-transparent hover:border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-charcoal transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Products List & Cart actions */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-thin flex flex-col gap-4">
              {/* Free shipping gamified progress bar */}
              {totalItemsCount > 0 && (
                <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-2xl">
                  <div className="flex items-center justify-between text-xs font-semibold text-brand-charcoal mb-2">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-brand-green" />
                      <span>
                        {subtotalAfterCoupon >= shippingLimit
                          ? "🎉 Standard Shipping is 100% Free!"
                          : `Spend ₹${(shippingLimit - subtotalAfterCoupon).toLocaleString("en-IN")} more for Free Shipping`}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-400">{shipPct}%</span>
                  </div>
                  <div className="h-2 w-full bg-gray-200/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-green rounded-full transition-all duration-500"
                      style={{ width: `${shipPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Products listing */}
              {cartDetails.length === 0 ? (
                <div className="text-center py-16 flex flex-col items-center gap-2">
                  <span className="text-4xl filter grayscale">🛒</span>
                  <p className="text-xs.5 font-bold text-gray-400 mt-2">
                    Your shopping cart is currently empty
                  </p>
                  <p className="text-[11px] text-gray-400 max-w-[240px] leading-relaxed mx-auto">
                    Browse our premium catalog, add products, and increase quantities to cross-save with wholesale bulk rates!
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {cartDetails.map((item) => {
                    if (!item) return null;
                    const { product, qty, bulkRate, singlePrice, lineTotal } = item;
                    const catMeta = CAT_METADATA[product.category] || { bg: "from-gray-500 to-gray-700" };

                    return (
                      <div
                        key={product.id}
                        className="flex items-center gap-3.5 p-3 border border-gray-100 rounded-2xl hover:border-gray-200 transition-colors bg-white group"
                      >
                        {/* Miniature Product Drawing */}
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${catMeta.bg} flex items-center justify-center shrink-0 shadow-sm relative group-hover:scale-105 transition-transform`}>
                          <ProductIcon product={product} size={30} />
                        </div>

                        {/* Description and Qty controls */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-brand-charcoal truncate pr-2 group-hover:text-brand-blue transition-colors">
                            {product.name}
                          </h4>
                          <div className="text-[10px] text-gray-400 mt-0.5 mb-2">
                            Unit Price: ₹{product.price.toLocaleString("en-IN")}
                          </div>

                          {/* Increment / Decrement controls */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 bg-gray-50 border border-gray-200/50 rounded-lg p-0.5 shrink-0">
                              <button
                                onClick={() => onQtyChange(product.id, -1)}
                                className="w-5.5 h-5.5 rounded-md hover:bg-white flex items-center justify-center text-gray-500 hover:text-brand-charcoal transition-all active:scale-90 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-bold text-brand-charcoal min-w-[20px] text-center">
                                {qty}
                              </span>
                              <button
                                onClick={() => onQtyChange(product.id, 1)}
                                disabled={qty >= product.stock}
                                className="w-5.5 h-5.5 rounded-md hover:bg-white disabled:opacity-40 flex items-center justify-center text-gray-500 hover:text-brand-charcoal transition-all active:scale-90 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Wholesale tag */}
                            {bulkRate > 0 && (
                              <span className="text-[9px] font-mono font-bold bg-brand-green/10 text-brand-green px-2 py-0.5 rounded-full">
                                -{Math.round(bulkRate * 100)}% bulk tier
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Pricing details and removal */}
                        <div className="text-right shrink-0">
                          <div className="font-display font-black text-xs.5 text-brand-charcoal">
                            ₹{lineTotal.toLocaleString("en-IN")}
                          </div>
                          <button
                            onClick={() => onRemove(product.id)}
                            className="text-gray-400 hover:text-brand-red p-1 rounded-lg hover:bg-brand-red/5 transition-all mt-1 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Upselling Wishlist Section: Nykaa Meets Myntra strategy */}
              {wishlist.size > 0 && (
                <div className="mt-6 pt-5 border-t border-dashed border-gray-200">
                  <div className="flex items-center gap-1 text-xs font-bold text-brand-charcoal mb-3">
                    <Heart className="w-4 h-4 fill-brand-red text-brand-red" />
                    <span>From Your Wishlist (Move to Cart)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(Array.from(wishlist) as number[]).map((id) => {
                      const p = products.find((x) => x.id === id);
                      if (!p || cart[id]) return null;
                      const catMeta = CAT_METADATA[p.category] || { bg: "from-gray-500 to-gray-700" };

                      return (
                        <div
                          key={p.id}
                          className="p-2 border border-gray-100 rounded-xl flex flex-col justify-between bg-gray-50/40 hover:bg-white hover:shadow-md transition-all group"
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${catMeta.bg} flex items-center justify-center shrink-0`}>
                              <ProductIcon product={p} size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h5 className="text-[10px] font-bold text-brand-charcoal truncate">
                                {p.name}
                              </h5>
                              <span className="text-[9px] font-mono font-extrabold text-brand-cyan bg-[#0D1B30] px-1.5 py-0.5 rounded">
                                ₹{p.price.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                          <button
                            disabled={p.stock <= 0}
                            onClick={() => onMoveToCart(p.id)}
                            className="mt-2 w-full py-1.5 bg-brand-charcoal hover:bg-brand-purple text-white font-bold text-[9px] rounded-lg cursor-pointer transition-colors"
                          >
                            {p.stock <= 0 ? "No Stock" : "Move to Cart"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky summary & coupon codes block */}
            {totalItemsCount > 0 && (
              <div className="p-5 border-t border-gray-100 bg-gray-50 flex flex-col gap-3 shrink-0">
                {/* Active coupon validation */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={couponText}
                      disabled={!!appliedCoupon}
                      onChange={(e) => {
                        setCouponText(e.target.value);
                        setCouponError("");
                      }}
                      placeholder={appliedCoupon ? appliedCoupon : "Enter WELCOME10, MEGA15..."}
                      className="w-full bg-white border border-gray-200 focus:border-brand-purple outline-none py-2 pl-9 pr-3 rounded-xl text-xs font-mono tracking-wider font-bold text-brand-charcoal disabled:bg-gray-100 disabled:text-gray-400"
                    />
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="bg-brand-red/10 border border-brand-red/20 text-brand-red font-bold text-xs px-4 rounded-xl hover:bg-brand-red hover:text-white transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="bg-brand-charcoal hover:bg-brand-purple text-white text-xs font-bold px-4 rounded-xl transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </form>

                {couponError && (
                  <div className="text-[10px] text-brand-red font-bold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{couponError}</span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="text-[10px] text-brand-green font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 bg-brand-green/10 p-0.5 rounded-full" />
                    <span>{couponStatusMsg}</span>
                  </div>
                )}

                {/* Subtotal metrics list */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-gray-200/50 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Catalog subtotal</span>
                    <span>₹{mrpTotal.toLocaleString("en-IN")}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-brand-green font-bold">
                      <span className="flex items-center gap-0.5">
                        <Gift className="w-3.5 h-3.5" /> Total Wholesale Savings
                      </span>
                      <span>-₹{savings.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-brand-purple font-bold">
                      <span>Promo Coupon Discount</span>
                      <span>-₹{couponDiscount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-400">
                    <span>GST (18% applied)</span>
                    <span>₹{gst.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Standard Delivery</span>
                    <span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-brand-charcoal font-black font-display text-sm mt-1.5 pt-2 border-t border-gray-200">
                    <span>Grand Total</span>
                    <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Interactive Checkout button */}
                <button
                  onClick={onCheckout}
                  className="w-full bg-gradient-to-r from-brand-blue to-brand-purple text-white font-display font-extrabold text-sm py-3.5 rounded-2xl flex items-center justify-center gap-2 mt-1.5 shadow-lg shadow-brand-blue/20 hover:shadow-brand-blue/40 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Checkout Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

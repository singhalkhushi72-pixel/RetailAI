import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ShoppingBag, Gift, Star, Clock, Heart, ArrowRight, ShoppingCart, CheckCircle, X } from "lucide-react";
import { Product, Order, Cart } from "./types";
import { INITIAL_PRODUCTS, COUPONS, BRANDS, CAT_METADATA } from "./components/Constants";
import { playSound, setSoundEnabled } from "./components/AudioEngine";
import { CustomerHeader } from "./components/CustomerHeader";
import { ProductCard } from "./components/ProductCard";
import { QuickViewModal } from "./components/QuickViewModal";
import { CartDrawer } from "./components/CartDrawer";
import { AdminPanel } from "./components/AdminPanel";
import { ProductIcon } from "./components/ProductIcon";
import { SupportWidget } from "./components/SupportWidget";
import { BalloonsCelebration } from "./components/BalloonsCelebration";
import { OffersHub } from "./components/OffersHub";

export default function App() {
  // Global States
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<Cart>({});
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [orders, setOrders] = useState<Order[]>([
    { id: "RX-88231", name: "Ananya Sharma", amt: 78990, status: "Delivered", timestamp: "Today, 10:24 AM", items: [] },
    { id: "RX-88230", name: "Rohit Kumar", amt: 34990, status: "Dispatched", timestamp: "Today, 09:15 AM", items: [] },
    { id: "RX-88229", name: "Meera Patel", amt: 112990, status: "Packed", timestamp: "Yesterday, 04:50 PM", items: [] },
    { id: "RX-88228", name: "Vikram Tomar", amt: 8990, status: "Pending", timestamp: "Yesterday, 02:11 PM", items: [] },
  ]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [loyaltyPoints, setLoyaltyPoints] = useState(240);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);

  // Layout Controls
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [justSyncedId, setJustSyncedId] = useState<number | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>([]);

  // Floating Cart & Notification states
  const [cartPulse, setCartPulse] = useState(false);
  const [lastAddedProduct, setLastAddedProduct] = useState<Product | null>(null);
  const [showAddNotification, setShowAddNotification] = useState(false);
  const notificationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Hero carousel banner
  const [heroIndex, setHeroIndex] = useState(0);
  const [countdownText, setCountdownText] = useState("02:47:00");

  // Balloon trigger state
  const [balloonTriggerCount, setBalloonTriggerCount] = useState(0);

  // Checkout modal stats
  const [checkoutData, setCheckoutData] = useState<{
    orderId: string;
    amt: number;
    savings: number;
    points: number;
    coupon: string | null;
  } | null>(null);

  // Flash Sale Deadline
  const deadlineRef = useRef(Date.now() + 2 * 3600 * 1000 + 47 * 60 * 1000);

  // Automatic slide rotation
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % 3);
    }, 5500);

    // Live countdown timer ticking
    const timerInterval = setInterval(() => {
      const diff = Math.max(0, deadlineRef.current - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pad = (n: number) => String(n).padStart(2, "0");
      setCountdownText(`${pad(h)}:${pad(m)}:${pad(s)}`);
    }, 1000);

    return () => {
      clearInterval(slideInterval);
      clearInterval(timerInterval);
    };
  }, []);

  // Sync sound setting
  const handleSoundToggle = () => {
    const nextVal = !soundOn;
    setSoundOn(nextVal);
    setSoundEnabled(nextVal);
    playSound.click();
  };

  // Add items handler
  const handleAddToCart = (id: number) => {
    const p = products.find((x) => x.id === id);
    if (p) {
      setLastAddedProduct(p);
      setCartPulse(true);
      setShowAddNotification(true);

      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }
      notificationTimeoutRef.current = setTimeout(() => {
        setShowAddNotification(false);
      }, 4000);
    }
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
    playSound.addCart();
    setTimeout(() => {
      setCartPulse(false);
    }, 850);
  };

  // Adjust cart items qty
  const handleQtyChange = (id: number, delta: number) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;

    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      if (nextQty <= 0) {
        playSound.remove();
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      if (nextQty > p.stock) {
        playSound.remove();
        return prev;
      }
      playSound.click();
      return { ...prev, [id]: nextQty };
    });
  };

  // Delete cart row
  const handleRemoveFromCart = (id: number) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    playSound.remove();
  };

  // Bookmark toggler
  const handleToggleWish = (id: number) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      playSound.click();
      return next;
    });
  };

  // Move bookmarked items back into cart
  const handleMoveToCart = (id: number) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    handleAddToCart(id);
  };

  // Purchase Checkout process
  const handleCheckoutSubmit = () => {
    const cartEntries = Object.entries(cart) as [string, number][];
    if (cartEntries.length === 0) return;

    // Pricing formulas
    let mrpTotal = 0;
    let rawSubtotal = 0;

    cartEntries.forEach(([idStr, qty]) => {
      const id = parseInt(idStr);
      const p = products.find((x) => x.id === id);
      if (!p) return;

      let bulkRate = 0;
      if (qty >= 50) bulkRate = 0.20;
      else if (qty >= 20) bulkRate = 0.15;
      else if (qty >= 10) bulkRate = 0.10;

      rawSubtotal += p.price * qty * (1 - bulkRate);
      mrpTotal += p.mrp * qty;
    });

    let couponDiscount = 0;
    if (appliedCoupon) {
      const c = COUPONS[appliedCoupon];
      if (c && rawSubtotal >= c.min) {
        couponDiscount = c.type === "pct" ? rawSubtotal * (c.value / 100) : c.value;
      }
    }

    const subtotalAfterCoupon = Math.max(0, rawSubtotal - couponDiscount);
    const gst = subtotalAfterCoupon * 0.18;
    const shipping = subtotalAfterCoupon >= 2000 ? 0 : 149;
    const orderFinalAmt = subtotalAfterCoupon + gst + shipping;
    const totalSavings = mrpTotal - subtotalAfterCoupon;

    // Deduct stock limits & log sales
    const updatedProducts = products.map((p) => {
      const qtyInCart = cart[p.id];
      if (qtyInCart) {
        return {
          ...p,
          stock: Math.max(0, p.stock - qtyInCart),
          sold: p.sold + qtyInCart,
        };
      }
      return p;
    });

    setProducts(updatedProducts);

    // Save order history entry
    const timestampStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const orderId = `RX-${88232 + orders.length}`;
    const newOrder: Order = {
      id: orderId,
      name: "Guest Customer",
      amt: orderFinalAmt,
      status: "Pending",
      timestamp: `Today, ${timestampStr}`,
      items: cartEntries.map(([idStr, qty]) => {
        const p = products.find((x) => x.id === parseInt(idStr))!;
        return {
          productId: p.id,
          name: p.name,
          qty,
          price: p.price,
        };
      }),
    };

    setOrders([newOrder, ...orders]);

    // Give points reward
    const rewardPoints = Math.round(orderFinalAmt / 100);
    setLoyaltyPoints((prev) => prev + rewardPoints);

    // Trigger celebration dialog
    setCheckoutData({
      orderId,
      amt: orderFinalAmt,
      savings: totalSavings,
      points: rewardPoints,
      coupon: appliedCoupon,
    });

    // Spawn checkout celebration balloons
    setBalloonTriggerCount((prev) => prev + 1);

    // Reset inputs
    setCart({});
    setAppliedCoupon(null);
    setShowCartDrawer(false);
    playSound.success();
  };

  // Teleport jump scroll with spotlight flash
  const handleProductJump = (id: number) => {
    setJustSyncedId(id);
    setSelectedProductId(id);

    // Track recently viewed
    setRecentlyViewed((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));

    setTimeout(() => {
      setJustSyncedId(null);
    }, 1200);

    // Trigger viewport scroll
    setTimeout(() => {
      const el = document.getElementById(`product-card-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 200);
  };

  // Open Quick view modal
  const handleOpenQuickView = (id: number) => {
    setSelectedProductId(id);
    setRecentlyViewed((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
  };

  // Admin order status modifier
  const handleOrderUpdate = (idx: number, status: Order["status"]) => {
    const copy = [...orders];
    copy[idx].status = status;
    setOrders(copy);
    playSound.success();
  };

  // Unique lists calculations
  const uniqueCategories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const gridFilteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const cartTotalQty = (Object.values(cart) as number[]).reduce((acc, q) => acc + q, 0);

  // Rail collections filtered sets
  const trendingRailProducts = products
    .filter((p) => p.badge === "trending" || p.sold > 100)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 6);

  const bestsellerRailProducts = [...products].sort((a, b) => b.sold - a.sold).slice(0, 6);

  const dealsRailProducts = products
    .map((p) => ({ p, off: Math.round((1 - p.price / p.mrp) * 100) }))
    .sort((a, b) => b.off - a.off)
    .slice(0, 6)
    .map((x) => x.p);

  const gamingRailProducts = products.filter(
    (p) => p.category === "Gaming PCs" || /gaming|monitor/i.test(p.category)
  );

  const wfhRailProducts = products.filter((p) =>
    ["Laptops", "Monitors", "Audio", "Software"].includes(p.category)
  );

  const premiumRailProducts = [...products].sort((a, b) => b.price - a.price).slice(0, 6);

  // Compute active cart subtotal for the Offers Hub
  const cartEntriesForTotal = Object.entries(cart) as [string, number][];
  const activeCartSubtotal = cartEntriesForTotal.reduce((acc, [idStr, qty]) => {
    const p = products.find((x) => x.id === parseInt(idStr));
    if (!p) return acc;
    let bulkRate = 0;
    if (qty >= 50) bulkRate = 0.20;
    else if (qty >= 20) bulkRate = 0.15;
    else if (qty >= 10) bulkRate = 0.10;
    return acc + p.price * qty * (1 - bulkRate);
  }, 0);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-brand-bg w-full">
      {/* ===================== LEFT PANE: CUSTOMER ===================== */}
      <section className="relative w-full lg:w-1/2 border-b lg:border-b-0 lg:border-r border-white/10 h-[50vh] lg:h-screen overflow-y-auto flex flex-col justify-between" id="customer-viewport">
        {/* Infinite Promotional Marquee Ribbon Banner */}
        <div className="bg-gradient-to-r from-brand-orange to-brand-red py-1.5 overflow-hidden relative select-none z-50">
          <div className="flex gap-14 animate-[marquee_20s_linear_infinite] text-[10px] font-mono font-bold uppercase tracking-wider text-white whitespace-nowrap">
            <span>⚡ MEGA ELECTRONICS SALE: TAKE EXTRA 10% OFF USING CODE &quot;WELCOME10&quot; ON YOUR FIRST PURCHASE ⚡</span>
            <span>✦ UNLOCK 15% WHOLESALE DEALS ON QUANTITIES GREATER THAN 20 PIECES ✦</span>
            <span>⚡ FREE EXPEDITE COURIER DELIVERY NATIONWIDE ON ORDERS EXCEEDING ₹2,000 ⚡</span>
          </div>
        </div>

        {/* Customer Glass Navigation Bar */}
        <CustomerHeader
          products={products}
          onProductSelect={handleProductJump}
          loyaltyPoints={loyaltyPoints}
          wishlistSize={wishlist.size}
          cartCount={cartTotalQty}
          soundOn={soundOn}
          onSoundToggle={handleSoundToggle}
          onCartToggle={() => {
            setShowCartDrawer(true);
            playSound.click();
          }}
          onSupportToggle={() => {
            setShowSupport((prev) => !prev);
            playSound.click();
          }}
        />

        {/* Floating Mini Sticky Cart Badge that's always visible as you scroll */}
        <AnimatePresence>
          {cartTotalQty > 0 && (
            <div className="sticky top-18 self-end mr-6 z-40 h-0 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -10 }}
                animate={{
                  opacity: 1,
                  scale: cartPulse ? [1, 1.25, 0.95, 1.05, 1] : 1,
                  y: 0,
                }}
                exit={{ opacity: 0, scale: 0.8, y: -10 }}
                transition={{
                  opacity: { type: "spring", damping: 20, stiffness: 300 },
                  y: { type: "spring", damping: 20, stiffness: 300 },
                  scale: cartPulse
                    ? { duration: 0.85, ease: "easeInOut" }
                    : { type: "spring", damping: 20, stiffness: 300 },
                }}
                className="absolute top-0 right-0 pointer-events-auto"
              >
                <motion.button
                  onClick={() => {
                    setShowCartDrawer(true);
                    playSound.click();
                  }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-brand-cyan to-[#1E82FF] text-brand-charcoal font-black rounded-full px-4 py-2.5 shadow-[0_12px_30px_rgba(47,212,255,0.35)] border border-white/12 flex items-center gap-2 cursor-pointer text-xs.5 transition-transform"
                >
                  <div className="relative flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4 text-brand-charcoal" />
                    <span className="absolute -top-2 -right-2 bg-brand-red text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-brand-cyan">
                      {cartTotalQty}
                    </span>
                  </div>
                  <span className="font-display font-black uppercase tracking-tight text-brand-charcoal text-[11px]">
                    Cart Items ({cartTotalQty})
                  </span>
                </motion.button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Hero Banner Carousel slider */}
        <div className="relative h-96 shrink-0 overflow-hidden bg-brand-bg select-none">
          {/* Background blurred ambiance spots */}
          <div className="absolute top-10 right-10 w-44 h-44 bg-brand-blue/15 rounded-full filter blur-3xl animate-pulse" />
          <div className="absolute bottom-10 left-10 w-44 h-44 bg-brand-purple/15 rounded-full filter blur-3xl" />

          {/* Slide 1 */}
          <div
            className={`absolute inset-0 p-6 md:p-10 flex flex-col justify-center transition-all duration-700 ${
              heroIndex === 0 ? "opacity-100 pointer-events-all translate-x-0" : "opacity-0 pointer-events-none translate-x-12"
            }`}
          >
            <span className="text-[10px] font-mono font-bold tracking-widest text-brand-cyan uppercase flex items-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green animate-ping" />
              LIVE REAL-TIME WAREHOUSE CATALOG
            </span>
            <div className="flex gap-2 mb-3.5">
              <span className="text-[9px] font-extrabold bg-brand-green/20 text-brand-green px-2.5 py-1 rounded-md">
                🆕 FRESH RELEASES
              </span>
              <span className="text-[9px] font-extrabold bg-brand-purple/20 text-brand-purple px-2.5 py-1 rounded-md">
                ⚡ LIMITED INVENTORY
              </span>
            </div>
            <h2 className="font-display font-black text-2xl md:text-4xl text-white tracking-tight leading-tight max-w-md">
              Enterprise technology, <br />
              <span className="bg-gradient-to-r from-brand-cyan to-brand-purple bg-clip-text text-transparent">
                priced by the single unit.
              </span>
            </h2>
            <p className="text-xs.5 text-brand-slate max-w-sm leading-relaxed mt-2.5">
              Laptops, computing towers, smartphone units, and server software licenses — with automated bulk volume pricing.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  document.getElementById("shop-grid-section")?.scrollIntoView({ behavior: "smooth" });
                  playSound.click();
                }}
                className="bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg cursor-pointer transition-opacity"
              >
                Shop Storefront
              </button>
            </div>
          </div>

          {/* Slide 2 */}
          <div
            className={`absolute inset-0 p-6 md:p-10 flex flex-col justify-center transition-all duration-700 ${
              heroIndex === 1 ? "opacity-100 pointer-events-all translate-x-0" : "opacity-0 pointer-events-none translate-x-12"
            }`}
          >
            <span className="text-[10px] font-mono font-bold tracking-widest text-brand-orange uppercase flex items-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-ping" />
              LIMITED-TIME FLASH DEAL ACTIVE
            </span>
            <div className="flex gap-2 mb-3.5">
              <span className="text-[9px] font-extrabold bg-brand-orange/20 text-brand-orange px-2.5 py-1 rounded-md">
                🔥 TODAY ONLY
              </span>
            </div>
            <h2 className="font-display font-black text-2xl md:text-4xl text-white tracking-tight leading-tight max-w-md">
              Save up to 20% <br />
              <span className="bg-gradient-to-r from-brand-orange to-brand-red bg-clip-text text-transparent">
                before the countdown expires.
              </span>
            </h2>
            <p className="text-xs.5 text-brand-slate max-w-sm leading-relaxed mt-2.5">
              Instantly stack bulk items discount with promotional codes. Time is running out.
            </p>
            <div className="mt-4 flex items-center gap-2.5 bg-black/40 border border-white/8 w-fit py-2 px-4 rounded-xl text-xs.5 font-bold text-white font-mono">
              <Clock className="w-4 h-4 text-brand-orange" />
              <span>Deal Ends In:</span>
              <span className="text-brand-orange">{countdownText}</span>
            </div>
          </div>

          {/* Slide 3 */}
          <div
            className={`absolute inset-0 p-6 md:p-10 flex flex-col justify-center transition-all duration-700 ${
              heroIndex === 2 ? "opacity-100 pointer-events-all translate-x-0" : "opacity-0 pointer-events-none translate-x-12"
            }`}
          >
            <span className="text-[10px] font-mono font-bold tracking-widest text-brand-purple uppercase flex items-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-purple animate-ping" />
              AI RECOMMENDED CURATION
            </span>
            <div className="flex gap-2 mb-3.5">
              <span className="text-[9px] font-extrabold bg-brand-purple/20 text-brand-purple px-2.5 py-1 rounded-md">
                ✦ PLATINUM PICKS
              </span>
            </div>
            <h2 className="font-display font-black text-2xl md:text-4xl text-white tracking-tight leading-tight max-w-md">
              Top-tier hardware configurations <br />
              <span className="bg-gradient-to-r from-brand-purple to-brand-cyan bg-clip-text text-transparent">
                without compromise.
              </span>
            </h2>
            <p className="text-xs.5 text-brand-slate max-w-sm leading-relaxed mt-2.5">
              Flagship gaming towers, high-density monitors, and pristine audio configurations voted best by customers.
            </p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  document.getElementById("premium-rail-section")?.scrollIntoView({ behavior: "smooth" });
                  playSound.click();
                }}
                className="bg-brand-charcoal text-white hover:bg-white/10 font-bold text-xs px-5 py-3 rounded-xl border border-white/14 cursor-pointer transition-colors"
              >
                Browse Premium Rail
              </button>
            </div>
          </div>

          {/* Bullet dots navigator */}
          <div className="absolute bottom-5 left-6 md:left-10 flex gap-2">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => {
                  setHeroIndex(i);
                  playSound.click();
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  heroIndex === i ? "w-6 bg-brand-cyan" : "w-1.5 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Dynamic sliding horizontal rails */}
        <div className="flex flex-col gap-8 py-4 shrink-0">
          {/* Trending Rail */}
          <div>
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                🔥 Popular &amp; Trending Products
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {trendingRailProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenQuickView(p.id)}
                  className="bg-[#111726] border border-white/8 hover:border-brand-cyan/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <ProductIcon product={p} size={30} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[11px] font-bold text-white truncate">{p.name}</h4>
                      <span className="text-[9px] text-[#8A93AB]">{p.category}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Sellers Rail */}
          <div>
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                ⭐ Verified Best Sellers
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {bestsellerRailProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenQuickView(p.id)}
                  className="bg-[#111726] border border-white/8 hover:border-brand-blue/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <ProductIcon product={p} size={30} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[11px] font-bold text-white truncate">{p.name}</h4>
                      <span className="text-[9px] font-bold text-brand-orange">
                        {p.sold} units bought
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Deals Rail */}
          <div>
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                🏷️ Today&apos;s Hot Deals
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {dealsRailProducts.map((p) => {
                const off = Math.round((1 - p.price / p.mrp) * 100);
                return (
                  <div
                    key={p.id}
                    onClick={() => handleOpenQuickView(p.id)}
                    className="bg-[#111726] border border-white/8 hover:border-brand-red/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-1.5 right-1.5 text-[8px] font-bold bg-brand-red text-white px-2 py-0.5 rounded-md">
                      {off}% OFF
                    </div>
                    <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                      <ProductIcon product={p} size={30} />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-[11px] font-bold text-white truncate pr-6">{p.name}</h4>
                        <span className="text-[9px] text-gray-500 line-through">
                          ₹{p.mrp.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-brand-cyan">
                        ₹{p.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gaming zone */}
          <div>
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                🎮 Gaming Gear Arena
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {gamingRailProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenQuickView(p.id)}
                  className="bg-[#111726] border border-white/8 hover:border-brand-purple/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <ProductIcon product={p} size={30} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[11px] font-bold text-white truncate">{p.name}</h4>
                      <span className="text-[9px] text-[#8A93AB]">{p.category}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Work from home Rail */}
          <div>
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                💼 Work From Home Essentials
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {wfhRailProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenQuickView(p.id)}
                  className="bg-[#111726] border border-white/8 hover:border-brand-blue/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <ProductIcon product={p} size={30} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[11px] font-bold text-white truncate">{p.name}</h4>
                      <span className="text-[9px] text-[#8A93AB]">{p.category}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Premium Rail */}
          <div id="premium-rail-section">
            <div className="px-6 mb-3 flex items-baseline justify-between">
              <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                ✦ Premium Collection Flagships
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin scroll-snap-x">
              {premiumRailProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenQuickView(p.id)}
                  className="bg-[#111726] border border-white/8 hover:border-[#F5B93F]/40 p-3.5 rounded-2xl cursor-pointer flex gap-3 shrink-0 w-64 scroll-snap-align-start hover:scale-[1.02] transition-all relative overflow-hidden"
                >
                  <div className="absolute top-1.5 right-1.5 text-[8px] font-bold bg-brand-yellow/15 text-brand-yellow px-2 py-0.5 rounded-md">
                    PLATINUM
                  </div>
                  <div className={`w-14 h-14 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-xl flex items-center justify-center shrink-0`}>
                    <ProductIcon product={p} size={30} />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[11px] font-bold text-white truncate pr-12">{p.name}</h4>
                      <span className="text-[9px] text-[#8A93AB]">{p.category}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recently Viewed list (Nykaa pattern) */}
          {recentlyViewed.length > 0 && (
            <div>
              <div className="px-6 mb-3">
                <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
                  🕓 Recently Viewed Items
                </h3>
              </div>
              <div className="flex gap-4 overflow-x-auto px-6 pb-2.5 scrollbar-thin">
                {recentlyViewed.map((id) => {
                  const p = products.find((x) => x.id === id);
                  if (!p) return null;

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleOpenQuickView(p.id)}
                      className="bg-[#111726] border border-white/8 hover:border-white/20 p-3 rounded-xl cursor-pointer flex gap-2.5 shrink-0 w-44 transition-all"
                    >
                      <div className={`w-10 h-10 bg-gradient-to-br ${CAT_METADATA[p.category].bg} rounded-lg flex items-center justify-center shrink-0`}>
                        <ProductIcon product={p} size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[10px] font-bold text-white truncate">{p.name}</h4>
                        <span className="font-mono text-[11px] font-bold text-brand-cyan">
                          ₹{p.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Categories Chips Bar filter */}
        <div className="flex flex-wrap gap-2 px-6 py-4 border-t border-white/8">
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                playSound.click();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                activeCategory === cat
                  ? "bg-gradient-to-r from-brand-blue to-brand-purple text-white shadow-md shadow-brand-blue/15"
                  : "bg-white/5 border border-white/10 text-brand-slate hover:text-white hover:border-white/20"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Grid Storefront Section */}
        <div className="p-6 pt-0" id="shop-grid-section">
          <div className="flex items-center justify-between mb-4.5">
            <h3 className="font-display font-bold text-xs.5 text-white tracking-tight">
              Catalog Products
            </h3>
            <span className="text-[10px] font-mono text-[#8A93AB]">
              {gridFilteredProducts.length} elements found
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {gridFilteredProducts.map((p) => (
              <div key={p.id} id={`product-card-${p.id}`}>
                <ProductCard
                  product={p}
                  isWished={wishlist.has(p.id)}
                  onToggleWish={handleToggleWish}
                  onAddToCart={handleAddToCart}
                  onBuyNow={(id) => {
                    handleAddToCart(id);
                    setShowCartDrawer(true);
                  }}
                  onOpenQuickView={handleOpenQuickView}
                  isJustSynced={justSyncedId === p.id}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Trust Strip Builders Section */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 px-6 py-8 border-t border-white/6 bg-white/[0.01]">
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">🔒</span>
            <div>
              <p className="text-xs font-bold text-white">Secure Payments</p>
              <p className="text-[10px] text-brand-slate">256-bit SSL encrypted checkout</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">📦</span>
            <div>
              <p className="text-xs font-bold text-white">Speedy Returns</p>
              <p className="text-[10px] text-brand-slate">Standard 15-day query refund</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">🧾</span>
            <div>
              <p className="text-xs font-bold text-white">GST Invoicing</p>
              <p className="text-[10px] text-brand-slate">Submit company tin &amp; save 18%</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">📞</span>
            <div>
              <p className="text-xs font-bold text-white">24×7 Service</p>
              <p className="text-[10px] text-brand-slate">Direct line support anytime</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">👥</span>
            <div>
              <p className="text-xs font-bold text-white">1M+ Customers</p>
              <p className="text-[10px] text-brand-slate">Active registered client community</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl filter drop-shadow">🛡️</span>
            <div>
              <p className="text-xs font-bold text-white">Official Warranty</p>
              <p className="text-[10px] text-brand-slate">Includes brand coverage protect</p>
            </div>
          </div>
        </div>

        {/* Brand Showcase Logo Strip */}
        <div className="py-6 px-6 bg-black/20 border-t border-white/6 flex flex-wrap gap-x-6 gap-y-3 items-center justify-center">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="text-xs font-display font-semibold text-brand-slate/50 hover:text-white transition-colors cursor-default select-none uppercase tracking-widest"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* ===================== RIGHT PANE: ADMIN CONTROL ===================== */}
      <section className="w-full lg:w-1/2 h-[50vh] lg:h-screen overflow-y-auto" id="admin-viewport">
        <AdminPanel
          products={products}
          orders={orders}
          onProductsChange={(updated) => {
            setProducts(updated);
            // playSync tone
            playSound.sync();
          }}
          onOrderUpdate={handleOrderUpdate}
          onProductJump={handleProductJump}
        />
      </section>

      {/* ===================== LAYOUT POPUPS & DRAWERS ===================== */}

      {/* Quick Specs detail Modal */}
      {selectedProductId !== null && (
        <QuickViewModal
          product={products.find((p) => p.id === selectedProductId)!}
          isWished={wishlist.has(selectedProductId)}
          onToggleWish={handleToggleWish}
          onAddToCart={handleAddToCart}
          onClose={() => setSelectedProductId(null)}
        />
      )}

      {/* Sliding gamified Shopping Cart Panel */}
      <CartDrawer
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
        cart={cart}
        products={products}
        wishlist={wishlist}
        onQtyChange={handleQtyChange}
        onRemove={handleRemoveFromCart}
        onMoveToCart={handleMoveToCart}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onCheckout={handleCheckoutSubmit}
      />

      {/* Checkout Success Confirmation Modal */}
      {checkoutData !== null && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-120 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <span className="text-5xl filter drop-shadow">🎉</span>
            <h3 className="font-display font-black text-xl text-brand-charcoal mt-3.5 leading-snug">
              Order Confirmed!
            </h3>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Receipt ticket <b>{checkoutData.orderId}</b> successfully processed for{" "}
              <b>₹{checkoutData.amt.toLocaleString("en-IN")}</b>. Shipping is on its way!
            </p>

            {checkoutData.savings > 0 && (
              <div className="mt-4 p-3 bg-brand-green/10 border border-brand-green/20 rounded-xl font-bold text-[11px] text-[#0D6B44]">
                You saved ₹{checkoutData.savings.toLocaleString("en-IN")}{" "}
                {checkoutData.coupon ? `using promo ${checkoutData.coupon}` : ""} on this transaction! 🎊
              </div>
            )}

            <p className="text-[10px] text-gray-400 mt-4">
              +{checkoutData.points} points rewards accrued. Overall loyalty balance: <b>{loyaltyPoints}</b> pts.
            </p>

            <button
              onClick={() => {
                setCheckoutData(null);
                playSound.click();
              }}
              className="w-full mt-5 py-3.5 bg-brand-charcoal hover:bg-brand-purple text-white text-xs font-bold rounded-xl shadow-md shadow-brand-purple/10 cursor-pointer transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* Interactive AI Chatbot and Support Widget */}
      <SupportWidget
        products={products}
        orders={orders}
        onProductSelect={handleProductJump}
        isOpen={showSupport}
        onToggle={() => setShowSupport((prev) => !prev)}
      />

      {/* Interactive Balloon popping celebration overlay */}
      <BalloonsCelebration triggerCount={balloonTriggerCount} />

      {/* Intelligent Offers Hub pop-ups & active promotions */}
      <OffersHub
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onTriggerBalloons={() => setBalloonTriggerCount((prev) => prev + 1)}
        subtotal={activeCartSubtotal}
      />

      {/* Sleek Top-Center Add-To-Cart Dynamic Toast Banner */}
      <AnimatePresence>
        {showAddNotification && lastAddedProduct && (
          <motion.div
            initial={{ opacity: 0, y: -40, x: "-50%", scale: 0.95 }}
            animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }}
            exit={{ opacity: 0, y: -20, x: "-50%", scale: 0.95 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[250] w-[90%] max-w-sm bg-[#0A1224]/95 border border-brand-cyan/40 backdrop-blur-md rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(47,212,255,0.3)] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center shrink-0 text-brand-cyan">
                <CheckCircle className="w-5.5 h-5.5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono font-bold tracking-widest text-brand-cyan uppercase block">
                  Product Added!
                </span>
                <p className="text-xs font-semibold text-white truncate max-w-[170px] leading-tight mt-0.5">
                  {lastAddedProduct.name}
                </p>
                <p className="text-[10px] text-brand-slate font-medium">
                  Subtotal: ₹{activeCartSubtotal.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setShowCartDrawer(true);
                  setShowAddNotification(false);
                  playSound.click();
                }}
                className="bg-brand-cyan hover:bg-brand-cyan/90 text-brand-charcoal text-[11px] font-black px-3 py-2 rounded-xl cursor-pointer transition-colors whitespace-nowrap"
              >
                Open Cart
              </button>
              <button
                onClick={() => {
                  setShowAddNotification(false);
                  playSound.click();
                }}
                className="p-1 text-brand-slate hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

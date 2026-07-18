import React, { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Users,
  TrendingUp,
  Sparkles,
  Plus,
  Trash2,
  RefreshCw,
  Eye,
  AlertTriangle,
  ArrowUpRight,
  TrendingDown
} from "lucide-react";
import { Product, Order } from "../types";
import { ProductIcon } from "./ProductIcon";
import { playSound } from "./AudioEngine";
import { CAT_METADATA } from "./Constants";

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onProductsChange: (newProducts: Product[]) => void;
  onOrderUpdate: (idx: number, status: Order["status"]) => void;
  onProductJump: (id: number) => void;
}

type AdminView = "dashboard" | "inventory" | "orders" | "customers" | "revenue" | "ai";

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  onProductsChange,
  onOrderUpdate,
  onProductJump,
}) => {
  const [activeView, setActiveView] = useState<AdminView>("dashboard");
  const [showAddForm, setShowAddForm] = useState(false);

  // New product inputs
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState("Laptops");
  const [newPrice, setNewPrice] = useState("");
  const [newMrp, setNewMrp] = useState("");
  const [newStock, setNewStock] = useState("");

  const [lowStockFilter, setLowStockFilter] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Quick stats computed live
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.amt, 0);

  const totalStockUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockProductsCount = products.filter((p) => p.stock > 0 && p.stock <= 4).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const categories = Object.keys(CAT_METADATA);

  // Draw revenue canvas bar chart manually for peak performance and visual quality
  useEffect(() => {
    if (activeView !== "revenue" || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.parentElement?.clientWidth || 400;
    canvas.width = w;
    canvas.height = 180;

    ctx.clearRect(0, 0, w, 180);

    // Seed revenue data for 7 days
    const baseRevenueByDay = [184000, 245000, 312000, 198000, 410000, 356000, totalRevenue];
    const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"];

    const maxVal = Math.max(...baseRevenueByDay, 50000);
    const barW = (w / baseRevenueByDay.length) * 0.55;
    const gap = w / baseRevenueByDay.length;

    baseRevenueByDay.forEach((val, i) => {
      const h = (val / maxVal) * 120;
      const x = i * gap + gap * 0.22;
      const y = 145 - h;

      // Draw rounded rectangle bars
      ctx.fillStyle = i === 6 ? "#7D5FFF" : "#232B3F";
      ctx.beginPath();
      if (typeof (ctx as any).roundRect === "function") {
        (ctx as any).roundRect(x, y, barW, h, 6);
      } else {
        ctx.rect(x, y, barW, h);
      }
      ctx.fill();

      // Draw text values
      ctx.fillStyle = i === 6 ? "#FFFFFF" : "#8A93AB";
      ctx.font = "bold 9px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.fillText(dayLabels[i], x + barW / 2, 164);

      if (val > 0) {
        ctx.fillStyle = "#A3AED0";
        ctx.fillText(`₹${Math.round(val / 1000)}k`, x + barW / 2, y - 8);
      }
    });
  }, [activeView, totalRevenue]);

  // Handle adding new products to the shop database
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseInt(newPrice);
    const mrpNum = parseInt(newMrp) || priceNum;
    const stockNum = parseInt(newStock) || 0;

    if (!newName.trim() || isNaN(priceNum) || priceNum <= 0) {
      playSound.remove();
      alert("Please provide a valid name and cost price!");
      return;
    }

    const newId = Math.max(0, ...products.map((p) => p.id)) + 1;
    const newProd: Product = {
      id: newId,
      name: newName.trim(),
      category: newCat,
      price: priceNum,
      mrp: Math.max(mrpNum, priceNum),
      stock: stockNum,
      rating: 4.2,
      reviews: 0,
      sold: 0,
      badge: "new",
    };

    onProductsChange([...products, newProd]);
    setNewName("");
    setNewPrice("");
    setNewMrp("");
    setNewStock("");
    setShowAddForm(false);
    playSound.success();
  };

  // Inline inputs editor triggers live synching
  const handleFieldChange = (id: number, field: keyof Product, val: any) => {
    const updated = products.map((p) => {
      if (p.id !== id) return p;
      return { ...p, [field]: val };
    });
    onProductsChange(updated);
  };

  const handleRestockTen = (id: number) => {
    const updated = products.map((p) => {
      if (p.id !== id) return p;
      return { ...p, stock: p.stock + 10 };
    });
    onProductsChange(updated);
    playSound.success();
  };

  const handleDeleteProduct = (id: number) => {
    const updated = products.filter((p) => p.id !== id);
    onProductsChange(updated);
    playSound.remove();
  };

  return (
    <div className="h-full bg-[#0A0E17] text-white flex flex-col md:flex-row font-sans">
      {/* Sidebar Layout */}
      <aside className="w-full md:w-44 shrink-0 bg-[#111726] border-b md:border-b-0 md:border-r border-[#232B3F] p-4 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible">
        <div className="hidden md:block text-[10px] font-bold text-gray-500 uppercase tracking-widest px-3.5 pb-5">
          RetailX Admin
        </div>

        {/* Tab buttons */}
        <button
          onClick={() => {
            setActiveView("dashboard");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "dashboard"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Dashboard</span>
        </button>

        <button
          onClick={() => {
            setActiveView("inventory");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "inventory"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <Boxes className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Inventory</span>
        </button>

        <button
          onClick={() => {
            setActiveView("orders");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "orders"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <ClipboardList className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Orders</span>
        </button>

        <button
          onClick={() => {
            setActiveView("customers");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "customers"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Customers</span>
        </button>

        <button
          onClick={() => {
            setActiveView("revenue");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "revenue"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">Revenue</span>
        </button>

        <button
          onClick={() => {
            setActiveView("ai");
            playSound.click();
          }}
          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold w-full transition-all cursor-pointer ${
            activeView === "ai"
              ? "bg-brand-purple/10 text-brand-purple border-l-2 border-brand-purple"
              : "text-[#8A93AB] hover:text-white hover:bg-[#171F32]"
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">AI Insights</span>
        </button>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 p-6 overflow-y-auto max-h-screen scrollbar-thin">
        {/* Title and active status headers */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display font-extrabold text-xl md:text-2xl tracking-tight text-white capitalize">
              {activeView === "ai" ? "AI Business Optimizer" : `${activeView} Control`}
            </h1>
            <p className="text-[11px] text-[#8A93AB] mt-0.5">
              Live updates sync instantly via React state tunnels to the left storefront.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono bg-[#1FAE6B]/10 border border-[#1FAE6B]/30 px-3.5 py-1.5 rounded-full text-[#4ADE94]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1FAE6B] animate-ping" />
            <span>Bi-directional websocket simulated stream</span>
          </div>
        </div>

        {/* VIEW 1: DASHBOARD */}
        {activeView === "dashboard" && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-[#111726] border border-[#232B3F] rounded-2xl relative overflow-hidden">
                <span className="text-[10px] font-bold text-[#8A93AB] uppercase tracking-wider">
                  Live Revenue
                </span>
                <p className="font-display font-black text-xl mt-1.5 text-white">
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </p>
                <div className="text-[9px] font-semibold text-[#4ADE94] mt-1">▲ Simulated Real-time</div>
              </div>

              <div className="p-4 bg-[#111726] border border-[#232B3F] rounded-2xl relative overflow-hidden">
                <span className="text-[10px] font-bold text-[#8A93AB] uppercase tracking-wider">
                  Total Orders
                </span>
                <p className="font-display font-black text-xl mt-1.5 text-white">
                  {orders.length}
                </p>
                <div className="text-[9px] font-semibold text-[#4ADE94] mt-1">▲ +1 just now</div>
              </div>

              <div className="p-4 bg-[#111726] border border-[#232B3F] rounded-2xl relative overflow-hidden">
                <span className="text-[10px] font-bold text-[#8A93AB] uppercase tracking-wider">
                  Critical Stock SKU
                </span>
                <p className="font-display font-black text-xl mt-1.5 text-brand-orange">
                  {lowStockProductsCount}
                </p>
                <div className="text-[9px] font-semibold text-brand-orange/80 mt-1 flex items-center gap-0.5">
                  <AlertTriangle className="w-3 h-3" /> Needs replenishment
                </div>
              </div>

              <div className="p-4 bg-[#111726] border border-[#232B3F] rounded-2xl relative overflow-hidden">
                <span className="text-[10px] font-bold text-[#8A93AB] uppercase tracking-wider">
                  Warehouse Stock
                </span>
                <p className="font-display font-black text-xl mt-1.5 text-white">
                  {totalStockUnits} pcs
                </p>
                <div className="text-[9px] font-semibold text-gray-500 mt-1">
                  {outOfStockCount} SKUs exhausted
                </div>
              </div>
            </div>

            {/* Catalog inline editors & adding new product */}
            <div className="bg-[#111726] border border-[#232B3F] rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#232B3F] flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-display font-bold text-xs.5 text-white">
                  Shop Catalog Manager
                </h3>
                <button
                  onClick={() => {
                    setShowAddForm(!showAddForm);
                    playSound.click();
                  }}
                  className="bg-brand-purple hover:bg-brand-purple/90 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New SKU</span>
                </button>
              </div>

              {/* Collapsible Add Product Form */}
              {showAddForm && (
                <form
                  onSubmit={handleAddProductSubmit}
                  className="p-4 bg-[#171F32] border-b border-[#232B3F] flex flex-wrap gap-2.5 items-end animate-in slide-in-from-top duration-200"
                >
                  <div className="flex-1 min-w-[140px]">
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Aviator Pro Book"
                      className="w-full bg-[#111726] border border-[#232B3F] text-xs text-white p-2 rounded-lg outline-none focus:border-brand-purple"
                    />
                  </div>
                  <div className="w-32">
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">Category</label>
                    <select
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      className="w-full bg-[#111726] border border-[#232B3F] text-xs text-white p-2 rounded-lg outline-none cursor-pointer focus:border-brand-purple"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="Cost"
                      className="w-full bg-[#111726] border border-[#232B3F] text-xs text-white p-2 rounded-lg outline-none focus:border-brand-purple"
                    />
                  </div>
                  <div className="w-24">
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">MRP (₹)</label>
                    <input
                      type="number"
                      value={newMrp}
                      onChange={(e) => setNewMrp(e.target.value)}
                      placeholder="Retail"
                      className="w-full bg-[#111726] border border-[#232B3F] text-xs text-white p-2 rounded-lg outline-none focus:border-brand-purple"
                    />
                  </div>
                  <div className="w-20">
                    <label className="text-[10px] font-bold text-gray-400 block mb-1">Stock</label>
                    <input
                      type="number"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      placeholder="Qty"
                      className="w-full bg-[#111726] border border-[#232B3F] text-xs text-white p-2 rounded-lg outline-none focus:border-brand-purple"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-brand-green text-brand-charcoal hover:opacity-90 font-bold text-xs py-2 px-4 rounded-lg cursor-pointer transition-opacity"
                  >
                    Save SKU
                  </button>
                </form>
              )}

              {/* Products Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#171F32] border-b border-[#232B3F] text-[#8A93AB] uppercase text-[9px] font-bold tracking-wider">
                    <tr>
                      <th className="py-3 px-4">SKU Product</th>
                      <th className="py-3 px-2">Price (₹)</th>
                      <th className="py-3 px-2">MRP (₹)</th>
                      <th className="py-3 px-2 text-center">Stock</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232B3F] text-[#A3AED0]">
                    {products.map((p) => {
                      const stockInfo =
                        p.stock === 0
                          ? { label: "Out", cls: "text-brand-red bg-brand-red/10 border-brand-red/20" }
                          : p.stock <= 4
                          ? { label: "Low", cls: "text-brand-orange bg-brand-orange/10 border-brand-orange/20" }
                          : { label: "OK", cls: "text-brand-green bg-brand-green/10 border-brand-green/20" };

                      return (
                        <tr key={p.id} className="hover:bg-[#171F32]/50 group">
                          {/* Jump trigger */}
                          <td className="py-2.5 px-4">
                            <button
                              type="button"
                              onClick={() => onProductJump(p.id)}
                              className="flex items-center gap-2 text-left group/jump cursor-pointer"
                              title="Click to jump & spotlight on storefront"
                            >
                              <div className="w-7 h-7 bg-[#171F32] rounded-lg flex items-center justify-center shrink-0">
                                <ProductIcon product={p} size={20} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate max-w-[140px] group-hover/jump:text-brand-cyan group-hover/jump:underline flex items-center gap-1">
                                  <span>{p.name}</span>
                                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover/jump:opacity-100 transition-opacity" />
                                </div>
                                <div className="text-[9px] text-[#8A93AB]">{p.category}</div>
                              </div>
                            </button>
                          </td>

                          <td className="py-2.5 px-2">
                            <input
                              type="number"
                              value={p.price}
                              onChange={(e) => handleFieldChange(p.id, "price", parseInt(e.target.value) || 0)}
                              className="w-20 bg-[#171F32] border border-[#232B3F] focus:border-brand-purple text-white text-xs font-mono py-1 px-1.5 rounded-md outline-none"
                            />
                          </td>

                          <td className="py-2.5 px-2">
                            <input
                              type="number"
                              value={p.mrp}
                              onChange={(e) => handleFieldChange(p.id, "mrp", parseInt(e.target.value) || 0)}
                              className="w-20 bg-[#171F32] border border-[#232B3F] focus:border-brand-purple text-white text-xs font-mono py-1 px-1.5 rounded-md outline-none"
                            />
                          </td>

                          <td className="py-2.5 px-2 text-center">
                            <input
                              type="number"
                              value={p.stock}
                              onChange={(e) => handleFieldChange(p.id, "stock", parseInt(e.target.value) || 0)}
                              className="w-14 bg-[#171F32] border border-[#232B3F] focus:border-brand-purple text-white text-xs font-mono py-1 px-1.5 rounded-md outline-none text-center"
                            />
                          </td>

                          <td className="py-2.5 px-2">
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border rounded-full ${stockInfo.cls}`}>
                              {stockInfo.label}
                            </span>
                          </td>

                          <td className="py-2.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleRestockTen(p.id)}
                                className="w-7 h-7 bg-[#171F32] hover:bg-[#232B3F] text-[#8A93AB] hover:text-white rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                                title="Add 10 units"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="w-7 h-7 bg-[#171F32] hover:bg-brand-red/10 text-[#8A93AB] hover:text-brand-red rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                                title="Delete SKU"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: INVENTORY */}
        {activeView === "inventory" && (
          <div className="bg-[#111726] border border-[#232B3F] rounded-2xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-4 border-b border-[#232B3F] flex items-center justify-between flex-wrap gap-3">
              <h3 className="font-display font-bold text-xs.5 text-white">
                Warehouse Stock Ledger
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setLowStockFilter(!lowStockFilter);
                    playSound.click();
                  }}
                  className={`font-bold text-xs py-1.5 px-3 rounded-lg border transition-all cursor-pointer ${
                    lowStockFilter
                      ? "bg-brand-orange/20 text-brand-orange border-brand-orange/40"
                      : "bg-[#171F32] text-[#8A93AB] border-[#232B3F] hover:text-white"
                  }`}
                >
                  {lowStockFilter ? "Showing Low Stock Only" : "Filter Low Stock"}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#171F32] border-b border-[#232B3F] text-[#8A93AB] uppercase text-[9px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Item SKU</th>
                    <th className="py-3 px-2">Wholesale</th>
                    <th className="py-3 px-2">Retail</th>
                    <th className="py-3 px-2 text-center">Remaining Stock</th>
                    <th className="py-3 px-2">Units Sold</th>
                    <th className="py-3 px-4 text-right">Instant Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232B3F] text-[#A3AED0]">
                  {products
                    .filter((p) => !lowStockFilter || (p.stock > 0 && p.stock <= 4))
                    .map((p) => (
                      <tr key={p.id} className="hover:bg-[#171F32]/50">
                        <td className="py-2.5 px-4 font-bold text-white flex items-center gap-2">
                          <span className="text-gray-500 font-mono text-[10px]">#{p.id}</span>
                          <span>{p.name}</span>
                        </td>
                        <td className="py-2.5 px-2 font-mono">₹{p.price.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 px-2 font-mono">₹{p.mrp.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-white">
                          <span className={p.stock <= 3 ? "text-brand-orange" : ""}>{p.stock}</span>
                        </td>
                        <td className="py-2.5 px-2 font-mono">{p.sold} sold</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            onClick={() => handleRestockTen(p.id)}
                            className="bg-brand-purple/15 text-brand-purple border border-brand-purple/30 hover:bg-brand-purple hover:text-white text-[10px] font-bold py-1 px-3 rounded-lg cursor-pointer transition-all"
                          >
                            +10 units
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: ORDERS */}
        {activeView === "orders" && (
          <div className="bg-[#111726] border border-[#232B3F] rounded-2xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-4 border-b border-[#232B3F]">
              <h3 className="font-display font-bold text-xs.5 text-white">
                Live Fulfillment Flow
              </h3>
            </div>

            <div className="divide-y divide-[#232B3F]">
              {orders.map((o, idx) => (
                <div key={o.id} className="p-4 flex items-center justify-between flex-wrap gap-4 hover:bg-[#171F32]/30 transition-colors">
                  <div>
                    <div className="font-mono text-xs font-bold text-brand-purple">{o.id}</div>
                    <div className="text-white font-bold text-xs mt-1">{o.name}</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{o.timestamp}</div>
                  </div>

                  <div className="text-right flex items-center gap-6">
                    <div className="font-mono text-xs.5 font-bold text-white">
                      ₹{o.amt.toLocaleString("en-IN")}
                    </div>

                    <select
                      value={o.status}
                      onChange={(e) => onOrderUpdate(idx, e.target.value as any)}
                      className={`text-[10px] font-bold border rounded-full px-3 py-1 bg-[#171F32] cursor-pointer outline-none ${
                        o.status === "Delivered"
                          ? "text-brand-green border-brand-green/30"
                          : o.status === "Cancelled"
                          ? "text-brand-red border-brand-red/30"
                          : "text-brand-yellow border-brand-yellow/30"
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Packed">Packed</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: CUSTOMERS */}
        {activeView === "customers" && (
          <div className="bg-[#111726] border border-[#232B3F] rounded-2xl overflow-hidden animate-in fade-in duration-200">
            <div className="p-4 border-b border-[#232B3F]">
              <h3 className="font-display font-bold text-xs.5 text-white">
                Customer Registry Directory
              </h3>
            </div>

            <table className="w-full text-xs text-left">
              <thead className="bg-[#171F32] border-b border-[#232B3F] text-[#8A93AB] uppercase text-[9px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-2">Total Orders</th>
                  <th className="py-3 px-2">Total Value Spent</th>
                  <th className="py-3 px-4 text-right">Segment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232B3F] text-[#A3AED0]">
                {/* Aggregate customer expenditures from order history */}
                {(Array.from(new Set(orders.map((o) => o.name))) as string[]).map((custName) => {
                  const custOrders = orders.filter((o) => o.name === custName);
                  const totalSpent = custOrders.reduce((sum, o) => sum + o.amt, 0);
                  const initials = custName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase();

                  const segment = totalSpent > 80000 ? "Platinum" : totalSpent > 40000 ? "Gold" : "Bronze";

                  return (
                    <tr key={custName} className="hover:bg-[#171F32]/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-white flex items-center justify-center font-bold text-xs">
                            {initials}
                          </div>
                          <span className="font-bold text-white">{custName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 font-mono">{custOrders.length} orders</td>
                      <td className="py-3 px-2 font-mono text-white">₹{totalSpent.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 text-right">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          segment === "Platinum"
                            ? "bg-brand-yellow/10 text-brand-yellow"
                            : segment === "Gold"
                            ? "bg-brand-cyan/10 text-brand-cyan"
                            : "bg-gray-700 text-gray-300"
                        }`}>
                          {segment} Client
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 5: REVENUE */}
        {activeView === "revenue" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Charts layout */}
            <div className="bg-[#111726] border border-[#232B3F] rounded-2xl p-5">
              <h3 className="font-display font-bold text-xs.5 text-white mb-4">
                7-Day Sales Performance Trends
              </h3>
              <div className="w-full flex items-center justify-center bg-[#0D1B30]/30 border border-[#232B3F] p-3 rounded-xl">
                <canvas ref={canvasRef} className="max-w-full" />
              </div>
            </div>

            {/* Categorical sales breakdown */}
            <div className="bg-[#111726] border border-[#232B3F] rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#232B3F]">
                <h3 className="font-display font-bold text-xs.5 text-white">
                  Sales Contribution by Category
                </h3>
              </div>

              <div className="p-4 flex flex-col gap-4">
                {categories.map((cat) => {
                  const itemsInCat = products.filter((p) => p.category === cat);
                  const totalCategoryWorth = itemsInCat.reduce((sum, p) => sum + p.price * p.sold, 0);

                  const maxCatWorth = Math.max(
                    1,
                    ...categories.map((c) =>
                      products.filter((p) => p.category === c).reduce((sum, p) => sum + p.price * p.sold, 0)
                    )
                  );

                  const contributionPct = Math.round((totalCategoryWorth / maxCatWorth) * 100);

                  return (
                    <div key={cat} className="flex flex-col gap-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{cat}</span>
                        <span className="font-mono text-[#8A93AB]">
                          ₹{totalCategoryWorth.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[#171F32] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-purple rounded-full transition-all duration-500"
                          style={{ width: `${contributionPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 6: AI OPTIMIZER */}
        {activeView === "ai" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Product pairs suggestions */}
            <div className="bg-[#111726] border border-[#232B3F] rounded-2xl p-5">
              <h3 className="font-display font-bold text-xs.5 text-white mb-3">
                Smart Cross-Selling Companion Recommendation List
              </h3>
              <p className="text-[11px] text-[#8A93AB] mb-4">
                Frequently Bought Together associations automatically derived from customer category crossovers:
              </p>

              <div className="flex flex-col gap-3">
                <div className="p-3 bg-[#171F32] border border-[#232B3F] rounded-xl flex items-center justify-between text-xs font-semibold">
                  <span>💻 Laptops <span className="text-[#8A93AB]">+</span> 🎧 Headphones</span>
                  <span className="text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded font-mono">92% Match</span>
                </div>
                <div className="p-3 bg-[#171F32] border border-[#232B3F] rounded-xl flex items-center justify-between text-xs font-semibold">
                  <span>📱 Smartphones <span className="text-[#8A93AB]">+</span> ⌚ Smartwatches</span>
                  <span className="text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded font-mono">84% Match</span>
                </div>
                <div className="p-3 bg-[#171F32] border border-[#232B3F] rounded-xl flex items-center justify-between text-xs font-semibold">
                  <span>🖥️ Gaming PCs <span className="text-[#8A93AB]">+</span> 🖵 Monitors</span>
                  <span className="text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded font-mono">79% Match</span>
                </div>
              </div>
            </div>

            {/* Demand forecasting */}
            <div className="bg-[#111726] border border-[#232B3F] rounded-2xl p-5">
              <h3 className="font-display font-bold text-xs.5 text-white mb-3">
                Wholesale Inventory Velocity Forecast
              </h3>
              <p className="text-[11px] text-[#8A93AB] mb-4">
                Rule-based 30-day velocity projections to optimize warehouse stock levels:
              </p>

              <div className="flex flex-col gap-3">
                {products
                  .filter((p) => p.sold > 100)
                  .slice(0, 4)
                  .map((p) => {
                    const velocity = Math.round(p.sold * 0.15);
                    return (
                      <div key={p.id} className="p-3 bg-[#171F32] border border-[#232B3F] rounded-xl flex items-center justify-between text-xs font-semibold">
                        <span>{p.name}</span>
                        <span className="text-brand-cyan font-mono bg-brand-cyan/10 px-2 py-0.5 rounded">
                          ~{velocity} units / month
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

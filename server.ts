import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Support Chat API endpoint using Gemini
  app.post("/api/support/chat", async (req, res) => {
    try {
      const { message, history, products, orders } = req.body;

      const systemInstruction = `You are "RetailX Support AI", an intelligent, helpful, and charming customer support representative for RetailX AI — a premium high-tech electronics retail platform.

STUFF YOU KNOW ABOUT:
1. Catalog Products: ${JSON.stringify(products || [])}
2. Customer Orders: ${JSON.stringify(orders || [])}
3. Promos/Coupons:
   - "WELCOME10": Extra 10% off on first order.
   - Bulk Wholesale Deals: 10+ units = 10% off, 20+ units = 15% off, 50+ units = 20% off.
4. Store Info:
   - Secure payments: 256-bit SSL encrypted.
   - Returns: 15-day refund query standard.
   - GST Invoicing: 18% savings when business details are shared.
   - Shipping: Free delivery for orders >= ₹2,000, else ₹149 flat.

GUIDELINES FOR YOUR BEHAVIOR:
- Be warm, professional, clear, and efficient.
- Keep responses relatively brief and highly readable (use Markdown formatting with bolding, lists, and spacing).
- If the user asks about an order (e.g. tracking or status), search the active orders list provided and reply with its status (e.g., Delivered, Dispatched, Packed, Pending) and details. If you can't find it, ask them to verify their Order ID (which usually starts with "RX-").
- If the user asks for recommendations, suggest items from the product catalog that match their interest, mentioning their specific price and key features.
- If the user is looking for deals, highlight the active coupons or bulk wholesale discount tiers.
- Emphasize RetailX's 24/7 service, secure payment protocols, and official brand warranties when appropriate.
- Keep the tone polite, engaging, and premium.
`;

      const contents = [];
      if (history && Array.isArray(history)) {
        contents.push(...history);
      }
      contents.push({ role: "user", parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini support chat error:", error);
      res.status(500).json({ error: error.message || "An error occurred while generating a response." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

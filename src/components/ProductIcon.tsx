import React from "react";
import { Product } from "../types";

interface ProductIconProps {
  product: Product;
  size?: number;
}

export const ProductIcon: React.FC<ProductIconProps> = ({ product, size = 60 }) => {
  const category = product.category;
  const dark = "rgba(10, 14, 23, 0.45)";
  const lit = "#ffffff";

  // Category based inner graphics
  let innerGraphics = null;

  switch (category) {
    case "Laptops":
      innerGraphics = (
        <>
          <rect x="20" y="12" width="80" height="52" rx="6" fill={lit} />
          <rect x="25" y="17" width="70" height="42" rx="3" fill={dark} />
          <path d="M8 68 L112 68 L100 80 L20 80 Z" fill={lit} />
          <line x1="50" y1="74" x2="70" y2="74" stroke={dark} strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case "Gaming PCs":
      innerGraphics = (
        <>
          <rect x="35" y="6" width="50" height="88" rx="8" fill={lit} />
          <rect x="41" y="14" width="38" height="34" rx="4" fill={dark} />
          <circle cx="60" cy="31" r="10" fill="none" stroke="#2FD4FF" strokeWidth="2" />
          <circle cx="60" cy="31" r="5" fill="#7D5FFF" />
          <rect x="43" y="56" width="34" height="6" rx="3" fill={dark} />
          <rect x="43" y="68" width="34" height="6" rx="3" fill={dark} />
          <circle cx="50" cy="84" r="2.5" fill="#00C853" />
          <circle cx="70" cy="84" r="2.5" fill="#FF7A00" />
        </>
      );
      break;
    case "Smartphones":
      innerGraphics = (
        <>
          <rect x="36" y="5" width="48" height="90" rx="10" fill={lit} />
          <rect x="41" y="12" width="38" height="70" rx="5" fill={dark} />
          <circle cx="60" cy="86" r="3" fill={dark} />
          <rect x="52" y="8" width="16" height="3" rx="1.5" fill={dark} />
        </>
      );
      break;
    case "Tablets":
      innerGraphics = (
        <>
          <rect x="24" y="8" width="72" height="84" rx="8" fill={lit} />
          <rect x="29" y="14" width="62" height="66" rx="3" fill={dark} />
          <circle cx="60" cy="84" r="3" fill={dark} />
        </>
      );
      break;
    case "Smartwatches":
      innerGraphics = (
        <>
          <rect x="50" y="2" width="20" height="20" rx="4" fill={lit} opacity="0.8" />
          <rect x="50" y="78" width="20" height="20" rx="4" fill={lit} opacity="0.8" />
          <circle cx="60" cy="50" r="26" fill={lit} />
          <circle cx="60" cy="50" r="20" fill={dark} />
          <path d="M60 38 L60 50 L68 50" stroke="#FF7A00" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
      break;
    case "Audio":
      if (product.name.toLowerCase().includes("speaker")) {
        innerGraphics = (
          <>
            <rect x="36" y="6" width="48" height="88" rx="12" fill={lit} />
            <circle cx="60" cy="28" r="14" fill={dark} />
            <circle cx="60" cy="28" r="6" fill="#246BFD" />
            <circle cx="60" cy="66" r="20" fill={dark} />
            <circle cx="60" cy="66" r="10" fill="#7D5FFF" />
          </>
        );
      } else {
        innerGraphics = (
          <>
            <path d="M18 54 A42 42 0 0 1 102 54" fill="none" stroke={lit} strokeWidth="10" strokeLinecap="round" />
            <rect x="10" y="46" width="20" height="32" rx="10" fill={lit} />
            <rect x="90" y="46" width="20" height="32" rx="10" fill={lit} />
            <rect x="15" y="52" width="10" height="20" rx="5" fill={dark} />
            <rect x="95" y="52" width="10" height="20" rx="5" fill={dark} />
          </>
        );
      }
      break;
    case "Monitors":
      innerGraphics = (
        <>
          <rect x="6" y="10" width="108" height="64" rx="8" fill={lit} />
          <rect x="11" y="15" width="98" height="48" rx="2" fill={dark} />
          <rect x="50" y="74" width="20" height="12" fill={lit} />
          <rect x="34" y="86" width="52" height="6" rx="3" fill={lit} />
        </>
      );
      break;
    default: // Software/other
      innerGraphics = (
        <>
          <rect x="15" y="10" width="90" height="80" rx="12" fill={lit} />
          <circle cx="60" cy="50" r="28" fill={dark} />
          <circle cx="60" cy="50" r="10" fill={lit} />
          <path d="M60 22 L60 30" stroke="#FF5C7C" strokeWidth="4" />
          <path d="M60 70 L60 78" stroke="#246BFD" strokeWidth="4" />
        </>
      );
  }

  return (
    <svg
      viewBox="0 0 120 100"
      width={size}
      height={size * 0.83}
      className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:scale-105"
      referrerPolicy="no-referrer"
    >
      {innerGraphics}
    </svg>
  );
};

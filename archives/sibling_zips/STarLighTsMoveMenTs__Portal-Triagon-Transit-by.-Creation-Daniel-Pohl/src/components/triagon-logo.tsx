import bannerAsset from "@/assets/triagon-banner.png.asset.json";
import heroBannerAsset from "@/assets/triagon-hero-banner.png.asset.json";
import { useState, useEffect } from "react";

export function BlinkingStarLogo({ className = "" }: { className?: string }) {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setOpacity((prev) => (prev === 1 ? 0.3 : 1));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={"w-16 h-16 " + className}
      style={{ opacity }}
    >
      <path
        d="M32 2L38.5 23.5L62 27L41 44L47 62L32 52L17 62L23 44L2 27L25.5 23.5L32 2Z"
        fill="url(#starGradient)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="starGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="50%" stopColor="#FFA500" />
          <stop offset="100%" stopColor="#FF6B00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function TriagonBanner({ className = "" }: { className?: string }) {
  return (
    <img
      src={heroBannerAsset.url}
      alt="Triagon Transit — Peace for the World"
      className={"w-full max-w-4xl rounded-xl border border-border shadow-[0_0_60px_-15px_oklch(0.78_0.18_220/0.6)] " + className}
    />
  );
}


export function TriagonMark({ className = "" }: { className?: string }) {
  return (
    <img
      src={bannerAsset.url}
      alt="Triagon Transit"
      className={"h-14 w-auto rounded-md " + className}
      style={{ objectFit: "cover", objectPosition: "left center" }}
    />
  );
}

export function EUUnionCertifiedBadge({ className = "" }: { className?: string }) {
  return (
    <div className={"flex items-center gap-2 " + className}>
      <BlinkingStarLogo />
      <span className="font-semibold text-lg">EU-UNION Certified</span>
    </div>
  );
}

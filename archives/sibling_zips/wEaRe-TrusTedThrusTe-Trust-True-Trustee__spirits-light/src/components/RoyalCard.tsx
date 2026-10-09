import type { ReactNode } from "react";
import { motion } from "framer-motion";

type Props = {
  children: ReactNode;
  className?: string;
  eyebrow?: string;
  title?: string;
};

export function RoyalCard({ children, className = "", eyebrow, title }: Props) {
  return (
    <motion.article
      className={`royal-card ornate-frame relative overflow-hidden rounded-md p-8 md:p-10 ${className}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={{ rotateX: 1.5, rotateY: -1.5 }}
      style={{ transformStyle: "preserve-3d", perspective: 1200 }}
    >
      {/* Soft inner glow on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(600px circle at var(--mx,50%) var(--my,50%), oklch(0.82 0.13 85 / 0.08), transparent 60%)",
        }}
      />
      {eyebrow && (
        <div className="font-ceremonial mb-3 text-xs text-gold">{eyebrow}</div>
      )}
      {title && (
        <h3 className="mb-4 font-display text-2xl font-semibold leading-tight md:text-3xl">
          {title}
        </h3>
      )}
      <div className="font-display text-lg leading-relaxed text-foreground/90">
        {children}
      </div>
    </motion.article>
  );
}

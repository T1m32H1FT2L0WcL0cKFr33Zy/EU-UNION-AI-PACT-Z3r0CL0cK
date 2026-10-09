/**
 * Site Configuration - EDIT THIS FILE to customize your site
 * All metadata, OG images, and branding read from here automatically.
 */

export const siteConfig = {
  // Basic Info
  name: "NextGen SaaS",
  tagline: "Build faster, scale smarter",
  description:
    "The all-in-one platform for modern businesses. Automate workflows, analyze data, and grow your revenue with our powerful SaaS solution. Start your 14-day free trial today.",

  // Site URL (replaced automatically on deploy)
  url: process.env.NEXT_PUBLIC_URL || "https://your-app.kleap.io",

  // Layout: navbar is hidden by default. Set to true for marketing/landing sites.
  showNavbar: true,

  // Navigation links (only used when showNavbar is true)
  navLinks: [
    { title: "Features", link: "/#features" },
    { title: "Pricing", link: "/pricing" },
    { title: "Blog", link: "/blog" },
    { title: "Contact", link: "/contact" },
  ],

  // SEO Keywords
  keywords: ["saas", "automation", "business", "productivity", "analytics", "workflow", "dashboard"],

  // Author/Company
  author: "NextGen Team",
  company: "NextGen SaaS",

  // Social
  twitter: "@nextgensaas",

  // OG Image: set to a generated image URL for rich link previews
  ogImage: "https://lrggyvioreorxttbasgi.supabase.co/storage/v1/object/public/app-assets/17976/images/1776719889807-hero-og-image",

  // Theme colors for OG image (fallback when ogImage is empty)
  ogBackground: "#020022",
  ogAccent1: "#6366f1",
  ogAccent2: "#8b5cf6",
};

export type SiteConfig = typeof siteConfig;

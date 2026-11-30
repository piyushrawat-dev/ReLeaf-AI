/**
 * Root layout: fonts, metadata, global header and footer.
 * design.md §2.3 (typography), §5 (global header / footer), §6 (footer
 * disclaimer always visible), §7 (Motion: page cross-fade in
 * app/template.tsx, no scripted scrolling, content visible without JS).
 *
 * The footer renders here, on every route, outside the page template and
 * every motion wrapper, as static server markup so its disclaimers are
 * visible on first paint and without JavaScript.
 *
 * Motion entrances are server-rendered in their start state (inline
 * opacity:0). The <noscript> style shows that start state as final when
 * JavaScript is off, so no content stays hidden. Scale-only entrances add
 * data-noscript-reveal and pathLength strokes add data-noscript-draw.
 */

import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import { ScenarioStepper } from "@/components/ScenarioStepper";
import { Footer } from "@/components/Footer";
import "./globals.css";

// ─── Fonts per design.md §2.3 ───
// Headings: Fraunces, a modern serif for scientific-report feel
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

// Body/UI: Inter, a clean sans-serif
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Data/numbers: IBM Plex Mono, tabular figures for calculated data
const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// ─── SEO Metadata ───
export const metadata: Metadata = {
  title: "ReLeaf AI: tree removal impact and restoration planning",
  description:
    "AI-assisted environmental decision-support tool that estimates the ecological impact of tree removal and generates restoration-oriented planting plans.",
  keywords: [
    "tree removal impact",
    "carbon sequestration",
    "restoration planning",
    "environmental impact",
    "SDG 15",
    "SDG 13",
    "sustainability",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-charcoal font-body">
        {/* Without JS, motion entrances never run; show their SSR start state
            as final. Other entrances opt in with data-noscript-reveal, and
            SVG strokes drawn with pathLength opt in with data-noscript-draw. */}
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              '<style>[style*="opacity:0"],[data-noscript-reveal]{opacity:1!important;transform:none!important}[data-noscript-draw]{stroke-dasharray:none!important;stroke-dashoffset:0!important}</style>',
          }}
        />
        <ScenarioStepper />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}

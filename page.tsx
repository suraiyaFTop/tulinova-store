import Link from "next/link";
import ArtGuideColorLab from "@/components/ArtGuideColorLab";
import PaletteExtractor from "@/components/PaletteExtractor";
import PaintCalculator from "@/components/PaintCalculator";

export const metadata = {
  title: "Art Guide | TuliNova",
  description:
    "Interactive Color Mixing Lab and beginner-friendly guides for color theory, brushes, canvases, acrylics vs watercolor, and Arabic calligraphy.",
};

const MINI_GUIDES = [
  {
    id: "color-wheel",
    badge: "Color Theory",
    dotClass: "bg-rose-400",
    title: "Basic Color Mixing & Color Wheel Tips",
    summary:
      "Start with Red, Yellow, and Blue—plus Titanium White and Mars Black—to unlock dozens of custom studio shades while keeping your palette cohesive.",
    tips: [
      "Mix complementary pairs (opposite on the wheel) to mute bright hues into natural shadows and earth browns.",
      "Always add dark pigment into light pigment a little at a time—small drops go a long way.",
      "Build tints with Titanium White for soft pastels, and deepen tones with a touch of complementary color instead of only black.",
    ],
    ctaLabel: "Shop Acrylic Paints",
    ctaHref: "/shop?category=Acrylic%20Paints",
  },
  {
    id: "brushes-canvas",
    badge: "Tools & Surfaces",
    dotClass: "bg-sky-400",
    title: "Choosing the Right Brush & Canvas Size",
    summary:
      "Matching your brush shape and canvas dimensions to the subject makes blending, crisp edges, and framing effortless.",
    tips: [
      "Flat & filbert brushes cover broad backgrounds cleanly; round liners handle details, signatures, and botanical stems.",
      '12×16" canvases suit minimalist studies and desk walls, while 16×20" and 18×24" anchor living spaces beautifully.',
      "Look for triple-primed 100% cotton canvas for smooth acrylic coverage and durable pine stretcher bars.",
    ],
    ctaLabel: "Shop Brushes & Canvases",
    ctaHref: "/shop?category=Brushes",
  },
  {
    id: "acrylic-vs-watercolor",
    badge: "Mediums",
    dotClass: "bg-amber-400",
    title: "Acrylic vs Watercolor Basics",
    summary:
      "Both water-based mediums are beginner-friendly and low-odor, yet they behave very differently on paper and canvas.",
    tips: [
      "Acrylics dry fast, layer opaquely, and let you paint right over mistakes on canvas, wood, or heavyweight paper.",
      "Watercolors stay translucent and luminous—light comes from the white paper beneath, ideal for dreamy washes and skies.",
      "Use 300gsm cold-press sketchbook paper for watercolor so pages stay flat without buckling under wet layers.",
    ],
    ctaLabel: "Shop Sketchbooks",
    ctaHref: "/shop?category=Canvas%20%26%20Sketchbooks",
  },
  {
    id: "arabic-calligraphy",
    badge: "Calligraphy",
    dotClass: "bg-emerald-400",
    title: "Starter Checklist for Arabic Calligraphy",
    summary:
      "A calm, focused setup helps you practice crisp strokes, balanced proportions, and graceful metallic accents.",
    tips: [
      "Smooth heavyweight paper or stretched cotton canvas with a light gesso coat prevents ink/paint feathering.",
      "Keep a fine flat brush, angled liner, and metallic gold acrylic ready for expressive sweeping flourishes.",
      "Lightly map your composition arch and baseline in soft graphite before laying down final strokes or gold leaf.",
    ],
    ctaLabel: "Explore Paintings & Calligraphy",
    ctaHref: "/shop?category=Paintings",
  },
];

export default function ArtGuidePage() {
  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-12">
      {/* Page Header */}
      <header className="rounded-3xl bg-gradient-to-br from-[#fdf8f4] via-[#fcf2f6] to-[#f3f0fa] dark:from-[#1f171b] dark:via-[#1a151c] dark:to-[#141720] border border-[#f472b6]/25 dark:border-[#ec4899]/25 p-6 sm:p-10 shadow-xs space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-neutral-900/90 border border-[#f472b6]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#DB2777] dark:text-[#F472B6] shadow-xs">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
          />
          TuliNova Studio Learning
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
          Art Guide
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
          Experiment with pigment blends in our interactive Color Mixing Lab and
          explore quick, beginner-friendly studio guides to pick the right
          paints, brushes, canvases, and calligraphy supplies.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="#color-mixing-lab"
            className="rounded-xl bg-gray-900 dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-gray-900 hover:bg-[#DB2777] dark:hover:bg-[#F472B6] hover:text-white transition-colors"
          >
            Jump to Mixing Lab
          </a>
          <a
            href="#mini-guides"
            className="rounded-xl border border-[#f472b6]/60 bg-white/80 dark:bg-neutral-900/70 px-5 py-2.5 text-sm font-semibold text-[#BE185D] dark:text-[#F9A8D4] hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors"
          >
            Read Mini Guides
          </a>
        </div>
      </header>

      {/* Interactive Color Mixing Lab */}
      <section id="color-mixing-lab" className="scroll-mt-8 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
              Interactive Tool
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
              Color Mixing Lab
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Choose two studio acrylic tubes to preview their blended shade and
              add both colors straight to your cart.
            </p>
          </div>
          <Link
            href="/cart"
            className="text-sm font-semibold underline underline-offset-4 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
          >
            View Cart &rarr;
          </Link>
        </div>

        <ArtGuideColorLab />
      </section>

      {/* Photo to Color Palette Extractor */}
      <section id="palette-extractor" className="scroll-mt-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
            Interactive Tool &bull; HTML5 Canvas
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Photo to Color Palette Extractor
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Upload any reference photo to extract its top 5 dominant hex colors
            directly in your browser and click any swatch to copy it for your
            artwork.
          </p>
        </div>

        <PaletteExtractor showHeader={false} />
      </section>

      {/* Paint Coverage & Cost Calculator */}
      <section id="paint-calculator" className="scroll-mt-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
            Interactive Tool &bull; Studio Planning
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Paint Coverage &amp; Cost Calculator
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Select your canvas size, medium, and coat count to estimate paint
            volume in ml, recommended brush size, and approximate cost in BDT
            (৳).
          </p>
        </div>

        <PaintCalculator showHeader={false} />
      </section>

      {/* Beginner-Friendly Mini Guides */}
      <section id="mini-guides" className="scroll-mt-8 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DB2777] dark:text-[#F472B6]">
            Studio Basics
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Beginner Mini Guides
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Practical quick-reference tips before you start your next canvas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MINI_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 p-6 shadow-xs flex flex-col justify-between gap-5 hover:border-[#F472B6]/55 dark:hover:border-[#EC4899]/45 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${guide.dotClass}`}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {guide.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold leading-snug text-gray-900 dark:text-white">
                  {guide.title}
                </h3>

                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {guide.summary}
                </p>

                <ul className="space-y-2 pt-1 text-sm text-gray-700 dark:text-gray-300">
                  {guide.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#EC4899] shrink-0"
                      />
                      <span className="leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                <Link
                  href={guide.ctaHref}
                  className="inline-flex items-center text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline"
                >
                  {guide.ctaLabel} &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

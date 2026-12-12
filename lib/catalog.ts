import type { ArtProduct, StoreOrder } from "./storage";

export const FEATURED_COLLECTIONS: {
  category: string;
  tagline: string;
  itemCountLabel: string;
  swatchClass: string;
}[] = [
  {
    category: "Acrylic Paints",
    tagline: "Vibrant studio acrylic sets & rich heavy-body pigments.",
    itemCountLabel: "Studio Paints",
    swatchClass: "from-rose-500 via-amber-500 to-yellow-400",
  },
  {
    category: "Canvas & Sketchbooks",
    tagline: "Triple-primed cotton canvases & heavyweight cold-press pads.",
    itemCountLabel: "Canvases & Pads",
    swatchClass: "from-stone-400 via-amber-200 to-stone-300",
  },
  {
    category: "Brushes",
    tagline: "Watercolor detail brush kits, flats & palette knives.",
    itemCountLabel: "Brushes & Tools",
    swatchClass: "from-sky-500 via-indigo-500 to-violet-500",
  },
  {
    category: "Easels",
    tagline: "Wooden tabletop box easels & sturdy studio A-frames.",
    itemCountLabel: "Studio Easels",
    swatchClass: "from-emerald-500 via-teal-500 to-cyan-500",
  },
];

export const DEFAULT_ART_PRODUCTS: ArtProduct[] = [
  {
    id: 101,
    name: "Acrylic Paint Set (24 Colors)",
    category: "Acrylic Paints",
    price: 1250,
    stock: 18,
    stockStatus: "In Stock",
    description:
      "Rich, lightfast heavy-body acrylic tubes with smooth blendability and vibrant satin finish.",
    badge: "Bestseller",
    accentClass: "bg-rose-600",
  },
  {
    id: 102,
    name: 'Stretched Cotton Canvas (16×20")',
    category: "Canvas & Sketchbooks",
    price: 650,
    stock: 24,
    stockStatus: "In Stock",
    description:
      "100% cotton canvas stretched over kiln-dried pine bars and triple-primed with acid-free gesso.",
    badge: "Popular",
    accentClass: "bg-stone-600",
  },
  {
    id: 103,
    name: "Watercolor Brush Kit (10 pcs)",
    category: "Brushes",
    price: 480,
    stock: 15,
    stockStatus: "In Stock",
    description:
      "Soft synthetic Taklon rounds, washes, and liners in a roll-up travel pouch for watercolor & gouache.",
    badge: "Under ৳500",
    accentClass: "bg-indigo-600",
  },
  {
    id: 104,
    name: "Wooden Table Easel",
    category: "Easels",
    price: 2200,
    stock: 4,
    stockStatus: "Low Stock",
    description:
      "Foldable oiled-beechwood tabletop sketchbox easel with adjustable tilt and storage drawer.",
    badge: "Studio Pick",
    accentClass: "bg-emerald-600",
  },
  {
    id: 105,
    name: "Oil Pastel Box (36 Shades)",
    category: "Pastels & Colors",
    price: 540,
    stock: 20,
    stockStatus: "In Stock",
    description:
      "Creamy, high-pigment oil pastels for expressive blending, layering, and textured paper studies.",
    badge: "Artist Choice",
    accentClass: "bg-amber-600",
  },
  {
    id: 106,
    name: "Sketchbook Pad (A4, 300gsm)",
    category: "Canvas & Sketchbooks",
    price: 420,
    stock: 30,
    stockStatus: "In Stock",
    description:
      "60 heavyweight acid-free cold-press sheets suited for watercolor, ink, acrylics, and graphite.",
    badge: "Under ৳500",
    accentClass: "bg-amber-700",
  },
  {
    id: 107,
    name: "Palette Knife & Flat Brush Set (8 pcs)",
    category: "Brushes",
    price: 590,
    stock: 12,
    stockStatus: "In Stock",
    description:
      "Stainless steel palette knives paired with wide hog-bristle flat brushes for impasto strokes.",
    badge: "Value Kit",
    accentClass: "bg-blue-600",
  },
  {
    id: 108,
    name: "Classic Studio A-Frame Wooden Easel",
    category: "Easels",
    price: 4500,
    stock: 6,
    stockStatus: "In Stock",
    description:
      'Sturdy full-height hardwood studio easel supporting canvases up to 48" tall.',
    badge: "Pro Studio",
    accentClass: "bg-teal-600",
  },
  {
    id: 109,
    name: "Crimson Red Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 220,
    stock: 25,
    stockStatus: "In Stock",
    description:
      "High-pigment crimson red heavy-body acrylic tube—essential primary base for warm oranges, purples, corals, pinks, and maroons.",
    badge: "Primary",
    accentClass: "bg-red-600",
    paintColor: "Red",
  },
  {
    id: 110,
    name: "Cadmium Yellow Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 220,
    stock: 22,
    stockStatus: "In Stock",
    description:
      "Luminous cadmium yellow studio acrylic—mixes cleanly into vibrant oranges, fresh greens, lime tones, and olive earth shades.",
    badge: "Primary",
    accentClass: "bg-yellow-600",
    paintColor: "Yellow",
  },
  {
    id: 111,
    name: "Cobalt Blue Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 230,
    stock: 20,
    stockStatus: "In Stock",
    description:
      "Deep cobalt blue studio acrylic—blend with yellow, green, red, or white for rich greens, teals, purples, and sky blues.",
    badge: "Primary",
    accentClass: "bg-blue-600",
    paintColor: "Blue",
  },
  {
    id: 112,
    name: "Viridian Green Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 230,
    stock: 18,
    stockStatus: "In Stock",
    description:
      "Rich viridian green acrylic pigment—ideal for mixing natural browns, teals, lime greens, and pastel mint tints.",
    badge: "Studio Hue",
    accentClass: "bg-green-600",
    paintColor: "Green",
  },
  {
    id: 113,
    name: "Tangerine Orange Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 220,
    stock: 16,
    stockStatus: "In Stock",
    description:
      "Vivid tangerine orange acrylic—combine with red for warm coral or blue for rich dark brown earth tones.",
    badge: "Studio Hue",
    accentClass: "bg-orange-500",
    paintColor: "Orange",
  },
  {
    id: 114,
    name: "Royal Purple Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 240,
    stock: 14,
    stockStatus: "In Stock",
    description:
      "Saturated royal purple studio acrylic—mix with red for vivid magenta or yellow for muted olive brown.",
    badge: "Studio Hue",
    accentClass: "bg-purple-600",
    paintColor: "Purple",
  },
  {
    id: 115,
    name: "Titanium White Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 200,
    stock: 32,
    stockStatus: "In Stock",
    description:
      "Opaque titanium white acrylic—essential tinting medium to create pink, sky blue, mint green, and neutral grey.",
    badge: "Tint Base",
    accentClass: "bg-slate-600",
    paintColor: "White",
  },
  {
    id: 116,
    name: "Mars Black Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 200,
    stock: 28,
    stockStatus: "In Stock",
    description:
      "Matte mars black heavy-body acrylic—mix with white for clean studio greys or red for deep maroon shades.",
    badge: "Shade Base",
    accentClass: "bg-neutral-800",
    paintColor: "Black",
  },
  {
    id: 117,
    name: "Burnt Umber Brown Studio Acrylic (120ml)",
    category: "Acrylic Paints",
    price: 230,
    stock: 15,
    stockStatus: "In Stock",
    description:
      "Warm earthy brown acrylic pigment—ideal for landscapes, shadows, and wood textures (or mix Red + Green at home).",
    badge: "Earth Tone",
    accentClass: "bg-amber-900",
    mixResultName: "Brown",
  },
];

export const DEFAULT_SAMPLE_ORDERS: StoreOrder[] = [
  {
    id: 1732700001001,
    orderNumber: "TN-1001",
    customerName: "Nusrat Jahan",
    email: "nusrat@example.com",
    address: "House 14, Road 7, Dhanmondi, Dhaka",
    paymentMethod: "Mobile Wallet (bKash / Nagad)",
    notes: "Please pack the canvas securely.",
    items: [
      {
        productId: 101,
        name: "Acrylic Paint Set (24 Colors)",
        category: "Acrylic Paints",
        price: 1250,
        quantity: 1,
      },
      {
        productId: 102,
        name: 'Stretched Cotton Canvas (16×20")',
        category: "Canvas & Sketchbooks",
        price: 650,
        quantity: 2,
      },
    ],
    total: 2550,
    status: "Delivered",
    createdAt: "2026-11-24T10:30:00.000Z",
  },
  {
    id: 1732700001002,
    orderNumber: "TN-1002",
    customerName: "Tanvir Ahmed",
    email: "tanvir@example.com",
    address: "Hall 3, Room 412, University Campus, Dhaka",
    paymentMethod: "Cash on Delivery",
    notes: "Call before delivery.",
    items: [
      {
        productId: 103,
        name: "Watercolor Brush Kit (10 pcs)",
        category: "Brushes",
        price: 480,
        quantity: 1,
      },
      {
        productId: 106,
        name: "Sketchbook Pad (A4, 300gsm)",
        category: "Canvas & Sketchbooks",
        price: 420,
        quantity: 2,
      },
    ],
    total: 1400,
    status: "Processing",
    createdAt: "2026-11-27T14:15:00.000Z",
  },
];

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

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
}

export interface ProductRatingSummary {
  averageRating: number;
  reviewCount: number;
  reviews: ProductReview[];
}

const REVIEWS_BY_PRODUCT_ID: Record<number, ProductRatingSummary> = {
  101: {
    averageRating: 4.9,
    reviewCount: 42,
    reviews: [
      {
        id: "r101-1",
        author: "Maliha Rahman",
        role: "Fine Arts Student",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Super creamy pigments and they blend effortlessly on triple-primed canvas.",
      },
      {
        id: "r101-2",
        author: "Rafiul Karim",
        role: "Studio Illustrator",
        rating: 5,
        date: "Oct 2026",
        comment:
          "Great coverage even in a single coat. The primary shades mix cleanly without turning muddy.",
      },
    ],
  },
  102: {
    averageRating: 4.8,
    reviewCount: 31,
    reviews: [
      {
        id: "r102-1",
        author: "Farhana Yasmin",
        role: "Acrylic Painter",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Tightly stretched cotton with zero warping—ready for heavy impasto straight out of the wrap.",
      },
      {
        id: "r102-2",
        author: "Samiul Haque",
        role: "Architecture Major",
        rating: 4.5,
        date: "Oct 2026",
        comment:
          "Clean gesso priming and sturdy pine frame for the price.",
      },
    ],
  },
  103: {
    averageRating: 4.7,
    reviewCount: 27,
    reviews: [
      {
        id: "r103-1",
        author: "Nadia Chowdhury",
        role: "Watercolorist",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Holds water nicely and snaps back to a fine point for botanical detail work.",
      },
      {
        id: "r103-2",
        author: "Zayed Hossain",
        role: "Hobbyist",
        rating: 4.5,
        date: "Oct 2026",
        comment:
          "The travel pouch keeps every liner safe in my backpack.",
      },
    ],
  },
  104: {
    averageRating: 4.8,
    reviewCount: 19,
    reviews: [
      {
        id: "r104-1",
        author: "Tasnim Akter",
        role: "Portrait Artist",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Solid beechwood build and the drawer fits my palette knives and tubes neatly.",
      },
    ],
  },
  105: {
    averageRating: 4.6,
    reviewCount: 22,
    reviews: [
      {
        id: "r105-1",
        author: "Mahmudul Hasan",
        role: "Visual Arts Club",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Rich buttery texture that layers smoothly on textured paper.",
      },
    ],
  },
  106: {
    averageRating: 4.9,
    reviewCount: 38,
    reviews: [
      {
        id: "r106-1",
        author: "Anika Tabassum",
        role: "Mixed Media Artist",
        rating: 5,
        date: "Nov 2026",
        comment:
          "300gsm sheets handle heavy washes and acrylic studies with minimal buckling.",
      },
    ],
  },
  107: {
    averageRating: 4.7,
    reviewCount: 16,
    reviews: [
      {
        id: "r107-1",
        author: "Imran Kabir",
        role: "Landscape Painter",
        rating: 5,
        date: "Oct 2026",
        comment:
          "Flexible stainless steel knives make color mixing on the palette fast and effortless.",
      },
    ],
  },
  108: {
    averageRating: 4.9,
    reviewCount: 14,
    reviews: [
      {
        id: "r108-1",
        author: "Shabnam Sultana",
        role: "Studio Instructor",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Rock-steady A-frame easel even with large 36x48 canvases.",
      },
    ],
  },
  109: {
    averageRating: 4.9,
    reviewCount: 34,
    reviews: [
      {
        id: "r109-1",
        author: "Nusrat Jahan",
        role: "Studio Artist",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Bold, saturated crimson—mixed with Cadmium Yellow it makes a gorgeous bright orange.",
      },
      {
        id: "r109-2",
        author: "Arifur Rahman",
        role: "Design Student",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Just a drop with Titanium White creates the exact TuliNova pastel pink!",
      },
    ],
  },
  110: {
    averageRating: 4.8,
    reviewCount: 29,
    reviews: [
      {
        id: "r110-1",
        author: "Sadia Islam",
        role: "Painter",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Bright, clean yellow with great opacity—essential for mixing lively greens and oranges.",
      },
    ],
  },
  111: {
    averageRating: 4.9,
    reviewCount: 31,
    reviews: [
      {
        id: "r111-1",
        author: "Tanvir Ahmed",
        role: "Campus Artist",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Deep cobalt tone. Mixed with white it creates a smooth sky blue wash.",
      },
    ],
  },
  112: {
    averageRating: 4.7,
    reviewCount: 18,
    reviews: [
      {
        id: "r112-1",
        author: "Fariha Hossain",
        role: "Botanical Illustrator",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Lush viridian shade—easy to warm up into lime green or deepen into teal.",
      },
    ],
  },
  113: {
    averageRating: 4.7,
    reviewCount: 15,
    reviews: [
      {
        id: "r113-1",
        author: "Kamrul Hasan",
        role: "Canvas Painter",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Convenient ready-to-use warm orange when working on large sunset backgrounds.",
      },
    ],
  },
  114: {
    averageRating: 4.8,
    reviewCount: 17,
    reviews: [
      {
        id: "r114-1",
        author: "Meher Afroz",
        role: "Abstract Artist",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Rich violet pigment that stays vibrant without chalkiness.",
      },
    ],
  },
  115: {
    averageRating: 4.9,
    reviewCount: 46,
    reviews: [
      {
        id: "r115-1",
        author: "Tania Zaman",
        role: "Studio Painter",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Ultra-opaque white—must-have base for tinting pinks, sky blues, and mint greens.",
      },
    ],
  },
  116: {
    averageRating: 4.8,
    reviewCount: 25,
    reviews: [
      {
        id: "r116-1",
        author: "Rashedul Alam",
        role: "Illustrator",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Velvety matte black; blends smoothly into neutral greys and deep maroons.",
      },
    ],
  },
  117: {
    averageRating: 4.7,
    reviewCount: 13,
    reviews: [
      {
        id: "r117-1",
        author: "Jannatul Ferdous",
        role: "Landscape Painter",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Warm earthy brown straight from the tube—great for tree bark and underpainting.",
      },
    ],
  },
};

export function getProductRatingSummary(productId: number): ProductRatingSummary {
  return (
    REVIEWS_BY_PRODUCT_ID[productId] ?? {
      averageRating: 4.8,
      reviewCount: 12,
      reviews: [
        {
          id: `default-${productId}`,
          author: "TuliNova Studio Member",
          role: "Verified Artist",
          rating: 5,
          date: "Nov 2026",
          comment:
            "Reliable studio-grade quality with consistent color and finish.",
        },
      ],
    }
  );
}

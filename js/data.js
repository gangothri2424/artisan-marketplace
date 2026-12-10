/* ==========================================================================
   Seed Data & Craft SVG Illustrations for Karigar & Co. Marketplace
   ========================================================================== */

const DELIVERY_CHARGE = 120;

const CATEGORIES = [
  {
    id: "Pottery",
    name: "Pottery",
    description: "Wheel-thrown terracotta, glazed stoneware, and blue pottery vessels.",
    iconColor: "#b85032"
  },
  {
    id: "Textiles",
    name: "Textiles",
    description: "Handloom cotton throws, block-printed linens, and natural-dye weaves.",
    iconColor: "#23423d"
  },
  {
    id: "Paintings",
    name: "Paintings",
    description: "Traditional Madhubani, Pattachitra, and miniature mineral pigment works.",
    iconColor: "#c58f36"
  },
  {
    id: "Woodcraft",
    name: "Woodcraft",
    description: "Hand-carved sheesham trays, turned bowls, and lacquered keepsakes.",
    iconColor: "#7c4a2d"
  },
  {
    id: "Jewellery",
    name: "Jewellery",
    description: "Silver filigree earrings, dokra brass pendants, and beaten cuffs.",
    iconColor: "#6d3b5e"
  }
];

const INITIAL_ARTISANS = [
  {
    id: "ART-101",
    name: "Meera Kumari",
    category: "Pottery",
    location: "Jaipur, Rajasthan",
    email: "meera.clay@karigar.example",
    mobile: "9820112233",
    bio: "Third-generation studio potter crafting quartz-glazed Jaipur blue pottery and wood-fired terracotta tableware."
  },
  {
    id: "ART-102",
    name: "Raghavendra Rao",
    category: "Textiles",
    location: "Pochampally, Telangana",
    email: "raghav.loom@karigar.example",
    mobile: "9845098765",
    bio: "Master pit-loom weaver specializing in double-ikat cottons and indigo vegetable-dyed stoles."
  },
  {
    id: "ART-103",
    name: "Ananya Sen",
    category: "Paintings",
    location: "Raghurajpur, Odisha",
    email: "ananya.brush@karigar.example",
    mobile: "9731245678",
    bio: "Folk scroll painter working with handmade tamarind-seed canvas and stone-ground natural pigments."
  },
  {
    id: "ART-104",
    name: "Farhan Siddiqui",
    category: "Woodcraft",
    location: "Saharanpur, Uttar Pradesh",
    email: "farhan.carve@karigar.example",
    mobile: "9910334455",
    bio: "Fine woodcarver shaping sustainably seasoned sheesham and walnut into lattice trays and turned bowls."
  },
  {
    id: "ART-105",
    name: "Lakshmi Devi",
    category: "Jewellery",
    location: "Cuttack, Odisha",
    email: "lakshmi.silver@karigar.example",
    mobile: "9437055667",
    bio: "Tarakasi silver filigree and lost-wax dokra artisan crafting heirloom lightweight ornaments."
  }
];

const INITIAL_PRODUCTS = [
  {
    id: "PRD-201",
    name: "Terracotta Water Carafe Set",
    category: "Pottery",
    artisanId: "ART-101",
    material: "River Clay & Mineral Slip",
    price: 1150,
    stock: 14,
    note: "Naturally cools water and adds an earthy mineral finish."
  },
  {
    id: "PRD-202",
    name: "Jaipur Blue Glazed Planter",
    category: "Pottery",
    artisanId: "ART-101",
    material: "Quartz Stoneware",
    price: 1650,
    stock: 8,
    note: "Hand-painted cobalt floral motifs fired at 850°C."
  },
  {
    id: "PRD-203",
    name: "Indigo Ikat Handloom Throw",
    category: "Textiles",
    artisanId: "ART-102",
    material: "100% Organic Cotton",
    price: 2450,
    stock: 11,
    note: "Woven over 5 days on a traditional wooden pit loom."
  },
  {
    id: "PRD-204",
    name: "Dabu Block-Print Table Runner",
    category: "Textiles",
    artisanId: "ART-102",
    material: "Unbleached Khadi Linen",
    price: 980,
    stock: 18,
    note: "Mud-resist hand-block printed using pomegranate rind dye."
  },
  {
    id: "PRD-205",
    name: "Tree of Life Folk Scroll",
    category: "Paintings",
    artisanId: "ART-103",
    material: "Treated Cotton Canvas",
    price: 3400,
    stock: 5,
    note: "Detailed botanical border painted with mineral ochre and lampblack."
  },
  {
    id: "PRD-206",
    name: "Miniature Bird Triptych Frame",
    category: "Paintings",
    artisanId: "ART-103",
    material: "Handmade Rag Paper",
    price: 1450,
    stock: 9,
    note: "Fine squirrel-hair brushwork mounted on acid-free board."
  },
  {
    id: "PRD-207",
    name: "Carved Sheesham Serving Tray",
    category: "Woodcraft",
    artisanId: "ART-104",
    material: "Seasoned Rosewood",
    price: 1850,
    stock: 10,
    note: "Hand-chiseled floral jaali rim finished with beeswax."
  },
  {
    id: "PRD-208",
    name: "Turned Walnut Spice Box",
    category: "Woodcraft",
    artisanId: "ART-104",
    material: "Kashmiri Walnut Wood",
    price: 2200,
    stock: 7,
    note: "Seven fitted spice compartments with brass inlay lid."
  },
  {
    id: "PRD-209",
    name: "Tarakasi Silver Filigree Drops",
    category: "Jewellery",
    artisanId: "ART-105",
    material: "925 Sterling Silver",
    price: 2750,
    stock: 12,
    note: "Hand-twisted fine silver wire lacework weighing just 9g."
  },
  {
    id: "PRD-210",
    name: "Dokra Brass Sun Pendant",
    category: "Jewellery",
    artisanId: "ART-105",
    material: "Cast Brass & Cotton Cord",
    price: 890,
    stock: 16,
    note: "One-of-a-kind lost-wax brass casting with antique patina."
  }
];

const INITIAL_ORDERS = [
  {
    orderId: "ORD-2026-1001",
    date: "2026-12-05",
    customerName: "Priya Menon",
    customerEmail: "priya.menon@example.com",
    customerMobile: "9811223344",
    customerAddress: "14 Indiranagar, Bengaluru",
    items: [
      { productId: "PRD-201", name: "Terracotta Water Carafe Set", price: 1150, quantity: 1 },
      { productId: "PRD-204", name: "Dabu Block-Print Table Runner", price: 980, quantity: 1 }
    ],
    subtotal: 2130,
    deliveryCharge: 120,
    total: 2250
  }
];

function getCraftSvg(category, size = 76) {
  const svgs = {
    Pottery: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M24 12h16l-2 7c6 4 10 11 10 19 0 9-6 16-16 16s-16-7-16-16c0-8 4-15 10-19l-2-7z" fill="#B85032" stroke="#231D19" stroke-width="2.2"/>
      <path d="M18 35c5 3 23 3 28 0" stroke="#FAF6F0" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="12" rx="8" ry="2.5" fill="#E6DAC9" stroke="#231D19" stroke-width="2"/>
    </svg>`,
    Textiles: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="14" width="40" height="36" rx="4" fill="#23423D" stroke="#231D19" stroke-width="2.2"/>
      <path d="M12 24h40M12 34h40M12 44h40M22 14v36M32 14v36M42 14v36" stroke="#E6DAC9" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M16 50v6M24 50v6M32 50v6M40 50v6M48 50v6" stroke="#B85032" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    Paintings: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="12" y="12" width="40" height="38" rx="3" fill="#FAF6F0" stroke="#7C4A2D" stroke-width="3"/>
      <circle cx="25" cy="24" r="5" fill="#C58F36"/>
      <path d="M15 44l10-12 8 7 7-9 9 14H15z" fill="#23423D"/>
      <path d="M22 50l-4 8M42 50l4 8" stroke="#7C4A2D" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    Woodcraft: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M10 28h44c0 13-9 22-22 22S10 41 10 28z" fill="#7C4A2D" stroke="#231D19" stroke-width="2.2"/>
      <ellipse cx="32" cy="28" rx="22" ry="5" fill="#C58F36" stroke="#231D19" stroke-width="2.2"/>
      <path d="M20 38c6 3 18 3 24 0" stroke="#E6DAC9" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    Jewellery: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M16 14c0 12 7 20 16 20s16-8 16-20" stroke="#C58F36" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="32,32 42,43 32,54 22,43" fill="#6D3B5E" stroke="#231D19" stroke-width="2.2"/>
      <circle cx="32" cy="43" r="3.5" fill="#FAF6F0"/>
    </svg>`
  };
  return svgs[category] || svgs.Pottery;
}

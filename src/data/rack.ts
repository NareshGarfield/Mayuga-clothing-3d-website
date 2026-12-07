export const rackFilters = [
  "All pieces", "Silk Sarees", "Half Sarees", "Full-Sleeve Blouses", "Half-Sleeve Blouses", "Checked Sarees", "Zari & Brocade",
] as const;
export type RackFilter = (typeof rackFilters)[number];

export type RackItem = { id: string; name: string; price: number; image: string; cats: RackFilter[] };

// Placeholder pieces. Each one's `cats` decides which filter chips it appears under.
export const rackItems: RackItem[] = [
  { id: "r1", name: "Gubera Pattu: Varient-8", price: 38400, image: "/rack/1.webp", cats: ["Silk Sarees", "Zari & Brocade"] },
  { id: "r2", name: "Gubera Pattu: Varient-7", price: 32000, image: "/rack/2.webp", cats: ["Silk Sarees", "Zari & Brocade"] },
  { id: "r3", name: "Magenta Soft Silk", price: 18600, image: "/rack/3.webp", cats: ["Silk Sarees"] },
  { id: "r4", name: "Gubera Pattu: Varient-6", price: 19500, image: "/rack/4.webp", cats: ["Silk Sarees"] },
  { id: "r5", name: "Bengal Garden Half Saree", price: 14800, image: "/rack/5.webp", cats: ["Half Sarees"] },
  { id: "r6", name: "Koorai Check Half Saree", price: 16900, image: "/rack/6.webp", cats: ["Half Sarees", "Checked Sarees"] },
  { id: "r7", name: "Gubera Pattu: Varient-3", price: 3800, image: "/rack/7.webp", cats: ["Full-Sleeve Blouses", "Checked Sarees"] },
  { id: "r8", name: "Gold Brocade Blouse", price: 4800, image: "/rack/8.webp", cats: ["Half-Sleeve Blouses", "Zari & Brocade"] },
  { id: "r9", name: "Magenta Raw Silk Blouse", price: 3600, image: "/rack/9.webp", cats: ["Half-Sleeve Blouses"] },
  { id: "r10", name: "Palace Check Saree", price: 22400, image: "/rack/10.webp", cats: ["Silk Sarees", "Checked Sarees"] },
  { id: "r11", name: "Gubera Pattu: Varient-1", price: 16900, image: "/rack/11.webp", cats: ["Silk Sarees", "Checked Sarees"] },
  { id: "r12", name: "Gubera Pattu: Varient-9", price: 14800, image: "/rack/12.webp", cats: ["Silk Sarees"] },
];

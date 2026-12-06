export type Piece = { id: string; kind: string; name: string; price: number; tint: [string, string] };
export type Look = { id: string; name: string; image: string; pieces: Piece[] };

const gold: [string, string] = ["#f1d98a", "#b9892a"];

function make(
  id: string, name: string, n: number,
  saree: [string, string, number], blouse: [string, string, number],
  jewel: { choker: string; jhumka: string; ottiyanam: string; bangle: string }
): Look {
  return {
    id, name, image: `/models/look-${n}.webp`,
    pieces: [
      { id: `${id}-saree`, kind: "Saree", name: saree[0], price: saree[2], tint: [saree[1], saree[1]] },
      { id: `${id}-blouse`, kind: "Blouse", name: blouse[0], price: blouse[2], tint: [blouse[1], blouse[1]] },
      { id: `${id}-choker`, kind: "Choker", name: jewel.choker, price: 9600, tint: gold },
      { id: `${id}-jhumka`, kind: "Jhumkas", name: jewel.jhumka, price: 4600, tint: gold },
      { id: `${id}-ottiyanam`, kind: "Ottiyanam", name: jewel.ottiyanam, price: 15000, tint: gold },
      { id: `${id}-bangles`, kind: "Bangles", name: jewel.bangle, price: 3800, tint: gold },
    ],
  };
}
const j = (c: string) => ({ choker: `${c} Temple Choker`, jhumka: "Jhumkas with Pearl Drops", ottiyanam: "Motif Ottiyanam", bangle: "Gold and Rose Bangle Stack" });

// Placeholder looks and prices. Replace with your catalogue.
export const looks: Look[] = [
  make("l1", "Rani Pink Peacock", 1, ["Pink Peacock Kanjivaram", "#d6246f", 32000], ["Navy Raw Silk Blouse", "#1d3a7a", 4200], j("Pink Stone")),
  make("l2", "Ivory Elephant", 2, ["Ivory Kanjivaram with Elephant Border", "#f1e3c3", 32000], ["Dusty Rose Silk Blouse", "#7a1a2e", 4200], j("Pink Stone")),
  make("l3", "Emerald Koorai", 3, ["Emerald Koorai Check", "#2e9e4a", 28500], ["Mustard Silk Blouse", "#e0a82e", 3900], j("Emerald")),
  make("l4", "Sunset Orange", 4, ["Sunset Orange Brocade", "#e2742b", 26800], ["Teal Raw Silk Blouse", "#1f6f6b", 3900], j("Coral")),
  make("l5", "Amethyst Zari", 5, ["Amethyst Zari Silk", "#6d2a8f", 34500], ["Gold Brocade Blouse", "#d9b04f", 4800], j("Amethyst")),
  make("l6", "Crimson Heirloom", 6, ["Crimson Heirloom Pattu", "#c0262d", 36800], ["Ivory Silk Blouse", "#f1e3c3", 4200], j("Ruby")),
  make("l7", "Teal Garden", 7, ["Teal Garden Silk", "#138a8a", 24600], ["Pink Silk Blouse", "#d6246f", 3600], j("Turquoise")),
  make("l8", "Harvest Gold", 8, ["Harvest Gold Banarasi", "#d9a63a", 29800], ["Maroon Velvet Blouse", "#7a1a2e", 4400], j("Antique")),
];

export const BUNDLE_DISCOUNT = 0.1;

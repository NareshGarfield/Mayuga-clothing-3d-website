export type Silk = {
  id: string;
  image: string;
  card: string;
  name: string;
  tag: string;
  color: string; // main colour
  deep: string; // darker shade for gradients
  price: number; // INR, placeholder
  note: string;
};

// Placeholder catalogue. Replace names, prices and copy with your own.
export const silks: Silk[] = [
  { id: "magenta", image: "/silks/magenta.webp", card: "/cards/magenta.webp", name: "Magenta Soft Silk", tag: "Everyday luxe", color: "#c2185b", deep: "#6d0f33", price: 18600, note: "Two-tone weave that shifts in the light." },
  { id: "palace", image: "/silks/palace.webp", card: "/cards/palace.webp", name: "Palace Check", tag: "Heritage", color: "#d33a2c", deep: "#7a1a14", price: 22400, note: "Bold checks with a woven gold border." },
  { id: "bengal", image: "/silks/bengal.webp", card: "/cards/bengal.webp", name: "Bengal Garden", tag: "Festive", color: "#e8a317", deep: "#9a6500", price: 14800, note: "Floral motifs on a sunlit ground." },
  { id: "kanchi", image: "/silks/kanchi.webp", card: "/cards/kanchi.webp", name: "Kanchi Rani", tag: "Bridal", color: "#8e1b4a", deep: "#4a0b26", price: 63810, note: "Temple border, pure zari, a family heirloom." },
  { id: "benares", image: "/silks/benares.webp", card: "/cards/benares.webp", name: "Benares Gold", tag: "Bridal", color: "#c9a24b", deep: "#7d5e1c", price: 41200, note: "Brocade with a soft metallic sheen." },
  { id: "koorai", image: "/silks/koorai.webp", card: "/cards/koorai.webp", name: "Koorai Check", tag: "Classic", color: "#2e9e4a", deep: "#145c27", price: 16900, note: "The traditional wedding check in emerald." },
  { id: "peacock", image: "/silks/peacock.webp", card: "/cards/peacock.webp", name: "Peacock Blue", tag: "Modern", color: "#1d5fb4", deep: "#0c3166", price: 19500, note: "Deep blue with a peacock-green edge." },
];

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

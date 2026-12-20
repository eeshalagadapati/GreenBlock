import type { BinConfig, WasteItem } from "@shared/types/waste-game";

export const BIN_CONFIGS: readonly BinConfig[] = [
  {
    category: "wet",
    label: "Wet Waste",
    shortLabel: "Wet",
    icon: "🌱",
    description: "Food & organic scraps",
  },
  {
    category: "dry",
    label: "Dry Waste",
    shortLabel: "Dry",
    icon: "♻️",
    description: "Paper, plastic & metal",
  },
  {
    category: "hazardous",
    label: "Hazardous / E-Waste",
    shortLabel: "Hazardous",
    icon: "⚠️",
    description: "Batteries, meds & electronics",
  },
];

// 24 waste items total: 8 wet, 8 dry, 8 hazardous/e-waste.
// TODO: Add difficulty tiers (e.g. trickier ambiguous items for Hard mode).
export const WASTE_ITEMS: readonly WasteItem[] = [
  // Wet Waste (8)
  {
    id: "banana-peel",
    name: "Banana Peel",
    emoji: "🍌",
    category: "wet",
    tip: "Banana peels break down quickly and belong in wet waste for composting.",
  },
  {
    id: "apple-core",
    name: "Apple Core",
    emoji: "🍎",
    category: "wet",
    tip: "Fruit scraps are biodegradable organic matter—put them in the green bin.",
  },
  {
    id: "coffee-grounds",
    name: "Coffee Grounds",
    emoji: "☕",
    category: "wet",
    tip: "Used coffee grounds enrich compost, so they go into wet waste.",
  },
  {
    id: "eggshells",
    name: "Eggshells",
    emoji: "🥚",
    category: "wet",
    tip: "Crushed eggshells add calcium to compost and belong in wet waste.",
  },
  {
    id: "vegetable-peels",
    name: "Vegetable Peels",
    emoji: "🥕",
    category: "wet",
    tip: "Raw veggie peels compost easily and should go in the wet waste bin.",
  },
  {
    id: "tea-leaves",
    name: "Tea Bag",
    emoji: "🫖",
    category: "wet",
    tip: "Used tea leaves are organic waste—place them in the green wet bin.",
  },
  {
    id: "leftover-rice",
    name: "Leftover Rice",
    emoji: "🍚",
    category: "wet",
    tip: "Cooked food scraps belong in wet waste, not with dry recyclables.",
  },
  {
    id: "wilted-flowers",
    name: "Wilted Flowers",
    emoji: "🥀",
    category: "wet",
    tip: "Flowers and garden trimmings decompose naturally in wet waste.",
  },

  // Dry Waste (8)
  {
    id: "plastic-bottle",
    name: "Plastic Bottle",
    emoji: "🧴",
    category: "dry",
    tip: "Empty and rinse plastic bottles before placing them in dry waste.",
  },
  {
    id: "newspaper",
    name: "Newspaper",
    emoji: "📰",
    category: "dry",
    tip: "Clean paper and newspapers are recyclable dry waste.",
  },
  {
    id: "cardboard-box",
    name: "Cardboard Box",
    emoji: "📦",
    category: "dry",
    tip: "Flatten clean cardboard boxes and place them in the blue dry bin.",
  },
  {
    id: "tin-can",
    name: "Tin Can",
    emoji: "🥫",
    category: "dry",
    tip: "Rinsed metal cans are valuable dry recyclables.",
  },
  {
    id: "glass-bottle",
    name: "Glass Bottle",
    emoji: "🍾",
    category: "dry",
    tip: "Clean glass bottles can be endlessly recycled in dry waste.",
  },
  {
    id: "paper-bag",
    name: "Paper Bag",
    emoji: "🛍️",
    category: "dry",
    tip: "Dry, grease-free paper bags belong in the blue dry waste bin.",
  },
  {
    id: "milk-carton",
    name: "Milk Carton",
    emoji: "🥛",
    category: "dry",
    tip: "Rinse and flatten beverage cartons before dropping them in dry waste.",
  },
  {
    id: "notebook",
    name: "Old Notebook",
    emoji: "📓",
    category: "dry",
    tip: "Paper notebooks go in dry waste so their fibers can be recycled.",
  },

  // Hazardous / E-Waste (8)
  {
    id: "battery",
    name: "Battery",
    emoji: "🔋",
    category: "hazardous",
    tip: "Batteries leak toxic metals—always drop them in hazardous / e-waste.",
  },
  {
    id: "light-bulb",
    name: "Light Bulb",
    emoji: "💡",
    category: "hazardous",
    tip: "CFL and LED bulbs contain electronics and chemicals needing special disposal.",
  },
  {
    id: "broken-phone",
    name: "Old Phone",
    emoji: "📱",
    category: "hazardous",
    tip: "Phones contain lithium batteries and precious metals—recycle as e-waste.",
  },
  {
    id: "medicine",
    name: "Expired Meds",
    emoji: "💊",
    category: "hazardous",
    tip: "Expired medicines contaminate water and belong in hazardous waste.",
  },
  {
    id: "paint-can",
    name: "Paint Supplies",
    emoji: "🎨",
    category: "hazardous",
    tip: "Paint chemicals are toxic to soil and drains—treat them as hazardous waste.",
  },
  {
    id: "thermometer",
    name: "Thermometer",
    emoji: "🌡️",
    category: "hazardous",
    tip: "Thermometers can contain mercury or electronics—dispose of as hazardous.",
  },
  {
    id: "charger-cable",
    name: "Broken Charger",
    emoji: "🔌",
    category: "hazardous",
    tip: "Cables and chargers are e-waste and should never go in regular bins.",
  },
  {
    id: "chemical-vial",
    name: "Chemical Cleaner",
    emoji: "🧪",
    category: "hazardous",
    tip: "Strong household chemicals need hazardous disposal to stay safe.",
  },
];

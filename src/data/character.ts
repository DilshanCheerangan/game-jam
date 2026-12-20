export type CharacterConfig = {
  skin: number;
  outfit: number;
  color: number;
  hat: number;
  eyewear: number;
  back: number;
  gear: number;
};

export const defaultCharacter: CharacterConfig = {
  skin: 0,
  outfit: 0,
  color: 0,
  hat: 1,
  eyewear: 0,
  back: 0,
  gear: 0,
};

export const skinTones = [
  { name: "Warm Peach", hex: "#ffe0b5" },
  { name: "Porcelain", hex: "#ffebd6" },
  { name: "Golden Tan", hex: "#eab686" },
  { name: "Caramel", hex: "#c68652" },
  { name: "Chestnut", hex: "#8d5534" },
  { name: "Deep Espresso", hex: "#5a3422" },
] as const;

export const outfitColors = [
  { name: "Lime", main: "#bef264", dark: "#456339" },
  { name: "Violet", main: "#c4a0ff", dark: "#563b82" },
  { name: "Cyan", main: "#67e8f9", dark: "#226575" },
  { name: "Gold", main: "#fbbf24", dark: "#8c5b14" },
  { name: "Coral", main: "#fb7185", dark: "#882a3b" },
  { name: "Slate", main: "#cbd5e1", dark: "#475569" },
] as const;

export const outfits = [
  "Tunic",
  "Hoodie",
  "Wizard Robe",
  "Cyber Jacket",
  "Overalls",
  "Knight Armor",
] as const;

export const hats = [
  "None",
  "Explorer Hat",
  "Wizard Hat",
  "Beanie",
  "Crown",
  "Cat Ears",
  "Bandana",
  "Pixel Cap",
] as const;

export const eyewearOptions = [
  "None",
  "Pixel Shades",
  "Round Glasses",
  "Cyber Visor",
  "Monocle",
  "Rosy Blush",
] as const;

export const backItems = [
  "None",
  "Hero Cape",
  "Jetpack",
  "Pixel Wings",
  "Backpack",
] as const;

export const heldGear = [
  "None",
  "Pixel Sword",
  "Magic Staff",
  "Gamepad",
  "Coffee Mug",
  "Lantern",
] as const;

export function randomCharacter(): CharacterConfig {
  const pick = (len: number) => Math.floor(Math.random() * len);
  return {
    skin: pick(skinTones.length),
    outfit: pick(outfits.length),
    color: pick(outfitColors.length),
    hat: pick(hats.length),
    eyewear: pick(eyewearOptions.length),
    back: pick(backItems.length),
    gear: pick(heldGear.length),
  };
}

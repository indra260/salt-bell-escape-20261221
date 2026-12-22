// Second-look flavour for every hotspot: what the room whispers when
// you examine something twice. Pure data, shown under the main message.
export const FLAVOUR = {
  door: "The glass is old and wavy; the garden beyond it swims like a memory.",
  keypadCabinet: "Cedar, brass, and four digits worn smoother than the rest.",
  orrery: "Each planet is a different metal. Jupiter is heavy enough to mean it.",
  moonDial: "The dial's quarters are enamelled: new, crescent, half, third, full.",
  fern: "Fronds like green feathers. It rustles when nobody touches it.",
  orchidPot: "The bloom is white at the edge and violet at the heart, like dusk.",
  herbShelf: "Rosemary for remembrance, thyme for courage, sage for the soup.",
  mushroomLog: "The mushrooms pulse faintly, in time with nothing you can hear.",
  wateringCan: "Someone scratched a tiny moon into the copper, long ago.",
  rainBarrel: "The barrel water holds a perfect, trembling copy of the sky.",
  pottingBench: "Pencil labels: 'do not overwater', 'do not underthink'.",
  seedVault: "Five levers, five little brass plaques, one patient mechanism.",
  fountain: "The third ripple is always the one that glints. Always.",
  statue: "The stone gardener's eyes are closed. He is listening to roots.",
  telescope: "Brass, leather, and a maker's plate: 'For looking up, mostly.'",
  lantern: "Blue flame, no smoke. The conservatory keeps its own counsel.",
  ladder: "It rolls on a rail that circles the room like a sentence.",
  hangingFern: "It sways in air that is perfectly still. Show-off.",
  sundial: "Its shadow, at night, points at the moon out of habit.",
  toolRack: "Every tool outlined in paint, so absence is visible at a glance.",
  compostBin: "Warm as a sleeping animal. Future roses live here.",
  beehive: "A low hum in B-flat, the key of contentment.",
  trellis: "Clematis stars, open at midnight, closed by breakfast.",
  mosaic: "Fern, bee, moon, drop, star — tesserae no bigger than teeth.",
  clock: "11:47. The minute hand trembles but never falls.",
  desk: "A pressed fern, a tea ring, a pencil worn to a stub of intent.",
  drawer: "String, twine, and a list that says only 'more moon'.",
  coatStand: "A scarf, a hat that isn't yours, and the ghost of a trowel.",
  cat: "Green eyes, white paws, the true keeper of Bramblewick Hall.",
  skylightCrank: "Geared to the orrery; the whole roof is one instrument.",
  stoneBench: "Cold through wool. The cushion, mercifully, is not.",
  birdcage: "The door hangs open. Whatever lived here chose the sky.",
  globe: "A moon globe: craters in copperplate, seas without water.",
  thermometer: "18 degrees, exactly, as if the room were holding its breath.",
};

export const ACHIEVEMENTS = [
  { id: "first-find", label: "First find", test: (s) => s.finds >= 1 },
  { id: "label-reader", label: "Label reader", test: (s) => s.flags.mushSeen },
  { id: "cabinet", label: "Lock I open", test: (s) => s.locks.cabinet },
  { id: "sky-reader", label: "Sky reader", test: (s) => s.flags.skySeen },
  { id: "moonbeam", label: "Moonbeam caught", test: (s) => s.locks.orrery },
  { id: "shadow-order", label: "Shadow order", test: (s) => s.flags.mosaicSeen },
  { id: "vault", label: "Lock III open", test: (s) => s.locks.vault },
  { id: "cat-friend", label: "Cat's friend", test: (s) => s.flags.catFed },
  { id: "orchid", label: "Orchid bearer", test: (s) => s.inventory.includes("orchid") },
  { id: "escape", label: "Escaped", test: (s) => Boolean(s.ending) && s.ending !== "trapped" },
];

export function earnedAchievements(state) {
  return ACHIEVEMENTS.filter((a) => a.test(state)).map((a) => a.label);
}

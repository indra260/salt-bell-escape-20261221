// The Moonlit Conservatory at Bramblewick Hall — pure game logic.
// Deterministic: no randomness, no clock reads; the UI owns the timer
// and passes elapsed seconds in. Every action returns a result object
// the renderer turns into message, sound and animation.

export const TITLE = "The Moonlit Conservatory at Bramblewick Hall";
export const TIME_LIMIT = 900; // fifteen minutes of moonlight

export const ITEMS = {
  note:      { name: "Gardener's note",   icon: "✉", blurb: "“Water what thirsts first. The labels remember.”" },
  trowel:    { name: "Brass trowel",      icon: "⚒", blurb: "Heavy, warm, engraved with a fern." },
  can:       { name: "Watering can",      icon: "🫖", blurb: "Copper, dented, thirsty itself." },
  fullCan:   { name: "Full watering can", icon: "💧", blurb: "Rain-barrel water, cold as the moon." },
  tag:       { name: "Copper tag 7",      icon: "🏷", blurb: "Stamped 7. It was hiding in the fern." },
  crank:     { name: "Orrery crank",      icon: "⚙", blurb: "Square socket, walnut handle." },
  seeds:     { name: "Seed packet",       icon: "🌰", blurb: "“Night orchid — sow by moonbeam.”" },
  lens:      { name: "Telescope lens",    icon: "🔭", blurb: "Ground glass, still dewed." },
  honey:     { name: "Honey jar",         icon: "🍯", blurb: "The hive's rent, paid in gold." },
  treat:     { name: "Cat treat",         icon: "🐟", blurb: "Smells of anchovy and destiny." },
  glassKey:  { name: "Glass door key",    icon: "🗝", blurb: "Cut glass; it rings faintly." },
  orchid:    { name: "Night orchid",      icon: "🌸", blurb: "It only blooms for escapees." },
};

export const HOTSPOTS = [
  "door", "keypadCabinet", "orrery", "moonDial", "fern", "orchidPot",
  "herbShelf", "mushroomLog", "wateringCan", "rainBarrel", "pottingBench",
  "seedVault", "fountain", "statue", "telescope", "lantern", "ladder",
  "hangingFern", "sundial", "toolRack", "compostBin", "beehive", "trellis",
  "mosaic", "clock", "desk", "drawer", "coatStand", "cat", "skylightCrank",
  "stoneBench", "birdcage", "globe", "thermometer",
]; // 34 clickable places in one frame

export const CLUES = {
  thirst:   "Water what thirsts first — the labels remember.",
  fernTag:  "Fern label, revealed by water: 7.",
  orchidTag:"Orchid label, behind the bloom: 3.",
  herbTag:  "Herb label, under the rosemary: 9.",
  mushTag:  "Mushroom label, in the log's shadow: 1.",
  keypad:   "Four labels, four digits, in the order thirst taught.",
  telescope:"Through the lens: third quarter, Venus before Mars before Jupiter.",
  moonbeam: "At third quarter the moonbeam crosses the mosaic.",
  mosaic:   "Shadows on the mosaic: fern, bee, moon, drop, star.",
  vault:    "Five levers, five shadows, one order.",
  cat:      "The cat watches the fountain, always the fountain.",
  fountain: "Something glints under the fountain's third ripple.",
  statue:   "The statue's hand is shaped for a trowel.",
  clock:    "The clock stopped at 11:47, mid-tick.",
  desk:     "Desk blotter: a pressed fern, a ring of tea.",
  sundial:  "A sundial indoors: optimism, cast in bronze.",
};

export const KEYPAD_CODE = "7391";
export const PLANET_ORDER = ["venus", "mars", "jupiter"];
export const LEVER_ORDER = ["fern", "bee", "moon", "drop", "star"];
export const MOON_PHASES = ["new", "crescent", "half", "third-quarter", "full"];

export function newGame() {
  return {
    inventory: [],
    clues: [],
    flags: {},
    locks: { cabinet: false, orrery: false, vault: false },
    finds: 0,
    wrong: 0,
    hintsUsed: 0,
    elapsed: 0,
    ending: null,
    message: "The glass door clicks shut behind you. Moonlight, plants, and three locks between you and the night garden.",
  };
}

function gain(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}
function learn(state, clue) {
  if (!state.clues.includes(clue)) state.clues.push(clue);
}
function ok(state, message, extra = {}) {
  state.message = message;
  return { ok: true, message, ...extra };
}
function no(state, message) {
  state.wrong += 1;
  state.message = message;
  return { ok: false, message };
}
function find(state) { state.finds += 1; }

// One entry per hotspot: what examining / using it does right now.
const ACTIONS = {
  stoneBench(s) {
    if (!s.flags.note) {
      s.flags.note = true; gain(s, "note"); learn(s, "thirst"); find(s);
      return ok(s, "Under the bench cushion: the gardener's note. “Water what thirsts first. The labels remember.”", { sound: "paper" });
    }
    return ok(s, "The stone bench is cold enough to keep secrets and sandwiches.");
  },
  coatStand(s) {
    if (!s.flags.trowel) {
      s.flags.trowel = true; gain(s, "trowel"); find(s);
      return ok(s, "A brass trowel hangs where a hat should be. You take it.", { sound: "metal" });
    }
    return ok(s, "Only a scarf remains, smelling of rain and rosemary.");
  },
  wateringCan(s) {
    if (!s.flags.can) {
      s.flags.can = true; gain(s, "can"); find(s);
      return ok(s, "You take the copper watering can. It is empty and judgmental.", { sound: "metal" });
    }
    return ok(s, "The can's twin is painted on the wall. Trompe-l'œil, cheeky.");
  },
  rainBarrel(s) {
    if (s.inventory.includes("can")) {
      s.inventory = s.inventory.filter((i) => i !== "can");
      gain(s, "fullCan"); find(s);
      return ok(s, "You fill the can from the rain barrel. The moon approves, reflected.", { sound: "water" });
    }
    if (s.inventory.includes("fullCan")) return ok(s, "The can is already full; the barrel keeps its counsel.");
    return no(s, "Rainwater, but nothing to carry it in. Find a can first.");
  },
  fern(s) {
    if (s.inventory.includes("fullCan") && !s.flags.fernWatered) {
      s.flags.fernWatered = true; learn(s, "fernTag"); gain(s, "tag"); find(s);
      return ok(s, "The fern unfurls with a sigh. Its label reads 7 — and a copper tag 7 drops into your hand.", { sound: "water" });
    }
    if (s.flags.fernWatered) return ok(s, "The fern, hydrated and smug, shows its label: 7.");
    return no(s, "The fern is curled tight with thirst. It wants water before secrets.");
  },
  orchidPot(s) {
    if (!s.flags.orchidSeen) {
      if (!s.flags.fernWatered) return no(s, "The orchid bloom hides its label; something thirstier comes first.");
      s.flags.orchidSeen = true; learn(s, "orchidTag"); find(s);
      return ok(s, "Behind the night orchid's bloom, a label: 3.", { sound: "chime" });
    }
    if (!s.inventory.includes("orchid") && s.locks.vault) {
      gain(s, "orchid"); find(s);
      return ok(s, "You lift the night orchid, pot and all. It seems to lean toward the door.", { sound: "chime" });
    }
    return ok(s, "The orchid label reads 3. The bloom watches you back.");
  },
  herbShelf(s) {
    if (!s.flags.herbSeen) {
      if (!s.flags.orchidSeen) return no(s, "Rosemary, thyme, secrets — but the order of thirst says not yet.");
      s.flags.herbSeen = true; learn(s, "herbTag"); find(s);
      return ok(s, "Under the rosemary, a label: 9.", { sound: "paper" });
    }
    return ok(s, "Herbs, labelled 9, dreaming of soup.");
  },
  mushroomLog(s) {
    if (!s.flags.mushSeen) {
      if (!s.flags.herbSeen) return no(s, "The mushrooms glow faintly and keep their number to themselves — for now.");
      s.flags.mushSeen = true; learn(s, "mushTag"); learn(s, "keypad"); find(s);
      return ok(s, "In the log's shadow, the last label: 1. Four labels — 7, 3, 9, 1.", { sound: "chime" });
    }
    return ok(s, "Mushroom label: 1. They glow a little brighter, showing off.");
  },
  keypadCabinet(s) {
    if (s.locks.cabinet) return ok(s, "The potting cabinet stands open, smelling of cedar and victory.");
    return ok(s, "A potting cabinet with a four-digit keypad. The labels remember.", { open: "keypad" });
  },
  telescope(s) {
    if (!s.flags.lens) {
      s.flags.lens = true; gain(s, "lens"); find(s);
      return ok(s, "The telescope's lens is loose. You pocket it before it falls.", { sound: "glass" });
    }
    if (!s.flags.skySeen) {
      s.flags.skySeen = true; learn(s, "telescope"); find(s);
      return ok(s, "Lens refitted, you read the sky: third quarter; Venus before Mars before Jupiter.", { sound: "chime" });
    }
    return ok(s, "Third quarter. Venus, Mars, Jupiter. The sky repeats itself politely.");
  },
  orrery(s) {
    if (!s.locks.cabinet) return no(s, "The brass orrery is missing its crank. Something locked holds it.");
    if (s.locks.orrery) return ok(s, "The orrery turns slowly, planets in their appointed order.");
    return ok(s, "The orrery waits: set the moon, then order the planets.", { open: "orrery" });
  },
  moonDial(s) {
    return ok(s, "The moon dial is part of the orrery — turn it there.", { open: "orrery" });
  },
  mosaic(s) {
    if (!s.locks.orrery) return no(s, "A mosaic of fern, bee, moon, drop and star — pretty, but the moonbeam hasn't crossed it yet.");
    if (!s.flags.mosaicSeen) {
      s.flags.mosaicSeen = true; learn(s, "mosaic"); learn(s, "vault"); find(s);
      return ok(s, "Moonbeam shadows fall across the mosaic in order: fern, bee, moon, drop, star.", { sound: "chime" });
    }
    return ok(s, "Fern, bee, moon, drop, star — the shadows keep the order.");
  },
  seedVault(s) {
    if (s.locks.vault) return ok(s, "The seed vault is open and empty of everything but dust and triumph.");
    if (!s.flags.mosaicSeen) return no(s, "Five levers, no order. Pulling blindly would be gardening by lottery.");
    return ok(s, "Five brass levers: fern, bee, moon, drop, star. Pull in shadow order.", { open: "vault" });
  },
  fountain(s) {
    if (!s.flags.treat) {
      s.flags.treat = true; gain(s, "treat"); learn(s, "fountain"); find(s);
      return ok(s, "Under the third ripple: a tin of cat treats, still sealed. The cat knew.", { sound: "water" });
    }
    return ok(s, "The fountain ripples in threes, as fountains here do.");
  },
  cat(s) {
    if (s.inventory.includes("treat") && !s.flags.catFed) {
      s.flags.catFed = true; find(s);
      return ok(s, "You feed the cat. It headbutts your ankle — a contract, signed.", { sound: "purr" });
    }
    if (s.flags.catFed) return ok(s, "The cat follows at a dignified distance, tail up.");
    learn(s, "cat");
    return ok(s, "A conservatory cat. It watches the fountain, always the fountain.");
  },
  beehive(s) {
    if (!s.inventory.includes("honey")) {
      gain(s, "honey"); find(s);
      return ok(s, "A jar of honey sits by the hive, labelled “rent”. You take it.", { sound: "chime" });
    }
    return ok(s, "The bees hum in B-flat. Best not to negotiate twice.");
  },
  statue(s) {
    learn(s, "statue");
    if (s.inventory.includes("trowel") && !s.flags.statueDone) {
      s.flags.statueDone = true; find(s);
      return ok(s, "The trowel fits the statue's hand exactly. Somewhere, a latch sighs open.", { sound: "metal" });
    }
    return ok(s, "A stone gardener, hand outstretched, shaped for a trowel.");
  },
  desk(s) { learn(s, "desk"); return ok(s, "A pressed fern and a ring of tea on the blotter. Someone left in a hurry."); },
  drawer(s) {
    if (!s.flags.drawer) { s.flags.drawer = true; return ok(s, "String, seed twine, and a shopping list that just says “more moon”."); }
    return ok(s, "String and twine. The list still says “more moon”.");
  },
  clock(s) { learn(s, "clock"); return ok(s, "The clock stopped at 11:47, mid-tick, as if listening."); },
  sundial(s) { learn(s, "sundial"); return ok(s, "A sundial indoors. Optimism, cast in bronze."); },
  lantern(s) { return ok(s, "The lantern burns low and blue. It makes the plants look theatrical."); },
  ladder(s) { return ok(s, "A rolling ladder. The top shelf holds only dust in alphabetical order."); },
  hangingFern(s) { return ok(s, "A hanging fern brushes your hair like a green curtain call."); },
  toolRack(s) { return ok(s, "Forks, dibbers, a dibber-fork. The trowel's hook is empty — by your hand."); },
  compostBin(s) { return ok(s, "Compost: warm, earthy, full of future. Nothing to take but the smell."); },
  trellis(s) { return ok(s, "Clematis climbs the trellis in a spiral that almost spells something."); },
  pottingBench(s) { return ok(s, "Pots in sizes from thimble to bucket, each labelled in pencil."); },
  skylightCrank(s) {
    if (s.locks.orrery) return ok(s, "The skylight stands open; the moonbeam does its work below.");
    return no(s, "The skylight crank is geared to the orrery. It won't turn alone.");
  },
  birdcage(s) { return ok(s, "An empty birdcage, door open. The bird made its own escape long ago."); },
  globe(s) { return ok(s, "A globe of the moon, craters labelled in copperplate. No conservatories marked."); },
  thermometer(s) { return ok(s, "18 degrees. Perfect for orchids, adequate for escapees."); },
  door(s) {
    if (!s.inventory.includes("glassKey")) {
      const left = ["cabinet", "orrery", "vault"].filter((l) => !s.locks[l]).length;
      return no(s, `The glass door is locked. ${left} lock${left === 1 ? "" : "s"} still stand between you and the night garden.`);
    }
    return ok(s, "The glass key turns like a note being sung.", { open: "escape" });
  },
};

export function act(state, hotspot) {
  if (state.ending) return no(state, "The story has ended; start again to rewrite it.");
  const fn = ACTIONS[hotspot];
  if (!fn) return no(state, "Nothing there but moonlight.");
  return fn(state);
}

export function tryKeypad(state, code) {
  if (state.locks.cabinet) return ok(state, "Already open.");
  if (code !== KEYPAD_CODE) return no(state, `The keypad buzzes: ${code} is not what the labels remember.`);
  state.locks.cabinet = true; gain(state, "crank"); gain(state, "seeds"); find(state);
  return ok(state, "7391 — the cabinet opens: an orrery crank and a packet of night-orchid seeds.", { sound: "unlock" });
}

export function tryOrrery(state, phase, planets) {
  if (!state.locks.cabinet) return no(state, "No crank, no orrery.");
  if (state.locks.orrery) return ok(state, "The orrery already turns true.");
  if (phase !== "third-quarter") return no(state, `The moon dial settles on ${phase}; the skylight stays shut. The telescope knew better.`);
  if (planets.join(",") !== PLANET_ORDER.join(",")) return no(state, "The planets clank out of order and reset. Venus before Mars before Jupiter.");
  state.locks.orrery = true; learn(state, "moonbeam"); find(state);
  return ok(state, "Third quarter, planets in order — the skylight opens and a moonbeam crosses the mosaic.", { sound: "unlock" });
}

export function tryLevers(state, sequence) {
  if (!state.flags.mosaicSeen) return no(state, "You don't know the shadow order yet.");
  if (state.locks.vault) return ok(state, "The vault is already open.");
  if (sequence.join(",") !== LEVER_ORDER.join(",")) return no(state, "The levers spring back with a disappointed clunk. Fern, bee, moon, drop, star.");
  state.locks.vault = true; gain(state, "glassKey"); find(state);
  return ok(state, "Fern, bee, moon, drop, star — the seed vault opens on a glass door key.", { sound: "unlock" });
}

export function escape(state) {
  if (!state.inventory.includes("glassKey")) return no(state, "No key, no garden.");
  const withOrchid = state.inventory.includes("orchid");
  const withCat = Boolean(state.flags.catFed);
  state.ending = withOrchid && withCat ? "keeper" : withOrchid ? "orchid" : withCat ? "cat" : "dawn";
  const text = {
    keeper: "You step into the night garden with the orchid in your arms and the cat at your heels. Bramblewick Hall appoints you, silently, its new keeper.",
    orchid: "You escape with the night orchid blooming against the moon. Somewhere behind you, a cat pretends not to care.",
    cat: "You slip into the garden, the cat flowing after you like a second shadow. The conservatory keeps its orchid; you keep the cat.",
    dawn: "The glass key sings, the door opens, and you walk out into the blue hour before dawn. Free, and only slightly covered in fern.",
  }[state.ending];
  return ok(state, text, { sound: "win" });
}

export function tick(state, seconds) {
  state.elapsed = seconds;
  if (seconds >= TIME_LIMIT && !state.ending) {
    state.ending = "trapped";
    state.message = "The moon sets, the lantern dies, and the conservatory keeps you until morning — with the plants, who are kind about it.";
    return { ok: false, message: state.message, timeout: true };
  }
  return { ok: true, message: state.message };
}

export function hint(state) {
  state.hintsUsed += 1;
  const steps = [
    [!state.flags.note, "Check the stone bench cushion."],
    [!state.flags.can, "Take the watering can by the potting bench."],
    [!state.inventory.includes("fullCan") && !state.flags.fernWatered, "Fill the can at the rain barrel."],
    [!state.flags.fernWatered, "Water the thirsty fern."],
    [!state.flags.orchidSeen, "Look behind the orchid bloom."],
    [!state.flags.herbSeen, "Check under the rosemary on the herb shelf."],
    [!state.flags.mushSeen, "The mushroom log hides the last label."],
    [!state.locks.cabinet, "Four labels make the keypad code, in thirst order."],
    [!state.flags.skySeen, "Use the telescope; note the phase and planet order."],
    [!state.locks.orrery, "Crank the orrery: third quarter, Venus, Mars, Jupiter."],
    [!state.flags.mosaicSeen, "Follow the moonbeam to the mosaic floor."],
    [!state.locks.vault, "Pull the vault levers in shadow order."],
    [!state.inventory.includes("glassKey"), "The vault holds the glass key."],
    [true, "Take the orchid, feed the cat, then open the glass door."],
  ];
  const next = steps.find(([cond]) => cond);
  return next ? next[1] : "Open the glass door.";
}

export function progress(state) {
  return {
    finds: state.finds,
    locksOpen: Object.values(state.locks).filter(Boolean).length,
    clues: state.clues.length,
    inventory: state.inventory.length,
    wrong: state.wrong,
  };
}

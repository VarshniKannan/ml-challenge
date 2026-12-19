// Every design option the app can draw, with:
//   aff  = how much each style personality likes it
//   occ  = bonus/penalty per occasion
//   clim = bonus/penalty per climate
//   cut  = bonus/penalty per cut
//   why  = the reason shown in "Why this design"

export const GARMENTS = {
  pullover: {
    label: 'Pullover',
    aff: { natural: 2, classic: 2, polished: 2, dramatic: 1, creative: 2, street: 1, romantic: 1 },
    occ: { festive: 2, casual: 1, date: 1 },
    clim: { mild: -1, cold: 2 },
    why: 'an easy, cosy pullover',
  },
  cardigan: {
    label: 'Cardigan',
    aff: { romantic: 3, classic: 2, natural: 1, creative: 1, polished: 1 },
    occ: { office: 1, date: 1, lounge: 1 },
    clim: { mild: 2 },
    why: 'a cardigan that layers over anything',
  },
  hoodie: {
    label: 'Hoodie',
    aff: { street: 4, natural: 3 },
    occ: { lounge: 3, casual: 1, office: -3, date: -2, festive: -1 },
    clim: { mild: 1, cold: 1 },
    why: 'a hoodie, because comfort comes first',
  },
  quarterzip: {
    label: 'Quarter-zip',
    aff: { polished: 2, classic: 2, street: 1, natural: 1 },
    occ: { office: 2, casual: 1, lounge: -1 },
    clim: {},
    why: 'a smart-casual quarter-zip',
  },
  vest: {
    label: 'Sweater vest',
    aff: { classic: 3, polished: 1, creative: 1 },
    occ: { office: 2, lounge: -2, festive: -1 },
    clim: { mild: 2, cold: -3 },
    why: 'a sweater vest over a crisp shirt',
  },
};

// Which necklines each garment can have.
export const NECKLINES_FOR = {
  pullover: ['crew', 'v', 'turtle', 'mock', 'polo'],
  cardigan: ['v', 'crew'],
  hoodie: ['hood'],
  quarterzip: ['zip'],
  vest: ['v'],
};

export const NECKLINES = {
  crew: { label: 'Crew neck', aff: { natural: 2, creative: 2, street: 2, romantic: 1, dramatic: 1, classic: 1 }, occ: { festive: 1 }, clim: {}, why: 'a relaxed crew neck' },
  v: { label: 'V-neck', aff: { classic: 2, polished: 1, romantic: 2, natural: 1 }, occ: { office: 1 }, clim: {}, why: 'a flattering V-neck' },
  turtle: { label: 'Turtleneck', aff: { polished: 3, dramatic: 2, natural: 1 }, occ: { date: 1 }, clim: { mild: -4, cold: 2 }, why: 'a turtleneck for quiet elegance' },
  mock: { label: 'Mock neck', aff: { polished: 2, dramatic: 1, street: 1 }, occ: {}, clim: { mild: -1 }, why: 'a clean mock neck' },
  polo: { label: 'Polo collar', aff: { classic: 2, polished: 2, creative: 1 }, occ: { office: 1 }, clim: {}, why: 'a knit polo collar' },
  hood: { label: 'Hood', aff: {}, occ: {}, clim: {}, why: 'a hood' },
  zip: { label: 'Zip collar', aff: {}, occ: {}, clim: {}, why: 'a zip-up collar' },
};

export const SLEEVES = {
  full: { label: 'Full sleeves', aff: { natural: 1, classic: 1, polished: 1, dramatic: 1, street: 1, creative: 1, romantic: 1 }, clim: { cold: 1 }, cut: {}, why: 'full sleeves' },
  balloon: { label: 'Balloon sleeves', aff: { romantic: 3, creative: 2 }, clim: {}, cut: { mens: -4, unisex: -1 }, why: 'puffy balloon sleeves' },
  half: { label: 'Half sleeves', aff: { street: 1, polished: 1 }, clim: { mild: 3, cold: -4 }, cut: {}, why: 'half sleeves for warmer days' },
  none: { label: 'Sleeveless', aff: {}, clim: {}, cut: {}, why: 'no sleeves' },
};

export const FITS = {
  fitted: { label: 'Fitted', aff: { polished: 3, dramatic: 2, classic: 1 }, why: 'a sleek fitted shape' },
  regular: { label: 'Regular', aff: { classic: 2, natural: 1, romantic: 1, polished: 1 }, why: 'a regular fit' },
  oversized: { label: 'Oversized', aff: { natural: 3, street: 3, creative: 2, romantic: 1 }, occ: { lounge: 2 }, why: 'an oversized, slouchy fit' },
};

export const LENGTHS = {
  cropped: { label: 'Cropped', aff: { romantic: 2, creative: 1, street: 1, dramatic: 1 }, cut: { mens: -6, unisex: -2 }, why: 'a cropped length' },
  regular: { label: 'Regular', aff: { classic: 2, polished: 1, natural: 1, street: 1, romantic: 1, creative: 1, dramatic: 1 }, cut: {}, why: 'a regular length' },
  long: { label: 'Long-line', aff: { natural: 2, polished: 1, dramatic: 1 }, occ: { lounge: 1 }, cut: {}, why: 'a long, cosy length' },
};

export const TEXTURES = {
  plain: { label: 'Fine knit', aff: { polished: 2, street: 2, dramatic: 1 }, clim: { mild: 1 }, why: 'a smooth fine knit' },
  rib: { label: 'Ribbed', aff: { polished: 2, classic: 1, dramatic: 1 }, clim: {}, why: 'a neat ribbed knit' },
  cable: { label: 'Cable knit', aff: { classic: 3, natural: 2, romantic: 1 }, clim: { mild: -1, cold: 1 }, why: 'a classic cable knit' },
  chunky: { label: 'Chunky knit', aff: { natural: 3, romantic: 2, creative: 1 }, clim: { mild: -3, cold: 2 }, why: 'a chunky, cosy knit' },
  waffle: { label: 'Waffle knit', aff: { natural: 2, street: 1 }, clim: {}, why: 'a relaxed waffle knit' },
};

// busy = a pattern that already makes a statement (the "one hero piece" rule)
export const PATTERNS = {
  solid: { label: 'Solid', aff: { polished: 3, natural: 2, dramatic: 1, street: 1, classic: 1 }, occ: { office: 1, lounge: 1 }, why: 'a clean solid colour that lets the knit shine' },
  breton: { label: 'Breton stripes', aff: { classic: 2, polished: 1, natural: 1 }, occ: { office: 1 }, why: 'thin Breton stripes, effortless and timeless' },
  stripes: { label: 'Stripes', aff: { natural: 1, street: 2, creative: 1, classic: 1 }, occ: { lounge: 1 }, why: 'easy-going stripes' },
  colorblock: { label: 'Colour block', aff: { street: 3, creative: 2, natural: 1 }, why: 'bold colour blocks across the chest' },
  chevron: { label: 'Waves', aff: { creative: 2, natural: 1, romantic: 1 }, why: 'calm, flowing waves' },
  argyle: { label: 'Argyle', aff: { classic: 3, creative: 1 }, busy: true, occ: { office: 1 }, why: 'heritage argyle diamonds' },
  checker: { label: 'Checkerboard', aff: { dramatic: 2, creative: 2, street: 1 }, busy: true, occ: { office: -2 }, why: 'a graphic checkerboard' },
  hearts: { label: 'Hearts', aff: { romantic: 3 }, busy: true, occ: { date: 1, office: -2 }, why: 'little hearts, because they’re all heart' },
  daisies: { label: 'Daisies', aff: { romantic: 2, creative: 1, natural: 1 }, busy: true, occ: { office: -2 }, why: 'cheerful daisies' },
  fairisle: { label: 'Fair Isle band', aff: { classic: 2, natural: 2, romantic: 1 }, busy: true, occ: { festive: 4 }, why: 'a festive Fair Isle band' },
  granny: { label: 'Crochet squares', aff: { creative: 3, romantic: 1, natural: 1 }, busy: true, occ: { office: -3 }, clim: { mild: 2, cold: -1 }, why: 'handmade crochet granny squares' },
  clouds: { label: 'Clouds', aff: { romantic: 1, creative: 2, street: 1 }, why: 'dreamy clouds' },
  ombre: { label: 'Ombré fade', aff: { dramatic: 2, polished: 1, creative: 1 }, occ: { date: 1 }, why: 'a moody ombré fade' },
  tipped: { label: 'Cricket trim', aff: { classic: 3, polished: 1, street: 1 }, occ: { office: 1 }, why: 'sporty striped trims, cricket-sweater style' },
};

export const BUTTONS = {
  round: { label: 'Classic round', aff: { classic: 1, natural: 1, polished: 1, street: 1 } },
  wood: { label: 'Wooden', aff: { natural: 3, romantic: 1, creative: 1 } },
  gold: { label: 'Gold', aff: { polished: 3, classic: 2, dramatic: 2 } },
  pearl: { label: 'Pearl', aff: { romantic: 3, polished: 1 } },
  heart: { label: 'Hearts', aff: { romantic: 2, creative: 2 } },
};

// Combinations that don't work together.
export const PATTERN_NOT_ON = {
  granny: ['hoodie', 'quarterzip'],
  fairisle: [],
};
export const TEXTURE_NOT_ON = {
  hoodie: ['cable', 'chunky', 'rib'],
};

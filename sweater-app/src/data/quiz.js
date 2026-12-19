// The quiz. Each answer adds points:
//   s = style personality points, m = colour mood points.
// Some answers set a value instead (occasion, climate, cut, size).
// Every question has a quiet / introvert-friendly answer.

export const QUESTIONS = [
  {
    id: 'vibe',
    type: 'single',
    title: 'Which line sounds most like them?',
    hint: 'Go with your gut, the one that made you go “omg that’s so them”.',
    options: [
      { id: 'cozy', label: 'Would choose a cozy day in over literally anything', s: { natural: 3 }, m: { calm: 1, grounded: 2 } },
      { id: 'signature', label: 'Has a signature look and sticks to it', s: { classic: 3 }, m: { trust: 2, grounded: 1 } },
      { id: 'black', label: 'Has a strict black-and-neutrals dress code', s: { polished: 2, dramatic: 1 }, m: { elegant: 3 } },
      { id: 'romanticise', label: 'Will romanticise even the most ordinary errands', s: { romantic: 3 }, m: { kind: 2, dreamy: 1 } },
      { id: 'weather', label: 'Dresses like the weather is a suggestion', s: { dramatic: 3 }, m: { passion: 2, elegant: 1 } },
      { id: 'twice', label: 'Never wears an outfit the same way twice', s: { creative: 3 }, m: { cheer: 1, dreamy: 2 } },
      { id: 'hoodie', label: 'Thinks a hoodie and good sneakers solve most problems', s: { street: 3 }, m: { social: 1, quiet: 1 } },
    ],
  },
  {
    id: 'effort',
    type: 'single',
    title: 'How much effort goes into their outfits?',
    options: [
      { id: 'throw', label: 'Just throws something comfy on', emoji: '🛋️', s: { natural: 2, street: 2 } },
      { id: 'neat', label: 'Likes to look neat and tidy', emoji: '👔', s: { classic: 2, polished: 1 } },
      { id: 'together', label: 'Always looks put-together', emoji: '✨', s: { polished: 3, classic: 1 } },
      { id: 'art', label: 'Fashion is their art form', emoji: '🎨', s: { creative: 2, dramatic: 2 } },
    ],
  },
  {
    id: 'palette',
    type: 'swatch',
    title: 'Which palette feels most like them?',
    options: [
      { id: 'neutrals', label: 'Timeless neutrals', swatch: ['navy', 'cream', 'grey', 'black', 'burgundy'], s: { classic: 3 }, m: { trust: 1, elegant: 1 } },
      { id: 'nature', label: 'Colours of nature', swatch: ['sage', 'rust', 'oatmeal', 'olive', 'denim'], s: { natural: 3 }, m: { calm: 2 } },
      { id: 'contrast', label: 'High contrast', swatch: ['black', 'red', 'white', 'hotpink', 'cobalt'], s: { dramatic: 3 }, m: { passion: 2 } },
      { id: 'mix', label: 'Unexpected mixes', swatch: ['mustard', 'teal', 'plum', 'tomato', 'cream'], s: { creative: 3 }, m: { cheer: 1, dreamy: 1 } },
      { id: 'pastel', label: 'Soft pastels', swatch: ['blush', 'lilac', 'cream', 'sky', 'butter'], s: { romantic: 3 }, m: { kind: 2 } },
      { id: 'pop', label: 'Light neutrals + one pop', swatch: ['camel', 'cream', 'white', 'taupe', 'cobalt'], s: { polished: 3 }, m: { fresh: 2 } },
      { id: 'street', label: 'Washed greys + bold blocks', swatch: ['grey', 'black', 'orange', 'olive', 'white'], s: { street: 3 }, m: { social: 1, quiet: 1 } },
    ],
  },
  {
    id: 'group',
    type: 'single',
    title: 'In a group, they’re the one who…',
    options: [
      { id: 'laugh', label: 'Makes everyone laugh', emoji: '😂', m: { cheer: 3, social: 1 }, s: { creative: 1, street: 1 } },
      { id: 'charge', label: 'Takes charge', emoji: '🦁', m: { passion: 3, elegant: 1 }, s: { dramatic: 1, polished: 1 } },
      { id: 'secrets', label: 'Everyone trusts with their secrets', emoji: '🤫', m: { trust: 3, kind: 1 }, s: { classic: 1 } },
      { id: 'care', label: 'Quietly takes care of everyone', emoji: '🫶', m: { kind: 3, calm: 1 }, s: { romantic: 1, natural: 1 } },
      { id: 'world', label: 'Is happily lost in their own world', emoji: '🌙', m: { dreamy: 3, quiet: 1 }, s: { creative: 1 } },
      { id: 'grounded', label: 'Keeps everyone grounded', emoji: '🌳', m: { grounded: 3, calm: 1 }, s: { natural: 1, classic: 1 } },
    ],
  },
  {
    id: 'weekend',
    type: 'single',
    title: 'Their perfect weekend?',
    options: [
      { id: 'party', label: 'Out with friends, the louder the better', emoji: '🎉', m: { social: 3, passion: 1 }, s: { street: 1, dramatic: 1 } },
      { id: 'hike', label: 'A long walk in nature', emoji: '🌲', m: { calm: 3, grounded: 1 }, s: { natural: 2 } },
      { id: 'make', label: 'Making something: art, music, crafts', emoji: '🎨', m: { dreamy: 2, cheer: 1 }, s: { creative: 2 } },
      { id: 'book', label: 'A cozy day in with a book', emoji: '📖', m: { quiet: 2, calm: 1 }, s: { natural: 1, romantic: 1 } },
      { id: 'cafe', label: 'Café hopping and window shopping', emoji: '☕', m: { fresh: 2, grounded: 1 }, s: { polished: 1, romantic: 1 } },
      { id: 'games', label: 'Gaming or an anime marathon', emoji: '🎮', m: { dreamy: 1, quiet: 1, social: 1 }, s: { street: 2 } },
    ],
  },
  {
    id: 'word',
    type: 'single',
    title: 'Pick one word for them',
    options: [
      { id: 'bold', label: 'Bold', m: { passion: 2 }, s: { dramatic: 2 } },
      { id: 'calm', label: 'Calm', m: { calm: 2, trust: 1 }, s: { natural: 1, polished: 1 } },
      { id: 'sweet', label: 'Sweet', m: { kind: 2 }, s: { romantic: 2 } },
      { id: 'classy', label: 'Classy', m: { elegant: 2 }, s: { polished: 1, classic: 1 } },
      { id: 'chill', label: 'Chill', m: { quiet: 1, calm: 1 }, s: { street: 1, natural: 1 } },
      { id: 'quirky', label: 'Quirky', m: { cheer: 1, dreamy: 1 }, s: { creative: 2 } },
      { id: 'mysterious', label: 'Mysterious', m: { elegant: 1, dreamy: 1 }, s: { dramatic: 1, polished: 1 } },
      { id: 'sunny', label: 'Sunny', m: { cheer: 2, social: 1 }, s: { creative: 1 } },
    ],
  },
  {
    id: 'occasion',
    type: 'single',
    title: 'Where will they wear it most?',
    options: [
      { id: 'office', label: 'Office or college', emoji: '💼', set: { occasion: 'office' } },
      { id: 'casual', label: 'Everyday, out and about', emoji: '🚶', set: { occasion: 'casual' } },
      { id: 'date', label: 'Dates and going out', emoji: '🍷', set: { occasion: 'date' } },
      { id: 'festive', label: 'Holidays and festive days', emoji: '🎄', set: { occasion: 'festive' } },
      { id: 'lounge', label: 'Lounging at home', emoji: '🛋️', set: { occasion: 'lounge' } },
    ],
  },
  {
    id: 'climate',
    type: 'single',
    title: 'How cold does it get where they live?',
    options: [
      { id: 'mild', label: 'Barely cold, a light layer is enough', emoji: '🌤️', set: { climate: 'mild' } },
      { id: 'cool', label: 'Chilly mornings and evenings', emoji: '🍂', set: { climate: 'cool' } },
      { id: 'cold', label: 'Properly freezing', emoji: '❄️', set: { climate: 'cold' } },
    ],
  },
  {
    id: 'cut',
    type: 'fit',
    title: 'Which cut and size?',
    hint: 'Anyone can wear any cut. This only changes the starting shape.',
  },
  {
    id: 'personal',
    type: 'personal',
    title: 'Add a personal touch?',
    hint: 'Pick any, or skip.',
  },
];

export const CUTS = [
  { id: 'womens', label: 'Women’s cut' },
  { id: 'mens', label: 'Men’s cut' },
  { id: 'unisex', label: 'Unisex' },
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const PET_FURS = [
  { id: 'cream', label: 'Cream', hex: '#EBDDC3' },
  { id: 'golden', label: 'Golden', hex: '#D9A35B' },
  { id: 'brown', label: 'Brown', hex: '#7A5038' },
  { id: 'black', label: 'Black', hex: '#2A2522' },
  { id: 'white', label: 'White', hex: '#F7F5F0' },
  { id: 'grey', label: 'Grey', hex: '#9C9A98' },
  { id: 'ginger', label: 'Ginger', hex: '#D9783A' },
];

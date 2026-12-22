// Sample content. The college, village, cafés and people are made up.
const COLLEGE = { name: 'Vellamalai College', hostel: 'Nila Hostel', village: 'Vellamalai village' };
const FEE = 15;          // one flat fee per delivery, paid to the student partner
const USUAL_FEE = 15;    // what each extra café would add if it were its own trip

// diet: v = veg, e = egg, n = non-veg. kind: main, snack, sweet, drink
const CAFES = [
  { id: 'amma', name: 'Amma Mess', about: 'Biryani, meals, curd rice', img: 'curry_rice', km: 1.2, slots: 9, cap: 40, items: [
    { id: 'biryani', name: 'Chicken biryani', price: 130, img: 'curry_rice', diet: 'n', kind: 'main', tags: ['spicy', 'filling'] },
    { id: 'eggrice', name: 'Egg curry with rice', price: 90, img: 'pot_of_food', diet: 'e', kind: 'main', tags: ['spicy', 'filling'] },
    { id: 'meals', name: 'Veg meals box', price: 80, img: 'bento_box', diet: 'v', kind: 'main', tags: ['filling'] },
    { id: 'curd', name: 'Curd rice', price: 45, img: 'cooked_rice', diet: 'v', kind: 'main', tags: ['light'] } ] },
  { id: 'paro', name: 'Parotta Junction', about: 'Parotta, rolls, fried rice', img: 'stuffed_flatbread', km: 1.6, slots: 22, cap: 50, items: [
    { id: 'kothu', name: 'Egg kothu parotta', price: 85, img: 'shallow_pan_of_food', diet: 'e', kind: 'main', tags: ['spicy', 'filling'] },
    { id: 'roll', name: 'Chicken roll', price: 75, img: 'stuffed_flatbread', diet: 'n', kind: 'main', tags: ['spicy', 'light'] },
    { id: 'friedrice', name: 'Egg fried rice', price: 80, img: 'takeout_box', diet: 'e', kind: 'main', tags: ['filling'] },
    { id: 'noodles', name: 'Veg noodles', price: 70, img: 'steaming_bowl', diet: 'v', kind: 'main', tags: ['spicy', 'filling'] },
    { id: 'parotta', name: 'Parotta with veg salna', price: 50, img: 'flatbread', diet: 'v', kind: 'main', tags: ['spicy', 'filling'] } ] },
  { id: 'chai', name: 'Chai Adda', about: 'Puffs, bonda, cold coffee', img: 'teacup_without_handle', km: 0.8, slots: 31, cap: 60, items: [
    { id: 'coffee', name: 'Cold coffee', price: 40, img: 'cup_with_straw', diet: 'v', kind: 'drink', tags: ['sweet', 'light'] },
    { id: 'puff', name: 'Veg puff', price: 20, img: 'croissant', diet: 'v', kind: 'snack', tags: ['light'] },
    { id: 'bonda', name: 'Bonda, 3 pieces', price: 25, img: 'falafel', diet: 'v', kind: 'snack', tags: ['spicy', 'light'] },
    { id: 'fries', name: 'Masala fries', price: 50, img: 'french_fries', diet: 'v', kind: 'snack', tags: ['spicy'] } ] },
  { id: 'bake', name: 'Bake House', about: 'Cakes, pancakes, ice cream', img: 'shortcake', km: 2.1, slots: 7, cap: 20, items: [
    { id: 'slice', name: 'Strawberry cake slice', price: 45, img: 'shortcake', diet: 'e', kind: 'sweet', tags: ['sweet', 'light'] },
    { id: 'pancake', name: 'Banana pancakes', price: 60, img: 'pancakes', diet: 'e', kind: 'sweet', tags: ['sweet', 'filling'] },
    { id: 'ice', name: 'Ice cream cup', price: 40, img: 'ice_cream', diet: 'v', kind: 'sweet', tags: ['sweet', 'light'] } ] },
  { id: 'juice', name: 'Juice Corner', about: 'Fresh juice, lime soda', img: 'tropical_drink', km: 1.1, slots: 0, cap: 25, items: [
    { id: 'orange', name: 'Orange juice', price: 35, img: 'tangerine', diet: 'v', kind: 'drink', tags: ['light'] },
    { id: 'lime', name: 'Lime soda', price: 20, img: 'lemon', diet: 'v', kind: 'drink', tags: ['light'] } ] },
];

const STORE = { id: 'store', name: 'Hostel essentials', items: [
  { id: 'pads', name: 'Sanitary napkins, 8', price: 45, img: 'package' },
  { id: 'soap', name: 'Bath soap', price: 35, img: 'soap' },
  { id: 'shampoo', name: 'Shampoo, 80 ml', price: 60, img: 'lotion_bottle' },
  { id: 'brush', name: 'Toothbrush', price: 25, img: 'toothbrush' },
  { id: 'book', name: 'Ruled notebook', price: 40, img: 'ledger' },
  { id: 'choc', name: 'Chocolate bar', price: 40, img: 'chocolate_bar' } ] };

const CAKES = [
  { id: 'truffle', name: 'Birthday cake, 1 kg', price: 735, img: 'birthday_cake' },
  { id: 'forest', name: 'Strawberry cake, 750 g', price: 585, img: 'shortcake' },
  { id: 'biryanipot', name: 'Biryani pot for 6', price: 660, img: 'pot_of_food', cafe: 'amma' },
];

const FRIENDS = ['Meera', 'Divya', 'Sana', 'Kavya', 'Anu', 'Ritu', 'Pooja'];

const DEALS = [
  { id: 'd1', cafe: 'chai', name: 'Veg puffs', img: 'croissant', type: 'b1g1', was: 40, now: 20, left: 6 },
  { id: 'd2', cafe: 'amma', name: 'Chicken biryani', img: 'curry_rice', type: 'off', was: 130, now: 75, left: 4 },
  { id: 'd3', cafe: 'bake', name: 'Strawberry cake slices', img: 'shortcake', type: 'b1g1', was: 90, now: 45, left: 3 },
  { id: 'd4', cafe: 'paro', name: 'Parotta with veg salna', img: 'flatbread', type: 'off', was: 50, now: 25, left: 8 },
];

const SHIFTS = [
  { id: 's5', label: '5 to 6 pm', need: 3, have: 3 },
  { id: 's6', label: '6 to 7 pm', need: 4, have: 2 },
  { id: 's7', label: '7 to 8 pm', need: 6, have: 3 },
  { id: 's8', label: '8 to 9 pm', need: 5, have: 3 },
  { id: 's9', label: '9 to 10 pm', need: 2, have: 1, note: 'Last run, closing-time deals' },
];

const WEEKS = [18, 34, 47, 52, 66, 79];   // Friday orders over the six-week trial (sums to 296)
const ZONE_GOAL = 300;

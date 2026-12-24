'use strict';
// Profile levels. Each level switches on a set of features; parents can override single features.
const LEVELS = ['little', 'starter', 'explorer', 'merchant', 'tycoon'];   // v37: Little one (3-5) first
const FEATS = ['coupons', 'sum', 'change', 'pct', 'profit', 'profitQ', 'fee', 'exch', 'goal', 'event', 'pic',
  'cpu', 'late', 'invoice', 'report', 'lowstock', 'plan',
  'jars', 'split', 'interest', 'honest', 'complain', 'ledger', 'quests', 'discdec', 'dplan', 'room', 'idel', 'vips', 'pets', 'autofill', 'staff', 'ads', 'loan', 'lounge', 'lgearly'];
const PRESET = {
  little: ['room', 'pets'],                                       // v37: no money, no numbers, no reading (tod.js)
  starter: ['pic', 'cpu', 'report', 'jars', 'quests', 'autofill', 'room', 'vips', 'pets', 'lounge'],
  explorer: ['coupons', 'sum', 'change', 'cpu', 'late', 'report', 'lowstock', 'jars', 'split', 'honest', 'quests', 'room', 'vips', 'pets', 'idel', 'lounge'],
  merchant: ['coupons', 'sum', 'change', 'pct', 'profit', 'cpu', 'late', 'report', 'lowstock', 'plan', 'jars', 'split', 'honest', 'complain', 'ledger', 'quests', 'discdec', 'dplan', 'room', 'vips', 'pets', 'idel', 'staff', 'ads', 'lounge'],
  tycoon: ['coupons', 'sum', 'change', 'pct', 'profit', 'profitQ', 'fee', 'exch', 'goal', 'event', 'cpu', 'late', 'invoice', 'report', 'lowstock', 'plan',
    'jars', 'split', 'interest', 'honest', 'complain', 'ledger', 'quests', 'discdec', 'dplan', 'room', 'idel', 'vips', 'pets', 'staff', 'ads', 'loan', 'lounge']
};
// Robot (CPU) customers: balance per profile level. v = visits per customer per day [min, max], cap = robot orders
// per shop per day, k = price sensitivity, drift = daily market change, busy = waiting robot orders before new ones leave,
// late = [hours, stars lost] (only with the 'late' feature).
const CPU_LV = {
  starter: { max: 3, v: [1, 1], cap: 3, k: 0.3, drift: 0, busy: 0, late: [] },
  explorer: { max: 6, v: [1, 2], cap: 6, k: 0.6, drift: 0, busy: 0, late: [[48, 1]] },
  merchant: { max: 12, v: [1, 3], cap: 10, k: 1.0, drift: 0, busy: 20, late: [[24, 1], [48, 2]] },
  tycoon: { max: 12, v: [2, 4], cap: 14, k: 1.3, drift: 0.1, busy: 20, late: [[24, 1], [48, 2]] }
};
const LOST_E = { stock: '🚫', price: '💸', budget: '👛', closed: '🔒', busy: '⏳', stars: '⭐', look: '👀', wait: '😠' };
const EVENTS = [{ id: 'sale', m: 1.3, e: '🎉' }, { id: 'rain', m: 0.7, e: '🌧️' }, { id: 'holiday', m: 1.5, e: '🎈' }];

// Game catalogs. Prices are in USD (shown in each kid's currency).
// Hidden market price per category (USD). Customers' budgets and the price meter compare with it.
const MKT = { toys: 8, books: 6, clothes: 12, food: 2, art: 5, games: 15, other: 5, cold: 3, elec: 40, lux: 90 };   // v35: cold food, electronics (the dearest), luxuries (no top price)
const CATS = [['toys', '🧸'], ['books', '📚'], ['clothes', '👕'], ['food', '🍪'], ['art', '🎨'], ['games', '🎮'], ['cold', '🧊'], ['elec', '📱'], ['lux', '💎'], ['other', '✨']];
/* v35: cold food stays in the fridge; electronics can come with a paid warranty (WAR: its share of the price, the chance a customer takes it,
   the chance it comes back for a repair, the days until then); luxuries have no top price: only rich customers buy them, fewer as the price climbs */
const WAR = { pct: 10, take: .6, claim: .12, days: 2 }, LUX = { rich: .3, corner: .25, stars: .1 };
const DISCS = [0, 10, 20, 30, 50];
const PERS = ['generous', 'regular', 'picky'];
const HATS = ['', '🎩', '👑', '🧢', '🎀', '🤠', '🎧', '🎓'];
const BGS = ['#F87171', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6', '#94A3B8'];
const NAMES = {
  en: ['Sam', 'Mia', 'Leo', 'Zoe', 'Max', 'Ava', 'Noah', 'Lily'],
  ar: ['سامي', 'ميا', 'ليث', 'زينة', 'ياسين', 'آية', 'عمر', 'لينا']
};
const nameSex = n => { for (const k in NAMES) { const i = NAMES[k].indexOf(n); if (i >= 0) return i % 2 ? 'f' : 'm'; } return ''; };      // v49: the ready names go boy, girl, boy, girl...
const ST = ['ordered', 'packed', 'shipped', 'delivered'];
const ST_ICON = { ordered: 'cart', packed: 'box', shipped: 'truck', delivered: 'check' };

// Shop themes unlock with the shop level.
const SKINS = [['default', 1, '🏪'], ['ocean', 2, '🌊'], ['candy', 3, '🍭'], ['winter', 4, '❄️'], ['space', 5, '🚀'], ['pirate', 6, '🏴‍☠️'], ['arcade', 7, '🕹️'], ['jungle', 8, '🌴'], ['souk', 9, '🏮'], ['sunset', 10, '🌅']];

const SLOTS = ['sign', 'poster', 'counter', 'pet', 'cage', 'aqua', 'plant'];
// walk-in room: [id, price in USD, level needed]
const ROOM_WALLS = [['paint', 0, 1], ['stripes', 4, 1], ['dots', 4, 2], ['bricks', 6, 3], ['panels', 6, 3], ['tiles', 8, 4]];
const ROOM_FLOORS = [['wood', 0, 1], ['checker', 4, 1], ['tiles', 5, 2], ['stone', 7, 3], ['marble', 10, 4]];
// v12: the carpet is a rug laid on any floor; bought once (old 'carpet' floor owners keep it), then any colour is free
const RUG = [5, 2], ROOM_RUGS = ['#C0392B', '#2563EB', '#16A34A', '#7C3AED', '#F59E0B', '#DB2777', '#0F766E', '#7C4A1E'];
/* v23: the lower wall band (both walls): [id, price in USD, level]; the carpets: [id, shape (o round, e oval, r rectangle), width, depth (m), pattern, price, level].
   The carpet colour stays free; the patterns are painted in it. 'oval' is the old carpet (bought once since v12). */
const DADOS = [['zel_b', 11, 1], ['zel_g', 11, 1], ['mosaic', 9, 1], ['stripes', 4.5, 1], ['wood', 6.5, 1], ['marble', 15, 30]];
const RUGK = [['oval', 'e', 3, 2.1, 'plain', 0, 1], ['round_s', 'o', 1.6, 1.6, 'rings', 3, 1], ['stripes_m', 'r', 2.6, 1.7, 'stripes', 5, 1], ['kilim_m', 'r', 2.6, 1.7, 'kilim', 6, 1],
  ['round_l', 'o', 3, 3, 'rings', 8, 1], ['kilim_l', 'r', 4.4, 2.8, 'kilim', 10, 25]];
/* v23: furniture the kid buys and places with Arrange: [id, emoji, price in USD, level, product places]. The pet corner has no places. */
const FURN = [['side2', '🗄️', 15, 10, 6], ['basket', '🧺', 6, 10, 4], ['island', '🛒', 30, 15, 12], ['fridge', '🧊', 26, 20, 9], ['stand', '🍎', 18, 25, 6], ['luxc', '💎', 60, 30, 4],
  ['counter2', '🧾', 37, 20, 0], ['dogh', '🏠', 13, 40, 0], ['cattw', '🐈', 11, 40, 0], ['play', '🛝', 18, 40, 0]];
const FURN_PET = ['dogh', 'cattw', 'play'];
/* v23: the shop room grows when the kid buys it (it grew by itself with the shop tier in v19-v22): [size, price in USD, level] */
const ROOM_SZ = [[1, 20, 5], [2, 40, 8]];
/* v24 (feature 'staff', Merchant and Tycoon): helpers [id, job, level, wage in USD a day], warehouse racks, the bigger warehouse,
   the bigger truck, and the weekly bills (rent by room size, electricity) */
const HELPERS = [['h1', 'fill', 5, 2], ['h2', 'cash', 20, 2.5]];
const RACK = { usd: 15, lv: 20, box: 60, max: [5, 8] }, WH2 = [25, 30], TRUCK = [22, 25];
const RENT = [4, 7, 11], POWER = { base: 1.5, fridge: 1 };
/* v25 (feature 'ads': Merchant and Tycoon; 'loan': Tycoon): advertising [id, emoji, price in USD, extra customers a day, days, level],
   the bank loan (10 weekly payments, 10% interest) and what the stars do (4.5 or more: +2 customers a day; under 3.5 some go to other shops) */
const ADS = [['flyer', '📄', 3, 2, 3, 5], ['poster', '🪧', 8, 1, 14, 10], ['radio', '📻', 12, 5, 5, 15], ['social', '📱', 5, 3, 4, 30]];
const LOAN = { lv: 20, min: 10, max: 100, step: 10, weeks: 10, rate: 10 };
const STARS_FX = { good: 4.5, add: 2, bad: 3.5 };
const ROOM_PAINT = ['#F6E9D6', '#FDE2E4', '#DDF1FB', '#E3F3D8', '#FFF3C4', '#ECE6FB', '#FFE6CF', '#E2E8F0'];
const ROOM_ITEMS = [['clock', '🕰️', 5, 1], ['frame', '🖼️', 5, 1], ['mirror', '🪞', 6, 1], ['lights', '🏮', 8, 2], ['lamp', '🪔', 6, 2], ['books', '📚', 6, 3], ['globe', '🌍', 9, 4],
  ['sg_sale', '🔖', 3, 2], ['sg_disc', '🏷️', 3, 2], ['sg_new', '✨', 3, 2], ['sg_half', '💥', 4, 2]];   // wall items (v15: shop signs, drawn as signs with words)
/* v15: furniture materials for the shelves, the cabinet, the desk and the aquarium stand: [id, light top, dark front, middle, highlight, price, level] */
const WOODS = [['oak', '#B9773D', '#8A5527', '#A86A31', '#D69A5A', 0, 1], ['walnut', '#7A4A2A', '#4E2E18', '#5E3920', '#9A6640', 6, 2], ['white', '#F1EEE8', '#C8C1B5', '#E0DBD2', '#FFFFFF', 6, 2],
  ['pink', '#F9A8D4', '#DB2777', '#EC4899', '#FBCFE8', 8, 3], ['mint', '#86EFAC', '#15803D', '#22C55E', '#BBF7D0', 8, 3], ['sky', '#93C5FD', '#1D4ED8', '#3B82F6', '#DBEAFE', 8, 3],
  ['shop', '', '', '', '', 10, 4], ['marble', '#F4F4F5', '#A1A1AA', '#D4D4D8', '#FFFFFF', 12, 5]];

const DECOR = [
  { id: 'sign_wood', slot: 'sign', e: '🪵', p: 8 }, { id: 'sign_neon', slot: 'sign', e: '💡', p: 20 },
  { id: 'poster_star', slot: 'poster', e: '🌟', p: 6 }, { id: 'poster_rocket', slot: 'poster', e: '🚀', p: 10 }, { id: 'poster_rainbow', slot: 'poster', e: '🌈', p: 12 },
  { id: 'counter_bag', slot: 'counter', e: '🛍️', p: 12 }, { id: 'counter_candy', slot: 'counter', e: '🍭', p: 18 }, { id: 'counter_gift', slot: 'counter', e: '🎁', p: 14 }, { id: 'counter_flowers', slot: 'counter', e: '💐', p: 10 },
  { id: 'pet_cat', slot: 'pet', e: '🐱', p: 30 }, { id: 'pet_dog', slot: 'pet', e: '🐶', p: 35 }, { id: 'pet_parrot', slot: 'cage', e: '🦜', p: 40 }, { id: 'pet_fish', slot: 'aqua', e: '🐠', p: 45 }, { id: 'pet_turtle', slot: 'pet', e: '🐢', p: 25 }, { id: 'pet_bunny', slot: 'pet', e: '🐰', p: 28 },
  // seasonal decorations: sold only in their season, kept forever once bought
  { id: 'poster_snow', slot: 'poster', e: '❄️', p: 8, season: 'winter' }, { id: 'counter_cocoa', slot: 'counter', e: '☕', p: 8, season: 'winter' }, { id: 'plant_pine', slot: 'plant', e: '🌲', p: 16 },
  { id: 'poster_butterfly', slot: 'poster', e: '🦋', p: 8, season: 'spring' }, { id: 'plant_blossom', slot: 'plant', e: '🌸', p: 10, season: 'spring' },
  { id: 'poster_sun', slot: 'poster', e: '🏖️', p: 8, season: 'summer' }, { id: 'counter_ice', slot: 'counter', e: '🍦', p: 8, season: 'summer' }, { id: 'plant_palm', slot: 'plant', e: '🌴', p: 10, season: 'summer' },
  { id: 'poster_leaf', slot: 'poster', e: '🍁', p: 8, season: 'autumn' }, { id: 'counter_apple', slot: 'counter', e: '🍎', p: 8, season: 'autumn' },
  { id: 'poster_moon', slot: 'poster', e: '🌙', p: 8, season: 'ramadan' }, { id: 'counter_lantern', slot: 'counter', e: '🏮', p: 10, season: 'ramadan' },
  { id: 'plant_pot', slot: 'plant', e: '🪴', p: 10 }, { id: 'plant_cactus', slot: 'plant', e: '🌵', p: 8 }, { id: 'plant_sun', slot: 'plant', e: '🌻', p: 9 }, { id: 'plant_tulip', slot: 'plant', e: '🌷', p: 9 }
];

// Daily missions: type = the event that advances it, goal = how many, r = reward in USD (converted to a nice local amount).
const MISSIONS = [
  { id: 'sell3', type: 'items', goal: 3, r: 5 },
  { id: 'add1', type: 'add', goal: 1, r: 3 },
  { id: 'deliver2', type: 'deliver', goal: 2, r: 6 },
  { id: 'serve2', type: 'order', goal: 2, r: 4 },
  { id: 'star5', type: 'five', goal: 1, r: 5 },
  { id: 'change1', type: 'change', goal: 1, r: 4 },
  { id: 'cart3', type: 'big', goal: 1, r: 6 },
  { id: 'math3', type: 'math', goal: 3, r: 7 }
];

// Multi-day quests: steps are [event type, goal] (the same events as missions), r = reward in USD.
// app themes: id, background (phone status bar), swatch
const THEMES = [['dark', '#1B1F3B', '#2A2F57'], ['night', '#1A1D24', '#2E3341'], ['day', '#F5F3EE', '#FFFFFF'], ['pastel', '#EEF2F8', '#E5EDFF'], ['cream', '#FFF6E5', '#F6EAD2']];
const isTheme = v => THEMES.some(x => x[0] === v);
const QUESTS = [
  { id: 'bake', e: '🍪', days: 5, steps: [['items', 8]], r: 8 },
  { id: 'stars', e: '⭐', days: 5, steps: [['five', 3]], r: 8 },
  { id: 'speedy', e: '🚚', days: 4, steps: [['deliver', 6]], r: 8 },
  { id: 'shelf', e: '🧺', days: 3, steps: [['add', 2], ['restock', 1]], r: 6 },
  { id: 'crowd', e: '👥', days: 5, steps: [['order', 8]], r: 10 },
  { id: 'brain', e: '🧠', days: 5, steps: [['math', 8]], r: 10, need: 'sum' },
  { id: 'kind', e: '💝', days: 7, steps: [['give', 1]], r: 5, need: 'jars' }
];

// Achievements. p.st holds lifetime counters.
const BADGES = [
  { id: 'first', e: '🎉', test: p => p.st.sold >= 1 },
  { id: 'sold10', e: '📦', test: p => p.st.sold >= 10 },
  { id: 'sold50', e: '🏆', test: p => p.st.sold >= 50 },
  { id: 'rich', e: '💰', test: p => p.cash >= lp(100) },
  { id: 'deliv5', e: '🚚', test: p => p.st.delivered >= 5 },
  { id: 'star', e: '⭐', test: p => p.st.five >= 1 },
  { id: 'crowd', e: '👥', test: p => p.st.custs >= 3 },
  { id: 'deco', e: '🎨', test: p => p.st.decor >= 1 },
  { id: 'math', e: '🧮', test: p => p.st.math >= 5 },
  { id: 'lvl5', e: '🚀', test: p => level(p) >= 5 },
  { id: 'saver', e: '🏦', test: p => !!p.jars && p.jars.save >= lp(50) },
  { id: 'giver', e: '💝', test: p => p.st.given >= 1 },
  { id: 'honest', e: '🤝', test: p => p.st.honest >= 3 },
  { id: 'helper', e: '💬', test: p => p.st.cmp >= 3 },
  { id: 'quester', e: '🗺️', test: p => p.st.quests >= 1 }
];

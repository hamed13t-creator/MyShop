'use strict';
/* v47: the item library: things ready to sell, each with its own 3D model (items3d.js draws them by id).
   Grown-up levels: "Choose from the library" next to "Take a picture" when an item is added (the item keeps lib = the id).
   Little one: LIB_TOD fills the shelves, every toy clearly different, and the voice says its name.
   One line: [id, emoji, category, English, Arabic, "two of them" in English, "two of them" in Arabic]. */
const LIB = [
  ['trex', '🦖', 'toys', 'Dinosaur', 'ديناصور', 'Two dinosaurs', 'ديناصوران'],
  ['robot', '🤖', 'toys', 'Robot', 'روبوت', 'Two robots', 'روبوتان'],
  ['train', '🚂', 'toys', 'Train', 'قطار', 'Two trains', 'قطاران'],
  ['zebra', '🦓', 'toys', 'Zebra', 'حمار وحشي', 'Two zebras', 'حماران وحشيان'],
  ['ball', '⚽', 'toys', 'Ball', 'كرة', 'Two balls', 'كرتان'],
  ['dragon', '🐉', 'toys', 'Dragon', 'تنين', 'Two dragons', 'تنينان'],
  ['teddy', '🧸', 'toys', 'Teddy bear', 'دبدوب', 'Two teddy bears', 'دبدوبان'],
  ['car', '🏎️', 'toys', 'Race car', 'سيارة سباق', 'Two race cars', 'سيارتا سباق'],
  ['bee', '🐝', 'toys', 'Bee', 'نحلة', 'Two bees', 'نحلتان'],
  ['rocket', '🚀', 'toys', 'Rocket', 'صاروخ', 'Two rockets', 'صاروخان'],
  ['elephant', '🐘', 'toys', 'Elephant', 'فيل', 'Two elephants', 'فيلان'],
  ['castle', '🏰', 'toys', 'Castle', 'قلعة', 'Two castles', 'قلعتان'],
  ['drum', '🥁', 'toys', 'Drum', 'طبل', 'Two drums', 'طبلان'],
  ['fox', '🦊', 'toys', 'Fox', 'ثعلب', 'Two foxes', 'ثعلبان'],
  ['duck', '🦆', 'toys', 'Duck', 'بطة', 'Two ducks', 'بطتان'],
  ['snowman', '⛄', 'toys', 'Snowman', 'رجل الثلج', 'Two snowmen', 'رجلا ثلج'],
  ['boat', '⛵', 'toys', 'Boat', 'قارب', 'Two boats', 'قاربان'],
  ['frog', '🐸', 'toys', 'Frog', 'ضفدع', 'Two frogs', 'ضفدعان'],
  ['tractor', '🚜', 'toys', 'Tractor', 'جرار', 'Two tractors', 'جراران'],
  ['cow', '🐮', 'toys', 'Cow', 'بقرة', 'Two cows', 'بقرتان'],
  ['kite', '🪁', 'toys', 'Kite', 'طائرة ورقية', 'Two kites', 'طائرتان ورقيتان'],
  ['sheep', '🐑', 'toys', 'Sheep', 'خروف', 'Two sheep', 'خروفان'],
  ['blocks', '🧱', 'toys', 'Building blocks', 'مكعبات', 'Two sets of blocks', 'علبتا مكعبات'],
  ['chest', '💰', 'toys', 'Treasure chest', 'صندوق كنز', 'Two treasure chests', 'صندوقا كنز'],
  ['panda', '🐼', 'toys', 'Panda', 'باندا', 'Two pandas', 'دبّا باندا'],
  ['rings', '🌈', 'toys', 'Ring tower', 'برج الحلقات', 'Two ring towers', 'برجا حلقات'],
  ['horse', '🐴', 'toys', 'Horse', 'حصان', 'Two horses', 'حصانان'],
  ['bird', '🐦', 'toys', 'Bird', 'عصفور', 'Two birds', 'عصفوران'],
  ['knight', '🛡️', 'toys', 'Knight', 'فارس', 'Two knights', 'فارسان'],
  ['fish', '🐠', 'toys', 'Fish', 'سمكة', 'Two fish', 'سمكتان'],
  ['guitar', '🎸', 'toys', 'Guitar', 'غيتار', 'Two guitars', 'غيتاران'],
  ['umbrella', '☂️', 'other', 'Umbrella', 'مظلة', 'Two umbrellas', 'مظلتان'],
  ['crown', '👑', 'toys', 'Crown', 'تاج', 'Two crowns', 'تاجان'],
  ['truck', '🚛', 'toys', 'Truck', 'شاحنة', 'Two trucks', 'شاحنتان'],
  ['penguin', '🐧', 'toys', 'Penguin', 'بطريق', 'Two penguins', 'بطريقان'],
  ['monster', '👾', 'toys', 'Little monster', 'وحش صغير', 'Two little monsters', 'وحشان صغيران'],
  ['apple', '🍎', 'food', 'Apple', 'تفاحة', 'Two apples', 'تفاحتان'],
  ['icecream', '🍦', 'cold', 'Ice cream', 'مثلجات', 'Two ice creams', 'قطعتا مثلجات'],
  ['banana', '🍌', 'food', 'Banana', 'موزة', 'Two bananas', 'موزتان'],
  ['donut', '🍩', 'food', 'Donut', 'دونات', 'Two donuts', 'قطعتا دونات'],
  ['burger', '🍔', 'food', 'Burger', 'برغر', 'Two burgers', 'قطعتا برغر'],
  ['pumpkin', '🎃', 'food', 'Pumpkin', 'يقطينة', 'Two pumpkins', 'يقطينتان'],
  ['cupcake', '🧁', 'food', 'Cupcake', 'كعكة', 'Two cupcakes', 'كعكتان'],
  ['carrot', '🥕', 'food', 'Carrot', 'جزرة', 'Two carrots', 'جزرتان'],
  ['pizza', '🍕', 'food', 'Pizza', 'بيتزا', 'Two pizzas', 'قطعتا بيتزا'],
  ['bread', '🍞', 'food', 'Bread', 'خبز', 'Two loaves of bread', 'رغيفا خبز'],
  ['popsicle', '🍡', 'cold', 'Ice lolly', 'مصاصة مثلجة', 'Two ice lollies', 'مصاصتان مثلجتان'],
  ['melon', '🍉', 'food', 'Watermelon', 'بطيخ', 'Two watermelons', 'قطعتا بطيخ'],
  ['orange', '🍊', 'food', 'Orange', 'برتقالة'], ['tomato', '🍅', 'food', 'Tomato', 'طماطم'], ['avocado', '🥑', 'food', 'Avocado', 'أفوكادو'], ['broccoli', '🥦', 'food', 'Broccoli', 'بروكلي'],
  ['croissant', '🥐', 'food', 'Croissant', 'كرواسون'], ['waffle', '🧇', 'food', 'Waffle', 'وافل'], ['choc', '🍫', 'food', 'Chocolate', 'شوكولاتة'], ['fries', '🍟', 'food', 'Fries', 'بطاطا مقلية'], ['jam', '🍯', 'food', 'Jam', 'مربى'],
  ['juice', '🧃', 'cold', 'Juice', 'عصير'],
  ['tshirt', '👕', 'clothes', 'T-shirt', 'قميص'], ['dress', '👗', 'clothes', 'Dress', 'فستان'], ['shoes', '👟', 'clothes', 'Shoes', 'حذاء'], ['cap', '🧢', 'clothes', 'Cap', 'قبعة'],
  ['books', '📚', 'books', 'Books', 'كتب'], ['bag', '🎒', 'other', 'School bag', 'حقيبة مدرسية'], ['pencils', '✏️', 'art', 'Pencils', 'أقلام'], ['paint', '🎨', 'art', 'Paint box', 'علبة ألوان'],
  ['gamepad', '🎮', 'games', 'Game controller', 'يد ألعاب'], ['dice', '🎲', 'games', 'Dice', 'نرد'],
  ['phone', '📱', 'elec', 'Phone', 'هاتف'], ['headset', '🎧', 'elec', 'Headphones', 'سماعات'], ['camera', '📷', 'elec', 'Camera', 'كاميرا'],
  ['ring', '💍', 'lux', 'Diamond ring', 'خاتم ألماس'], ['watch', '⌚', 'lux', 'Gold watch', 'ساعة ذهبية'],
];
const LIB_AT = new Map(LIB.map(x => [x[0], x]));
const LIB_TOD = LIB.filter(x => x[5]).map(x => x[0]);              // the little one's toys (a figurine's number = its place here)
const libOf = id => LIB_AT.get(id) || null;
const libName = (id, lang, two) => { const x = libOf(id); return !x ? '' : (lang || S.lang) === 'ar' ? (two && x[6]) || x[4] : (two && x[5]) || x[3]; };
const figLib = f => LIB_TOD[(((f | 0) % LIB_TOD.length) + LIB_TOD.length) % LIB_TOD.length];
function libPicUrl(id) { try { return libOf(id) && window.ROOM3D && ROOM3D.libSnap ? ROOM3D.libSnap(id) : null; } catch (e) { return null; } }
function libPic(id) {                             // its picture (drawn once from the 3D model), or its emoji on a phone without 3D
  const x = libOf(id); if (!x) return ''; const u = libPicUrl(id);
  return u ? '<img class="libim" src="' + u + '" alt="">' : '<div class="ph libph">' + x[1] + '</div>';
}

/* ---------- choosing one (S.view 'lib', opened from the Add item screen) ---------- */
const libCats = () => CATS.filter(c => LIB.some(x => x[2] === c[0]) && (c[0] !== 'cold' || coldOk(S.cur)));
const libClean = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').trim();
function libList() {
  const q = libClean(S.libQ), cats = libCats().map(c => c[0]);
  return LIB.filter(x => cats.includes(x[2]) && (q ? libClean(x[3]).includes(q) || libClean(x[4]).includes(q) || x[1] === S.libQ.trim() : !S.libC || x[2] === S.libC));
}
function libGrid() {
  const L = libList(), on = S.idraft && S.idraft.lib;
  return L.length ? L.map(x => '<button class="libt' + (on === x[0] ? ' sel' : '') + '" data-act="libPick" data-v="' + x[0] + '"><span class="libp" data-lib="' + x[0] + '"><i>' + x[1] + '</i></span><b>' + esc(libName(x[0])) + '</b></button>').join('') : '<p class="muted libno">' + t('libNone') + '</p>';
}
VIEWS.lib = () => head(t('libT'), null, 'libBack') +
  '<input id="lq" class="inp libq" type="search" autocomplete="off" placeholder="🔍 ' + t('libSearch') + '" aria-label="' + t('libSearch') + '" value="' + esc(S.libQ || '') + '">' +
  '<div class="chips libch"><button class="chip ' + (S.libC ? '' : 'sel') + '" data-act="libCat" data-v="">🌟 ' + t('libAll') + '</button>' + libCats().map(c => '<button class="chip ' + (S.libC === c[0] ? 'sel' : '') + '" data-act="libCat" data-v="' + c[0] + '">' + c[1] + ' ' + t('cat_' + c[0]) + '</button>').join('') + '</div>' +
  '<div class="libg" id="libg">' + libGrid() + '</div>';
let libT = 0;
function libFill() {                              // the pictures come a few at a time, so the screen opens at once on a slow phone
  clearTimeout(libT); const L = [...document.querySelectorAll('#libg .libp[data-lib]')].slice(0, 4); if (!L.length) return;
  L.forEach(e => { const u = libPicUrl(e.dataset.lib); delete e.dataset.lib; if (u) e.innerHTML = '<img src="' + u + '" alt="">'; });
  libT = setTimeout(libFill, 16);
}
function libRedraw() { const g = $('#libg'); if (g) { g.innerHTML = libGrid(); libFill(); } }
document.addEventListener('input', e => { if (e.target.id === 'lq') { S.libQ = e.target.value; libRedraw(); } });
const _libRender = render;
render = function () { const r = _libRender.apply(this, arguments); if (S.view === 'lib') libFill(); return r; };
Object.assign(ACT, {
  libOpen() { syncItem(); S.libQ = ''; S.libC = ''; setView('lib'); },
  libBack() { setView('item'); },
  libCat(d) { S.libC = d.v; S.libQ = ''; sfx.tick(); render(); },
  libPick(d) {
    const x = libOf(d.v), I = S.idraft; if (!x || !I) return;
    const was = I.lib && libOf(I.lib), auto = was && [was[3], was[4]].includes(String(I.name).trim());          // a name the kid typed stays; a name from the library changes with the picture
    if (!String(I.name).trim() || auto) I.name = libName(x[0]);
    const mk = String(mktOf(x[2])); if (!I.id && (!String(I.price).trim() || I.priceA === String(I.price))) { I.price = I.priceA = mk; I.cur = curCode(); }
    I.lib = x[0]; I.img = ''; I.cat = x[2]; if (x[2] !== 'elec') I.war = false;
    sfx.pop(); setView('item');
  },
  libDrop() { syncItem(); S.idraft.lib = ''; S.idraft.img = ''; render(); },
});
/* the top of the Add item screen */
function itemPicHtml(d) {
  const cam = c => '<label class="' + c + '"><input type="file" id="fcam" accept="image/*" capture="environment" hidden>', up = '<label class="btn ghost big libup"><input type="file" id="fup" accept="image/*" hidden>' + ic('upload') + ' ' + t('upload') + '</label>';
  if (!d.img && !d.lib) return '<div class="libtwo"><button class="a" data-act="libOpen"><span class="libtp">' + ['teddy', 'robot'].map(id => { const u = libPicUrl(id); return u ? '<img src="' + u + '" alt="">' : '<i>' + libOf(id)[1] + '</i>'; }).join('') + '</span><b>' + t('libChoose') + '</b></button>' + cam('b') + '<span class="libtp"><i>📷</i></span><b>' + t('takePhoto') + '</b></label></div>' + up;
  return '<div class="photo' + (d.lib && !d.img ? ' lib' : '') + '">' + (d.img ? '<img src="' + esc(d.img) + '" alt="">' : libPic(d.lib)) + '</div>' +
    '<div class="row two"><button class="btn libb" data-act="libOpen">📚 ' + t('libT') + '</button>' + cam('btn blue') + ic('camera') + ' ' + t('takePhoto') + '</label></div>' + up;
}

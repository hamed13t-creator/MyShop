'use strict';
// English and Arabic strings. Add a new language by adding another key here.
const I18N = {
  en: {
    appName: 'MyShop', welcome: 'Welcome to MyShop', welcomeSub: 'A fun shop simulator for kids.',
    chooseProfile: 'Who is playing?', addProfile: 'New profile', profiles: 'Profiles',
    parent: 'Parents', parentSetup: 'Parent setup',
    createPin: 'Create a 4-digit PIN', newPin: 'New PIN', changePin: 'Change PIN',
    pinHint: 'Parents use this PIN to add or delete profiles.',
    pinFour: 'The PIN must be 4 digits', enterPin: 'Enter the parent PIN', wrongPin: 'Wrong PIN',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', back: 'Back', done: 'Done',
    next: 'Continue', ok: 'OK', saved: 'Saved', add: 'Add', apply: 'Apply', check: 'Check', skip: 'Skip', stay: 'Stay',
    name: 'Name', shopName: 'Shop name', nameReq: 'Please enter a name',
    chooseBuddy: 'Choose your buddy', theme: 'Theme', dark: 'Dark', cream: 'Cream', th_dark: 'Classic', th_night: 'Soft night', th_day: 'Calm day', th_pastel: 'Pastel', th_cream: 'Cream',
    color: 'Favorite color', currency: 'Currency', language: 'Language', customize: 'Customize',
    itemName: 'Item name', price: 'Price', quantity: 'Quantity', priceReq: 'Enter a price',
    takePhoto: 'Take photo', upload: 'Upload', addItem: 'Add item', editItem: 'Edit item',
    emptyShop: 'Your shelf is empty. Add your first item!',
    soldOut: 'Sold out', inStock: 'In stock: {n}', level: 'Lv {n}', levelUp: 'Level up!',
    confirmDelete: 'Delete this?', yes: 'Yes, delete', shopOf: "{n}'s shop",
    rates: 'Exchange rates (1 USD =)', install: 'Install app',
    iosInstall: 'On iPhone: tap Share, then Add to Home Screen.',
    maxProfiles: 'Maximum 6 profiles', imgErr: 'Could not read this image',
    leaveShopQ: 'Leave the shop?', leave: 'Leave', exitQ: 'Close MyShop?', exit: 'Close',
    leaveStoreQ: 'Leave the store?', cartLost: 'Your cart will be emptied.',
    sound: 'Sound', open: 'OPEN', closed: 'CLOSED', nowOpen: 'Shop open', nowClosed: 'Shop closed',
    closedMsg: 'The shop is closed. Flip the sign to open!', noItems: 'Add some items to your shop first',
    customers: 'Customers', newCustomer: 'New customer', editCustomer: 'Edit customer',
    moodOk: 'Ready to shop', moodNo: 'No money left today', noMoney: '{n} has no money left today. Come back tomorrow!',
    cantAfford: "{n} can't spend that much today!", cantHint: 'Take something out of the cart or pick cheaper things.',
    addUp: 'Add it up', addUpHint: 'Add up the prices to find the total.', sumQ: 'What is the sum of all the items?', sumQ2: 'What is the total to pay? (use the coupon if there is one)',
    math_off: 'No math', math_easy: 'Easy', math_normal: 'Normal',
    toProfiles: 'Back to profiles', exitApp: 'Exit the app', pressAgain: 'Press back again to exit', byeTitle: 'See you soon!', byeHint: 'Press back once more to close the app.', byeX: 'Go to the profiles', byeIos: 'To close MyShop, swipe up from the bottom of the screen. Tap ✕ to go to the profiles.',
    custHint: 'Pick who is shopping today, or create a new customer. Every customer has a limited budget for the day, so watch the prices!',
    personality: 'Personality', maxCust: 'Maximum 12 customers',
    wallet: 'Wallet', category: 'Category', discount: 'Discount', none: 'None',
    restockHint: 'Use Restock to add more', restock: 'Restock', notEnough: 'Not enough cash', maxStock: 'Maximum stock is 99',
    search: 'Search items', all: 'All', favorites: 'Favorites', noResults: 'Nothing found',
    addCart: 'Add to cart', inCart: 'In cart ×{n}', viewCart: 'Cart', yourCart: 'Your cart',
    cartEmpty: 'Your cart is empty', keepShopping: 'Keep shopping', noMore: 'No more in stock',
    coupon: 'Coupon', couponCode: 'Coupon code', badCoupon: 'Invalid coupon code',
    subtotal: 'Subtotal', total: 'Total', checkout: 'Checkout', noFunds: "Not enough money in the customer's wallet",
    customerPays: '{n} pays with', giveChange: 'How much change do you give back?', tryAgain: 'Not quite. Try again!',
    orderPlaced: 'Order placed!', thanks: 'Thank you, {n}!', thanksSub: 'Your order is waiting to be packed and shipped.', myShop: 'My shop',
    dailySales: 'Daily sales', today: 'Today', prev: 'Previous', revenue: 'Revenue', orders: 'Orders', order: 'Order',
    itemsSold: 'Items sold', toProcess: 'To do', delivered: 'Delivered', allDone: 'All orders are done. 🎉',
    noOrders: 'No delivered orders on this day', tip: 'tip', sold: 'Sold',
    st_ordered: 'Ordered', st_packed: 'Packed', st_shipped: 'Shipped', st_delivered: 'Delivered',
    adv_ordered: 'Pack the order', adv_packed: 'Ship the order', adv_shipped: 'Deliver the order!',
    rv3_0: 'It was okay.', rv3_1: 'Fine, but a bit slow.', rv4_0: 'Nice shop! I liked it.', rv4_1: 'Good stuff, thank you!',
    rv5_0: 'Amazing! Best shop ever!', rv5_1: 'Super fast and lovely. Five stars!',
    cat_toys: 'Toys', cat_books: 'Books', cat_clothes: 'Clothes', cat_food: 'Food', cat_art: 'Art', cat_games: 'Games', cat_other: 'Other',
    pers_generous: 'Generous', pers_regular: 'Regular', pers_picky: 'Picky',
    persd_generous: 'Spends more, and gives tips for a great order.', persd_regular: 'Spends a normal amount and gives friendly reviews.', persd_picky: 'Spends less and gives tough reviews.',
    goals: 'Goals', tab_missions: 'Missions', tab_badges: 'Badges', tab_ranks: 'Ranks',
    missionsHint: 'New missions every day. Finish them and claim bonus cash!', missionDone: 'Mission complete! Claim your reward',
    claim: 'Claim', claimed: 'Claimed', newBadge: 'New badge: {n}',
    m_sell3: 'Sell {n} items', m_add1: 'Add a new product', m_deliver2: 'Deliver {n} orders', m_serve2: 'Serve {n} customers',
    m_star5: 'Get a 5-star review', m_change1: 'Give the right change', m_math3: 'Answer 3 shop maths questions correctly', m_cart3: 'Sell a cart with 3+ items',
    b_first: 'First sale', b_sold10: '10 items sold', b_sold50: '50 items sold', b_rich: 'Rich shop', b_deliv5: 'Fast delivery',
    b_star: 'Five stars', b_crowd: 'Busy shop', b_deco: 'Decorator', b_math: 'Math wizard', b_lvl5: 'Level 5',
    bd_first: 'Sell your first item', bd_sold10: 'Sell 10 items', bd_sold50: 'Sell 50 items', bd_rich: 'Save up a big pile of cash',
    bd_deliv5: 'Deliver 5 orders', bd_star: 'Get a 5-star review', bd_crowd: 'Create 3 customers', bd_deco: 'Buy a decoration',
    bd_math: 'Answer 5 shop maths questions correctly', bd_lvl5: 'Reach level 5',
    decor: 'Decor', decorHint: 'Buy decorations in Decor to fill your shop', shopTheme: 'Shop theme', equip: 'Equip', unequip: 'Remove',
    lockedLevel: 'Unlocks at level {n}',
    studio: 'Theme studio', wallpaper: 'Wallpaper', awning: 'Awning color', auto: 'Auto', on: 'On', off: 'Off',
    skin_ocean: 'Ocean', skin_winter: 'Winter', skin_pirate: 'Pirate', skin_arcade: 'Arcade', skin_souk: 'Souk', skin_sunset: 'Sunset',
    fee: 'Delivery fee', yourChange: 'Your change', profitQT: 'Profit time', profitQ: 'What is your profit? (sold for minus cost)', soldFor: 'Sold for', itemsCost: 'Items cost you',
    costEach: 'Cost each', profitEach: 'Profit each', profit: 'Profit', exchange: 'Exchange', exQ: 'A tourist pays {a}. How much is that in {c}?',
    ev_sale: 'Big sale day! Customers spend more.', ev_rain: 'Rainy day. Customers spend less.', ev_holiday: 'Holiday! Customers have lots to spend.',
    goalSet: 'Set a savings goal', goalNew: 'New goal', goalName: 'What are you saving for?', goalAmt: 'How much does it cost?', goalBad: 'Write a name and an amount bigger than your cash', goalDone: 'Savings goal reached!',
    lvlPick: 'Level', lvlEdit: 'level', lvlTitle: 'Level', lvlFeatures: 'Features (tap to switch on or off)', lvlReset: 'Back to level defaults', lastAnswers: 'Correct answers in the last 20 questions: {n}%',
    hint_up: 'Doing great! You could try the next level.', hint_down: 'Seems tough. The level below may be more fun for now.',
    lvl_starter: 'Starter', lvl_explorer: 'Explorer', lvl_merchant: 'Merchant', lvl_tycoon: 'Tycoon',
    lvlAge_starter: 'Ages 5-7', lvlAge_explorer: 'Ages 7-9', lvlAge_merchant: 'Ages 9-12', lvlAge_tycoon: 'Ages 12-15',
    lvlD_starter: 'The app does all the maths. Just play: take photos, serve customers and earn stars. No coupons.',
    lvlD_explorer: 'Add up the basket and give the right change. Coupons included.',
    lvlD_merchant: 'Percent coupons, and costs and profit for every item.',
    lvlD_tycoon: 'Profit questions, delivery fees, currency exchange, savings goals and daily events.',
    ft_coupons: 'Coupons', ft_sum: 'Add up', ft_change: 'Give change', ft_pct: 'Percent maths', ft_profit: 'Costs & profit', ft_profitQ: 'Profit question', ft_fee: 'Delivery fee', ft_exch: 'Exchange game', ft_goal: 'Savings goal', ft_event: 'Daily events',
    allSold: 'Everything is sold out. Restock first!', pinWait: 'Too many tries. Wait {n} seconds.',
    skin_default: 'Classic', skin_candy: 'Candy', skin_space: 'Space', skin_jungle: 'Jungle',
    slot_sign: 'Sign', slot_poster: 'Poster', slot_counter: 'Counter', slot_pet: 'Pet', slot_plant: 'Plant',
    d_sign_wood: 'Wooden sign', d_sign_neon: 'Neon sign', d_poster_star: 'Star poster', d_poster_rocket: 'Rocket poster', d_poster_rainbow: 'Rainbow poster',
    d_counter_bag: 'Shopping bag', d_counter_candy: 'Candy jar', d_pet_cat: 'Shop cat', d_pet_dog: 'Shop dog', d_pet_parrot: 'Parrot', d_pet_turtle: 'Turtle',
    d_plant_pot: 'Potted plant', d_plant_cactus: 'Cactus', d_plant_sun: 'Sunflower',
    deals: 'Deals', dealsHint: 'Create coupon codes. Customers type them in the cart to get a discount.', noCoupons: 'No coupons yet',
    codeShort: 'The code needs at least 3 letters or numbers', maxCoupons: 'Maximum 5 coupons',
    backup: 'Backup', backupHint: 'Save all profiles, items and orders to a file, or restore them from a backup.',
    export: 'Export', import: 'Import', badBackup: 'This is not a valid MyShop backup',
    restoreQ: 'Restore this backup?', restore: 'Restore', restoreWarn: 'This replaces everything on this device with the backup.', restored: 'Backup restored',
    saveErr: 'Could not save. Please try again.', restoreFail: 'The backup could not be restored. Nothing was changed.',
    msgLog: 'Messages', msgNone: 'No messages yet', ft_pic: 'Picture mode',
    roundedOk: 'Right! The shop rounds it to {n}.', roundedNote: 'The coupon is rounded to the nearest {u}.',
    margin: 'Margin', marginHint: 'Margin = profit ÷ price. The cost stays the same until you buy new stock.',
    costLocked: 'Cost each: {c} (locked when you bought it)',
    stockHint: 'Type a price to see what this stock costs you.', stockPay: 'Stock {q}: {c} each = {t}. Your cash: {m}',
    stockLower: 'Not enough cash for this stock. You can buy up to {n}.',
    pmEmpty: 'Type a price to see what customers will think.',
    pm_cheap: 'Cheap', pm_fair: 'Fair price', pm_pricey: 'Pricey',
    pmd_cheap: 'Customers will love it, but you earn less.', pmd_fair: 'Like other shops. A good start!', pmd_pricey: 'Many customers will think it is too expensive.',
    suggest: 'Use a good price',
    backupNever: 'No backup yet. Tap Export to keep a copy of everything.', backupOld: 'Last backup was {n}+ days ago. Tap Export to make a new one.',
    backupLast: 'Last backup: {d}', persistYes: 'This browser keeps MyShop data safe.', persistNo: 'This browser may clear MyShop data. Install the app and make backups.',
    custMode: 'Who plays this customer?', mode_manual: 'Me', mode_cpu: 'Robot', modeParent: 'Change (parents)',
    moded_manual: 'You shop as this customer and do the maths.', moded_cpu: 'Orders by itself while you are away. You pack, ship and deliver.',
    favCats: 'Favorite things (up to 2)', hunt: 'Bargain hunter', huntd: 'Loves discounts and leaves when prices are high.',
    cpuInfo: 'Last order: {d} · Orders: {n}', cpuMax: 'Maximum {n} robot customers at this level',
    awayTitle: 'While you were away', awayOrders: '{n} new orders', awayOrder1: '1 new order', awayNone: 'No new orders this time.', goOrders: 'See orders', later: 'Later', andMore: 'and {n} more',
    newTag: 'New', waitLong: 'Waiting a long time!', lateRv: 'Nice, but it took too long.',
    missed: 'Missed sales', liveServe: 'Serve', liveItems: 'things', liveSold: '{c} bought {i} for {m}', lost_wait: '{c} waited too long at the counter and left without {i}', lost_stock: '{c} wanted {i}, but it was sold out', lost_price: '{c} thought {i} was too expensive',
    lost_budget: '{c} could not spend that much today', lost_closed: '{c} came, but the shop was closed', lost_busy: '{c} left: too many orders waiting',
    why_stock: 'sold out', why_price: 'too pricey', why_budget: 'no money', why_closed: 'closed', why_busy: 'too busy',
    tipStock: 'Add more {i} so everyone can buy!',
    invTitle: 'Check the invoice', invQ: 'What is the total of this order?', invOk: 'Invoice checked. Packed!', invMiss: 'Packed. Check the maths again next time!',
    report: 'Week report', rating: 'Stars', bestSeller: 'Best seller',
    tip_stock: 'Many customers found things sold out. Restock your best sellers sooner.', tip_price: 'Some prices felt too high. Try a small discount or a lower price.',
    tip_closed: 'Customers found the shop closed. Keep the sign on OPEN.', tip_late: 'Some deliveries were slow. Deliver robot orders within a day.',
    tip_none: 'A quiet week. Add items and open the shop to get customers.', tip_good: 'Great week! Keep your shelves full and your prices fair.',
    lowStock: '{n} items almost sold out', lowOne: 'Almost sold out. Restock soon!', outOne: 'Sold out. Customers cannot buy it.',
    planT: 'Plan your stock', planQ: 'You sell about {a} {i} a day. How many do you need for {d} days?',
    planBuy: 'You have {h}, so buy {n} more.', planEnough: 'You have {h}. That is enough for now!',
    ft_cpu: 'Robot customers', ft_late: 'Late delivery stars', ft_invoice: 'Invoice check', ft_report: 'Week report', ft_lowstock: 'Low-stock alerts', ft_plan: 'Stock planner',
    jars: 'Jars', jarsHint: 'Every coin you earn is shared between three jars. Spending always comes from the Spend jar.', jarsKid: 'Your coins go into three jars!',
    jarSpend: 'Spend', jarSave: 'Save', jarShare: 'Share', splitT: 'Each sale: {n}% to Spend', splitMax: 'Keep at least 30% for spending',
    intHint: 'Your Save jar grows 2% every week. Next time: {d}', intGot: 'Your savings earned {n} interest!', givenSoFar: 'Given so far: {n}',
    give: 'Give', giveQ: 'Who do you want to help with {n}?', gaveTo: 'You gave {n} to {c}. Thank you!',
    cause_animals: 'Animal shelter', cause_trees: 'Plant trees', cause_school: 'School books', cause_food: 'Food for families',
    unsave: 'Use savings', unsaveQ: 'Move all your savings to Spend?', unsaveHint: 'Savings help you buy bigger things later.', unsaved: 'Savings moved to Spend',
    honQ: '{n} paid {a} too much by mistake!', honHint: 'What do you do?', honBack: 'Give it back', honKeep: 'Keep it',
    honBackMsg: '{n} says thank you! People trust honest shops.', honKeepMsg: '{n} noticed later and is a bit sad.',
    cmp_late: '{n} says the order came too late.', cmp_damaged: '{n} says an item arrived broken.', cmpHint: 'How do you answer?',
    cmpSorry: 'Say sorry', cmpReplace: 'Send a new one', cmpRefund: 'Give money back ({n})', cmpNoStock: 'No stock left to send a new one',
    cmpd_sorry: 'You said sorry. The customer feels a little better.', cmpd_replace: 'You sent a new one. The customer is happy again!', cmpd_refund: 'You gave money back. The customer thanks you.',
    ledger: 'Cash book', ledgerHint: 'Every coin in and out, with what is left in the Spend jar.', balance: 'Left', ledgerNone: 'Nothing written yet',
    lk_sale: 'Sale', lk_tip: 'Tip', lk_mission: 'Mission reward', lk_quest: 'Quest reward', lk_exch: 'Exchange reward', lk_keep: 'Extra money kept',
    lk_stock: 'New stock', lk_restock: 'Restock', lk_decor: 'Decoration', lk_refund: 'Refund', lk_give: 'Gift', lk_unsave: 'From savings', lk_interest: 'Interest',
    tab_quests: 'Quests', tab_shop: 'Shop', questPick: 'Pick a quest. Finish it before the days run out!', questGo: 'Start', questDone: 'Quest complete! Claim your reward',
    questOver: 'Time is up for this quest.', questNew: 'Pick a new quest', questGiveUp: 'Give up', qDays: '{n} days', qLeft: 'Days left: {n}',
    q_bake: 'Bake sale week', qd_bake: 'Sell lots of things this week, like a real market stall!',
    q_stars: 'Star shop', qd_stars: 'Make customers so happy they give five stars.',
    q_speedy: 'Speedy delivery', qd_speedy: 'Pack, ship and deliver orders fast.',
    q_shelf: 'Full shelves', qd_shelf: 'Add new things and restock your shelf.',
    q_crowd: 'Busy days', qd_crowd: 'Serve lots of customers.',
    q_brain: 'Maths champion', qd_brain: 'Answer shop maths questions correctly.',
    q_kind: 'Kind heart', qd_kind: 'Give your Share jar to help others.',
    qs_items: 'Sell {n} items', qs_five: 'Get {n} five-star reviews', qs_deliver: 'Deliver {n} orders', qs_add: 'Add {n} new items', qs_restock: 'Restock {n} time',
    qs_order: 'Serve {n} orders', qs_math: 'Answer {n} maths questions', qs_give: 'Give {n} time',
    discQ: '{i} has not sold for 3 days. Try a discount?', discNo: 'No, thanks', discSince: 'Since {p} on {i}: {n} sold',
    dplanQ: 'Today\'s plan: how many items will you sell?', dplanNow: 'Today\'s plan: {n} items · sold so far: {s}', dplanBad: 'Type a number',
    dplanRev: 'Yesterday you planned {n} and sold {s}.', dplanGood: 'Great guess!', dplanTry: 'Look at your sales to guess better.',
    skillsT: 'Skills', skillsHint: 'Correct answers in the last 20 questions of each type.', skillsNone: 'No answers yet', habitsT: 'Money and people habits',
    sk_sum: 'Adding up', sk_change: 'Giving change', sk_profit: 'Profit', sk_invoice: 'Invoices', sk_exch: 'Exchange', sk_plan: 'Stock plans',
    givenT: 'Given', honestT: 'Honest choices', cmpT: 'Complaints handled', questsT: 'Quests done', plansT: 'Daily plans',
    b_saver: 'Super saver', bd_saver: 'Fill your Save jar', b_giver: 'Big heart', bd_giver: 'Give from your Share jar',
    b_honest: 'Honest shop', bd_honest: 'Give extra money back 3 times', b_helper: 'Customer hero', bd_helper: 'Answer 3 complaints', b_quester: 'Explorer', bd_quester: 'Finish a quest',
    ft_jars: 'Jars', ft_split: 'Choose the jar split', ft_interest: 'Savings interest', ft_honest: 'Honesty moments', ft_complain: 'Complaints',
    ft_ledger: 'Cash book', ft_quests: 'Quests', ft_discdec: 'Discount decisions', ft_dplan: 'Daily plan', ft_room: 'Walk-in shop (3D room)', ft_idel: 'Item deals',
    itemDeals: 'Item deals', itemDealsHint: 'Pick a deal for each item. Deals bring more customers, but you earn less on each one.', dealNone: 'None', dealB2g1: 'Buy 2, get 1 free',
    freeDel: 'Free delivery', freeDelHint: 'When is delivery free?', fd_items3: '3 or more items', fd_loyal: 'Loyal customers', coupons: 'Coupon codes', dealGave: 'Deals gave away {n}',
    roomT: 'Your room', roomMove: 'Move things', roomWall: 'Wallpaper', roomPaint: 'Wall colour', roomFloor: 'Floor', roomDoor: 'Door colour', roomItems: 'Wall things',
    rw_paint: 'Paint', rw_stripes: 'Stripes', rw_dots: 'Dots', rw_bricks: 'Bricks', rw_panels: 'Wood panels', rw_tiles: 'Tiles',
    rf_wood: 'Wood', rf_checker: 'Checker', rf_carpet: 'Carpet', rf_stone: 'Stone',
    ri_clock: 'Clock', ri_frame: 'Picture', ri_lights: 'Lantern', ri_lamp: 'Lamp', ri_books: 'Books', ri_globe: 'Globe'
  },
  ar: {
    appName: 'متجري', welcome: 'مرحباً في متجري', welcomeSub: 'لعبة ممتعة لمحاكاة المتجر للأطفال.',
    chooseProfile: 'من سيلعب؟', addProfile: 'ملف جديد', profiles: 'الملفات',
    parent: 'الوالدان', parentSetup: 'إعداد الوالدين',
    createPin: 'أنشئ رمزاً سرياً من 4 أرقام', newPin: 'رمز جديد', changePin: 'تغيير الرمز',
    pinHint: 'يستخدم الوالدان هذا الرمز لإضافة الملفات أو حذفها.',
    pinFour: 'يجب أن يتكون الرمز من 4 أرقام', enterPin: 'أدخل الرمز السري للوالدين', wrongPin: 'الرمز غير صحيح',
    save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', back: 'رجوع', done: 'تم',
    next: 'متابعة', ok: 'حسناً', saved: 'تم الحفظ', add: 'إضافة', apply: 'تطبيق', check: 'تحقق', skip: 'تخطَّ', stay: 'ابقَ',
    name: 'الاسم', shopName: 'اسم المتجر', nameReq: 'من فضلك أدخل اسماً',
    chooseBuddy: 'اختر رفيقك', theme: 'المظهر', dark: 'داكن', cream: 'كريمي', th_dark: 'كلاسيكي', th_night: 'ليل هادئ', th_day: 'نهار هادئ', th_pastel: 'ألوان ناعمة', th_cream: 'كريمي',
    color: 'اللون المفضل', currency: 'العملة', language: 'اللغة', customize: 'تخصيص',
    itemName: 'اسم المنتج', price: 'السعر', quantity: 'الكمية', priceReq: 'أدخل السعر',
    takePhoto: 'التقاط صورة', upload: 'رفع صورة', addItem: 'إضافة منتج', editItem: 'تعديل المنتج',
    emptyShop: 'رفّك فارغ. أضف أول منتج!',
    soldOut: 'نفد', inStock: 'المتوفر: {n}', level: 'المستوى {n}', levelUp: 'مستوى جديد!',
    confirmDelete: 'هل تريد الحذف؟', yes: 'نعم، احذف', shopOf: 'متجر {n}',
    rates: 'أسعار الصرف (1 دولار =)', install: 'تثبيت التطبيق',
    iosInstall: 'على آيفون: اضغط مشاركة ثم إضافة إلى الشاشة الرئيسية.',
    maxProfiles: 'الحد الأقصى 6 ملفات', imgErr: 'تعذّرت قراءة الصورة',
    leaveShopQ: 'هل تريد مغادرة المتجر؟', leave: 'مغادرة', exitQ: 'هل تريد إغلاق متجري؟', exit: 'إغلاق',
    leaveStoreQ: 'هل تريد مغادرة المتجر؟', cartLost: 'سيتم إفراغ سلتك.',
    sound: 'الصوت', open: 'مفتوح', closed: 'مغلق', nowOpen: 'تم فتح المتجر', nowClosed: 'تم إغلاق المتجر',
    closedMsg: 'المتجر مغلق. اقلب اللافتة لفتحه!', noItems: 'أضف بعض المنتجات إلى متجرك أولاً',
    customers: 'الزبائن', newCustomer: 'زبون جديد', editCustomer: 'تعديل الزبون',
    moodOk: 'جاهز للتسوق', moodNo: 'لا مال متبقٍّ اليوم', noMoney: 'لم يعد مع {n} مال اليوم. عد غداً!',
    cantAfford: '{n} لا يستطيع إنفاق هذا المبلغ اليوم!', cantHint: 'أخرج شيئاً من السلة أو اختر أشياء أرخص.',
    addUp: 'اجمع', addUpHint: 'اجمع الأسعار لتجد المجموع.', sumQ: 'ما مجموع كل المنتجات؟', sumQ2: 'كم المبلغ المطلوب دفعه؟ (استخدم الكوبون إن وُجد)',
    math_off: 'بدون حساب', math_easy: 'سهل', math_normal: 'عادي',
    toProfiles: 'العودة إلى الملفات', exitApp: 'الخروج من التطبيق', pressAgain: 'اضغط رجوع مرة أخرى للخروج', byeTitle: 'إلى اللقاء!', byeHint: 'اضغط رجوع مرة أخرى لإغلاق التطبيق.', byeX: 'الذهاب إلى الملفات', byeIos: 'لإغلاق MyShop اسحب من أسفل الشاشة إلى الأعلى. اضغط ✕ للذهاب إلى الملفات.',
    custHint: 'اختر من سيتسوق اليوم أو أنشئ زبوناً جديداً. لكل زبون ميزانية محدودة لليوم، فانتبه للأسعار!',
    personality: 'الشخصية', maxCust: 'الحد الأقصى 12 زبوناً',
    wallet: 'المحفظة', category: 'الفئة', discount: 'الخصم', none: 'بدون',
    restockHint: 'استخدم تعبئة المخزون لإضافة المزيد', restock: 'تعبئة المخزون', notEnough: 'النقود غير كافية', maxStock: 'الحد الأقصى للمخزون 99',
    search: 'ابحث عن منتج', all: 'الكل', favorites: 'المفضلة', noResults: 'لم يتم العثور على شيء',
    addCart: 'أضف إلى السلة', inCart: 'في السلة ×{n}', viewCart: 'السلة', yourCart: 'سلتك',
    cartEmpty: 'سلتك فارغة', keepShopping: 'تابع التسوق', noMore: 'لا توجد كمية أخرى في المخزون',
    coupon: 'قسيمة', couponCode: 'رمز القسيمة', badCoupon: 'رمز القسيمة غير صحيح',
    subtotal: 'المجموع الفرعي', total: 'المجموع', checkout: 'الدفع', noFunds: 'لا يوجد مال كافٍ في محفظة الزبون',
    customerPays: '{n} يدفع', giveChange: 'كم الباقي الذي ستعيده؟', tryAgain: 'ليس تماماً. حاول مرة أخرى!',
    orderPlaced: 'تم تأكيد الطلب!', thanks: 'شكراً لك يا {n}!', thanksSub: 'طلبك ينتظر التجهيز والشحن.', myShop: 'متجري',
    dailySales: 'مبيعات اليوم', today: 'اليوم', prev: 'السابق', revenue: 'الإيرادات', orders: 'الطلبات', order: 'الطلب',
    itemsSold: 'المنتجات المباعة', toProcess: 'للمعالجة', delivered: 'تم التسليم', allDone: 'تمت معالجة كل الطلبات 🎉',
    noOrders: 'لا توجد طلبات مسلّمة في هذا اليوم', tip: 'بقشيش', sold: 'المباع',
    st_ordered: 'تم الطلب', st_packed: 'تم التجهيز', st_shipped: 'تم الشحن', st_delivered: 'تم التسليم',
    adv_ordered: 'جهّز الطلب', adv_packed: 'اشحن الطلب', adv_shipped: 'سلّم الطلب!',
    rv3_0: 'كان جيداً.', rv3_1: 'لا بأس، لكنه تأخر قليلاً.', rv4_0: 'متجر جميل! أعجبني.', rv4_1: 'منتجات رائعة، شكراً لك!',
    rv5_0: 'مذهل! أفضل متجر على الإطلاق!', rv5_1: 'سريع جداً ولطيف. خمس نجوم!',
    cat_toys: 'دمى', cat_books: 'كتب', cat_clothes: 'ملابس', cat_food: 'طعام', cat_art: 'فن', cat_games: 'ألعاب فيديو', cat_other: 'أخرى',
    pers_generous: 'كريم', pers_regular: 'عادي', pers_picky: 'صعب الإرضاء',
    persd_generous: 'ينفق أكثر ويعطي بقشيشاً عند الطلب الرائع.', persd_regular: 'ينفق مبلغاً عادياً وتقييماته لطيفة.', persd_picky: 'ينفق أقل وتقييماته صارمة.',
    goals: 'الأهداف', tab_missions: 'المهام', tab_badges: 'الشارات', tab_ranks: 'الترتيب',
    missionsHint: 'مهام جديدة كل يوم. أنجزها واستلم نقوداً إضافية!', missionDone: 'اكتملت المهمة! استلم مكافأتك',
    claim: 'استلم', claimed: 'تم الاستلام', newBadge: 'شارة جديدة: {n}',
    m_sell3: 'بع {n} منتجات', m_add1: 'أضف منتجاً جديداً', m_deliver2: 'سلّم {n} طلبات', m_serve2: 'اخدم {n} زبائن',
    m_star5: 'احصل على تقييم 5 نجوم', m_change1: 'أعد الباقي بشكل صحيح', m_math3: 'أجب عن 3 أسئلة حساب في المتجر بشكل صحيح', m_cart3: 'بع سلة فيها 3 منتجات أو أكثر',
    b_first: 'أول عملية بيع', b_sold10: '10 منتجات مباعة', b_sold50: '50 منتجاً مباعاً', b_rich: 'متجر ثري', b_deliv5: 'توصيل سريع',
    b_star: 'خمس نجوم', b_crowd: 'متجر مزدحم', b_deco: 'مصمم ديكور', b_math: 'عبقري الحساب', b_lvl5: 'المستوى 5',
    bd_first: 'بِع أول منتج', bd_sold10: 'بِع 10 منتجات', bd_sold50: 'بِع 50 منتجاً', bd_rich: 'اجمع كمية كبيرة من النقود',
    bd_deliv5: 'سلّم 5 طلبات', bd_star: 'احصل على تقييم 5 نجوم', bd_crowd: 'أنشئ 3 زبائن', bd_deco: 'اشترِ قطعة ديكور',
    bd_math: 'أجب عن 5 أسئلة حساب بشكل صحيح', bd_lvl5: 'ابلغ المستوى 5',
    decor: 'الديكور', decorHint: 'اشترِ ديكورات من قسم الديكور لتزيين متجرك', shopTheme: 'مظهر المتجر', equip: 'استخدم', unequip: 'إزالة',
    lockedLevel: 'يُفتح عند المستوى {n}',
    studio: 'استوديو المظهر', wallpaper: 'ورق الجدران', awning: 'لون المظلة', auto: 'تلقائي', on: 'مفعّل', off: 'متوقف',
    skin_ocean: 'محيط', skin_winter: 'شتاء', skin_pirate: 'قراصنة', skin_arcade: 'ألعاب', skin_souk: 'سوق', skin_sunset: 'غروب',
    fee: 'رسوم التوصيل', yourChange: 'الباقي', profitQT: 'وقت الربح', profitQ: 'كم ربحك؟ (سعر البيع ناقص التكلفة)', soldFor: 'بِعتَ بـ', itemsCost: 'كلّفتك المنتجات',
    costEach: 'التكلفة للواحد', profitEach: 'الربح للواحد', profit: 'الربح', exchange: 'الصرف', exQ: 'سائح يدفع {a}. كم يساوي ذلك بـ {c}؟',
    ev_sale: 'يوم تخفيضات كبير! الزبائن ينفقون أكثر.', ev_rain: 'يوم ممطر. الزبائن ينفقون أقل.', ev_holiday: 'عطلة! الزبائن معهم مال كثير.',
    goalSet: 'حدّد هدف ادخار', goalNew: 'هدف جديد', goalName: 'لماذا تدّخر؟', goalAmt: 'كم يكلّف؟', goalBad: 'اكتب اسماً ومبلغاً أكبر من نقودك', goalDone: 'وصلت إلى هدف الادخار!',
    lvlPick: 'المستوى', lvlEdit: 'المستوى', lvlTitle: 'المستوى', lvlFeatures: 'الميزات (اضغط للتفعيل أو الإيقاف)', lvlReset: 'العودة إلى إعدادات المستوى', lastAnswers: 'الإجابات الصحيحة في آخر 20 سؤالاً: {n}%',
    hint_up: 'أداء رائع! يمكنه تجربة المستوى التالي.', hint_down: 'يبدو صعباً. المستوى الأسهل قد يكون أمتع حالياً.',
    lvl_starter: 'مبتدئ', lvl_explorer: 'مستكشف', lvl_merchant: 'تاجر', lvl_tycoon: 'قطب الأعمال',
    lvlAge_starter: 'من 5 إلى 7 سنوات', lvlAge_explorer: 'من 7 إلى 9 سنوات', lvlAge_merchant: 'من 9 إلى 12 سنة', lvlAge_tycoon: 'من 12 إلى 15 سنة',
    lvlD_starter: 'التطبيق يقوم بكل الحسابات. العب فقط: صوّر، اخدم الزبائن واجمع النجوم. بدون كوبونات.',
    lvlD_explorer: 'اجمع السلة وأعِد الباقي الصحيح. مع الكوبونات.',
    lvlD_merchant: 'كوبونات بالنسبة المئوية، وتكلفة وربح لكل منتج.',
    lvlD_tycoon: 'أسئلة الربح ورسوم التوصيل وصرف العملات وأهداف الادخار وأحداث يومية.',
    ft_coupons: 'الكوبونات', ft_sum: 'الجمع', ft_change: 'إعادة الباقي', ft_pct: 'النسب المئوية', ft_profit: 'التكلفة والربح', ft_profitQ: 'سؤال الربح', ft_fee: 'رسوم التوصيل', ft_exch: 'لعبة الصرف', ft_goal: 'هدف الادخار', ft_event: 'أحداث يومية',
    allSold: 'نفدت كل المنتجات. أعِد التخزين أولاً!', pinWait: 'محاولات كثيرة. انتظر {n} ثانية.',
    skin_default: 'كلاسيكي', skin_candy: 'حلوى', skin_space: 'فضاء', skin_jungle: 'غابة',
    slot_sign: 'اللافتة', slot_poster: 'الملصق', slot_counter: 'الطاولة', slot_pet: 'حيوان أليف', slot_plant: 'نبتة',
    d_sign_wood: 'لافتة خشبية', d_sign_neon: 'لافتة نيون', d_poster_star: 'ملصق نجمة', d_poster_rocket: 'ملصق صاروخ', d_poster_rainbow: 'ملصق قوس قزح',
    d_counter_bag: 'كيس تسوق', d_counter_candy: 'برطمان حلوى', d_pet_cat: 'قطة المتجر', d_pet_dog: 'كلب المتجر', d_pet_parrot: 'ببغاء', d_pet_turtle: 'سلحفاة',
    d_plant_pot: 'نبتة في إصيص', d_plant_cactus: 'صبار', d_plant_sun: 'عباد الشمس',
    deals: 'العروض', dealsHint: 'أنشئ رموز قسائم. يكتبها الزبائن في السلة للحصول على خصم.', noCoupons: 'لا توجد قسائم بعد',
    codeShort: 'يجب أن يتكون الرمز من 3 أحرف أو أرقام على الأقل', maxCoupons: 'الحد الأقصى 5 قسائم',
    backup: 'النسخ الاحتياطي', backupHint: 'احفظ كل الملفات والمنتجات والطلبات في ملف، أو استرجعها من نسخة احتياطية.',
    export: 'تصدير', import: 'استيراد', badBackup: 'هذه ليست نسخة احتياطية صالحة لمتجري',
    restoreQ: 'استرجاع هذه النسخة؟', restore: 'استرجاع', restoreWarn: 'سيستبدل هذا كل شيء على هذا الجهاز بالنسخة الاحتياطية.', restored: 'تم استرجاع النسخة الاحتياطية',
    saveErr: 'تعذّر الحفظ. حاول مرة أخرى.', restoreFail: 'تعذّر استرجاع النسخة الاحتياطية. لم يتغيّر أي شيء.',
    msgLog: 'الرسائل', msgNone: 'لا توجد رسائل بعد', ft_pic: 'وضع الصور',
    roundedOk: 'صحيح! المتجر يقرّبها إلى {n}.', roundedNote: 'يُقرَّب الكوبون إلى أقرب {u}.',
    margin: 'هامش الربح', marginHint: 'هامش الربح = الربح ÷ السعر. التكلفة تبقى كما هي حتى تشتري مخزوناً جديداً.',
    costLocked: 'التكلفة للواحد: {c} (ثابتة منذ الشراء)',
    stockHint: 'اكتب السعر لترى كم يكلّفك هذا المخزون.', stockPay: 'المخزون {q}: {c} للواحد = {t}. نقودك: {m}',
    stockLower: 'النقود لا تكفي لهذا المخزون. يمكنك شراء {n} على الأكثر.',
    pmEmpty: 'اكتب السعر لترى رأي الزبائن.',
    pm_cheap: 'رخيص', pm_fair: 'سعر مناسب', pm_pricey: 'غالٍ',
    pmd_cheap: 'سيحبه الزبائن، لكنك تربح أقل.', pmd_fair: 'مثل المتاجر الأخرى. بداية جيدة!', pmd_pricey: 'سيرى كثير من الزبائن أنه غالٍ جداً.',
    suggest: 'استخدم سعراً مناسباً',
    backupNever: 'لا توجد نسخة احتياطية بعد. اضغط تصدير لحفظ نسخة من كل شيء.', backupOld: 'آخر نسخة احتياطية منذ {n} أيام أو أكثر. اضغط تصدير لعمل نسخة جديدة.',
    backupLast: 'آخر نسخة احتياطية: {d}', persistYes: 'هذا المتصفح يحفظ بيانات متجري بأمان.', persistNo: 'قد يمسح هذا المتصفح بيانات متجري. ثبّت التطبيق واصنع نسخاً احتياطية.',
    custMode: 'من يلعب دور هذا الزبون؟', mode_manual: 'أنا', mode_cpu: 'روبوت', modeParent: 'تغيير (للوالدين)',
    moded_manual: 'أنت تتسوّق باسم هذا الزبون وتقوم بالحساب.', moded_cpu: 'يطلب وحده وأنت بعيد. أنت تجهّز وتشحن وتسلّم.',
    favCats: 'الأشياء المفضّلة (حتى 2)', hunt: 'صيّاد التخفيضات', huntd: 'يحب التخفيضات ويغادر إذا ارتفعت الأسعار.',
    cpuInfo: 'آخر طلب: {d} · الطلبات: {n}', cpuMax: 'الحد الأقصى {n} زبائن روبوت في هذا المستوى',
    awayTitle: 'أثناء غيابك', awayOrders: 'طلبات جديدة: {n}', awayOrder1: 'طلب جديد واحد', awayNone: 'لا طلبات جديدة هذه المرة.', goOrders: 'عرض الطلبات', later: 'لاحقاً', andMore: 'و{n} أخرى',
    newTag: 'جديد', waitLong: 'ينتظر منذ وقت طويل!', lateRv: 'جميل، لكنه تأخّر كثيراً.',
    missed: 'مبيعات فاتتك', liveServe: 'اخدم الزبون', liveItems: 'أشياء', liveSold: 'اشترى {c} {i} بـ {m}', lost_wait: 'انتظر {c} طويلاً عند الصندوق وغادر بدون {i}', lost_stock: 'أراد {c} شراء {i} لكنه نفد', lost_price: 'رأى {c} أن {i} غالٍ جداً',
    lost_budget: 'لم يستطع {c} إنفاق هذا المبلغ اليوم', lost_closed: 'جاء {c} لكن المتجر كان مغلقاً', lost_busy: 'غادر {c}: طلبات كثيرة تنتظر',
    why_stock: 'نفد', why_price: 'غالٍ', why_budget: 'لا مال', why_closed: 'مغلق', why_busy: 'مزدحم',
    tipStock: 'أضف المزيد من {i} ليشتري الجميع!',
    invTitle: 'تحقّق من الفاتورة', invQ: 'كم مجموع هذا الطلب؟', invOk: 'تم التحقق من الفاتورة. جاهز!', invMiss: 'تم التجهيز. راجع الحساب في المرة القادمة!',
    report: 'تقرير الأسبوع', rating: 'النجوم', bestSeller: 'الأكثر مبيعاً',
    tip_stock: 'وجد زبائن كثيرون منتجات نافدة. أعِد تعبئة الأكثر مبيعاً أبكر.', tip_price: 'بعض الأسعار بدت مرتفعة. جرّب خصماً صغيراً أو سعراً أقل.',
    tip_closed: 'وجد الزبائن المتجر مغلقاً. اترك اللافتة على مفتوح.', tip_late: 'بعض التوصيلات كانت بطيئة. سلّم طلبات الروبوت خلال يوم.',
    tip_none: 'أسبوع هادئ. أضف منتجات وافتح المتجر ليأتي الزبائن.', tip_good: 'أسبوع رائع! أبقِ رفوفك ممتلئة وأسعارك عادلة.',
    lowStock: 'منتجات قاربت على النفاد: {n}', lowOne: 'قارب على النفاد. أعِد التعبئة قريباً!', outOne: 'نفد. لا يستطيع الزبائن شراءه.',
    planT: 'خطّط لمخزونك', planQ: 'تبيع تقريباً {a} من {i} كل يوم. كم تحتاج لمدة {d} أيام؟',
    planBuy: 'لديك {h}، إذن اشترِ {n} أخرى.', planEnough: 'لديك {h}. هذا يكفي الآن!',
    ft_cpu: 'زبائن روبوت', ft_late: 'نجوم التأخير', ft_invoice: 'التحقق من الفاتورة', ft_report: 'تقرير الأسبوع', ft_lowstock: 'تنبيه نقص المخزون', ft_plan: 'تخطيط المخزون',
    jars: 'الحصّالات', jarsHint: 'كل قطعة نقود تربحها تُقسَّم على ثلاث حصّالات. الشراء يكون دائماً من حصّالة الإنفاق.', jarsKid: 'نقودك تذهب إلى ثلاث حصّالات!',
    jarSpend: 'إنفاق', jarSave: 'ادّخار', jarShare: 'عطاء', splitT: 'من كل بيعة: {n}% للإنفاق', splitMax: 'اترك 30% على الأقل للإنفاق',
    intHint: 'حصّالة الادخار تكبر 2% كل أسبوع. المرة القادمة: {d}', intGot: 'ربحت مدّخراتك فائدة {n}!', givenSoFar: 'ما أعطيته حتى الآن: {n}',
    give: 'أعطِ', giveQ: 'من تريد أن تساعد بـ {n}؟', gaveTo: 'أعطيت {n} لـ {c}. شكراً لك!',
    cause_animals: 'ملجأ الحيوانات', cause_trees: 'زراعة الأشجار', cause_school: 'كتب المدرسة', cause_food: 'طعام للعائلات',
    unsave: 'استخدم المدّخرات', unsaveQ: 'هل تنقل كل مدّخراتك إلى الإنفاق؟', unsaveHint: 'المدّخرات تساعدك على شراء أشياء أكبر لاحقاً.', unsaved: 'نُقلت المدّخرات إلى الإنفاق',
    honQ: 'دفع {n} مبلغ {a} زيادة بالخطأ!', honHint: 'ماذا ستفعل؟', honBack: 'أعِدها له', honKeep: 'احتفظ بها',
    honBackMsg: '{n} يشكرك! الناس يثقون بالمتجر الأمين.', honKeepMsg: 'انتبه {n} لاحقاً وحزن قليلاً.',
    cmp_late: 'يقول {n} إن الطلب وصل متأخراً جداً.', cmp_damaged: 'يقول {n} إن منتجاً وصل مكسوراً.', cmpHint: 'بماذا تردّ؟',
    cmpSorry: 'اعتذر', cmpReplace: 'أرسل واحداً جديداً', cmpRefund: 'أعِد النقود ({n})', cmpNoStock: 'لا يوجد مخزون لإرسال واحد جديد',
    cmpd_sorry: 'اعتذرت. شعر الزبون بتحسّن قليلاً.', cmpd_replace: 'أرسلت واحداً جديداً. الزبون سعيد من جديد!', cmpd_refund: 'أعدت النقود. الزبون يشكرك.',
    ledger: 'دفتر الحسابات', ledgerHint: 'كل نقود دخلت وخرجت، وما بقي في حصّالة الإنفاق.', balance: 'الباقي', ledgerNone: 'لا شيء مكتوب بعد',
    lk_sale: 'بيع', lk_tip: 'بقشيش', lk_mission: 'مكافأة مهمة', lk_quest: 'مكافأة مغامرة', lk_exch: 'مكافأة الصرف', lk_keep: 'نقود زائدة احتفظت بها',
    lk_stock: 'مخزون جديد', lk_restock: 'تعبئة المخزون', lk_decor: 'ديكور', lk_refund: 'استرجاع نقود', lk_give: 'عطاء', lk_unsave: 'من المدّخرات', lk_interest: 'فائدة',
    tab_quests: 'مغامرات', tab_shop: 'المتجر', questPick: 'اختر مغامرة. أنهِها قبل أن تنتهي الأيام!', questGo: 'ابدأ', questDone: 'اكتملت المغامرة! استلم مكافأتك',
    questOver: 'انتهى وقت هذه المغامرة.', questNew: 'اختر مغامرة جديدة', questGiveUp: 'توقّف', qDays: '{n} أيام', qLeft: 'الأيام الباقية: {n}',
    q_bake: 'أسبوع سوق الحلويات', qd_bake: 'بِع أشياء كثيرة هذا الأسبوع، مثل كشك في السوق!',
    q_stars: 'متجر النجوم', qd_stars: 'أسعِد الزبائن حتى يعطوك خمس نجوم.',
    q_speedy: 'توصيل سريع', qd_speedy: 'جهّز الطلبات واشحنها وسلّمها بسرعة.',
    q_shelf: 'رفوف ممتلئة', qd_shelf: 'أضف أشياء جديدة وأعِد تعبئة رفّك.',
    q_crowd: 'أيام مزدحمة', qd_crowd: 'اخدم زبائن كثيرين.',
    q_brain: 'بطل الحساب', qd_brain: 'أجب عن أسئلة حساب المتجر بشكل صحيح.',
    q_kind: 'قلب طيّب', qd_kind: 'أعطِ حصّالة العطاء لمساعدة الآخرين.',
    qs_items: 'بِع {n} منتجات', qs_five: 'احصل على {n} تقييمات بخمس نجوم', qs_deliver: 'سلّم {n} طلبات', qs_add: 'أضف {n} منتجات جديدة', qs_restock: 'أعِد التعبئة {n} مرة',
    qs_order: 'اخدم {n} طلبات', qs_math: 'أجب عن {n} أسئلة حساب', qs_give: 'أعطِ {n} مرة',
    discQ: 'لم يُبَع {i} منذ 3 أيام. هل تجرّب خصماً؟', discNo: 'لا، شكراً', discSince: 'منذ خصم {p} على {i}: بِيع {n}',
    dplanQ: 'خطة اليوم: كم منتجاً ستبيع؟', dplanNow: 'خطة اليوم: {n} منتجات · بِعت حتى الآن: {s}', dplanBad: 'اكتب رقماً',
    dplanRev: 'بالأمس خطّطت لـ {n} وبِعت {s}.', dplanGood: 'تخمين رائع!', dplanTry: 'انظر إلى مبيعاتك لتخمّن أفضل.',
    skillsT: 'المهارات', skillsHint: 'الإجابات الصحيحة في آخر 20 سؤالاً من كل نوع.', skillsNone: 'لا توجد إجابات بعد', habitsT: 'عادات المال والتعامل مع الناس',
    sk_sum: 'الجمع', sk_change: 'إعادة الباقي', sk_profit: 'الربح', sk_invoice: 'الفواتير', sk_exch: 'الصرف', sk_plan: 'تخطيط المخزون',
    givenT: 'ما أعطاه', honestT: 'اختيارات أمينة', cmpT: 'شكاوى تمّ حلّها', questsT: 'مغامرات مكتملة', plansT: 'خطط يومية',
    b_saver: 'بطل الادخار', bd_saver: 'املأ حصّالة الادخار', b_giver: 'قلب كبير', bd_giver: 'أعطِ من حصّالة العطاء',
    b_honest: 'متجر أمين', bd_honest: 'أعِد النقود الزائدة 3 مرات', b_helper: 'بطل الزبائن', bd_helper: 'أجب عن 3 شكاوى', b_quester: 'مغامر', bd_quester: 'أنهِ مغامرة',
    ft_jars: 'الحصّالات', ft_split: 'اختيار تقسيم الحصّالات', ft_interest: 'فائدة الادخار', ft_honest: 'لحظات الأمانة', ft_complain: 'الشكاوى',
    ft_ledger: 'دفتر الحسابات', ft_quests: 'المغامرات', ft_discdec: 'قرارات الخصم', ft_dplan: 'الخطة اليومية', ft_room: 'متجر ثلاثي الأبعاد مع زبائن يدخلون', ft_idel: 'عروض المنتجات',
    itemDeals: 'عروض المنتجات', itemDealsHint: 'اختر عرضاً لكل منتج. العروض تجلب زبائن أكثر، لكنك تربح أقل من كل واحد.', dealNone: 'بدون', dealB2g1: 'اشترِ 2 واحصل على 1 مجاناً',
    freeDel: 'توصيل مجاني', freeDelHint: 'متى يكون التوصيل مجانياً؟', fd_items3: '3 منتجات أو أكثر', fd_loyal: 'الزبائن الأوفياء', coupons: 'رموز القسائم', dealGave: 'العروض وفّرت للزبائن {n}',
    roomT: 'غرفة متجرك', roomMove: 'حرّك الأشياء', roomWall: 'ورق الجدران', roomPaint: 'لون الجدار', roomFloor: 'الأرضية', roomDoor: 'لون الباب', roomItems: 'أشياء على الجدار',
    rw_paint: 'دهان', rw_stripes: 'خطوط', rw_dots: 'نقاط', rw_bricks: 'طوب', rw_panels: 'ألواح خشب', rw_tiles: 'بلاط',
    rf_wood: 'خشب', rf_checker: 'مربعات', rf_carpet: 'سجادة', rf_stone: 'حجر',
    ri_clock: 'ساعة', ri_frame: 'لوحة', ri_lights: 'فانوس', ri_lamp: 'مصباح', ri_books: 'كتب', ri_globe: 'كرة أرضية'
  }
};

// v12: shelves, stockroom, wall slots, two of each decoration, space meter, pets, rugs and floors
Object.assign(I18N.en, {
  shelvesT: 'Shelves', shelvesHint: 'Choose where each item stands. Customers only see items on a shelf.',
  sh_w: 'Wall shelf', sh_m: 'Middle shelf', sh_s: 'Stockroom', shEmpty: 'Nothing here.', standsOn: 'Where it stands',
  stockHint: 'Customers cannot see these items. Put them on a shelf to sell them.', stockN: '{n} in the stockroom', arrange: 'Arrange',
  shelfFull: 'This shelf is full. Move one item off first.', inStockroom: 'This item is in the stockroom. Put it on a shelf first.',
  wentStock: 'The shelves are full, so the new item went to the stockroom.',
  spaceT: 'Space used', spaceFull: 'The shop is too full! Put something away first.', twoMax: 'Two is the most. Put one away first.',
  wallFull: 'The wall is full. Take something down first.', boughtKept: 'Bought! It waits in your bag until there is room.', onWall: '(on the wall)',
  rugT: 'Carpet', rugHint: 'pick a colour', rf_tiles: 'Tiles', rf_marble: 'Marble', ri_mirror: 'Mirror',
  d_counter_gift: 'Gift box', d_counter_flowers: 'Flowers', d_pet_bunny: 'Bunny', d_plant_tulip: 'Tulips'
});
Object.assign(I18N.ar, {
  shelvesT: 'الرفوف', shelvesHint: 'اختر مكان كل غرض. الزبائن يرون فقط ما على الرفوف.',
  sh_w: 'رف الجدار', sh_m: 'الرف الأوسط', sh_s: 'المخزن', shEmpty: 'لا شيء هنا.', standsOn: 'مكانه',
  stockHint: 'الزبائن لا يرون هذه الأغراض. ضعها على رف لتبيعها.', stockN: '{n} في المخزن', arrange: 'رتّب',
  shelfFull: 'هذا الرف ممتلئ. أنزل غرضًا أولًا.', inStockroom: 'هذا الغرض في المخزن. ضعه على رف أولًا.',
  wentStock: 'الرفوف ممتلئة، فذهب الغرض الجديد إلى المخزن.',
  spaceT: 'المساحة المستخدمة', spaceFull: 'المتجر ممتلئ جدًا! أبعد شيئًا أولًا.', twoMax: 'اثنان هو الحد. أبعد واحدًا أولًا.',
  wallFull: 'الجدار ممتلئ. أنزل شيئًا أولًا.', boughtKept: 'تم الشراء! سينتظر في حقيبتك حتى يتوفر مكان.', onWall: '(على الجدار)',
  rugT: 'سجادة', rugHint: 'اختر لونًا', rf_tiles: 'بلاط', rf_marble: 'رخام', ri_mirror: 'مرآة',
  d_counter_gift: 'علبة هدية', d_counter_flowers: 'باقة ورد', d_pet_bunny: 'أرنب', d_plant_tulip: 'توليب'
});

// v12: shop levels, daily chest, special and seasonal customers, sticker album, pet care
Object.assign(I18N.en, {
  ft_vips: 'Special customers', ft_pets: 'Pet care', lk_pet: 'Pet food', tab_album: 'Album',
  tier_corner: 'Corner shop', tier_little: 'Little shop', tier_big: 'Big shop', tier_super: 'Super shop', tier_mega: 'Mega store',
  tierUp: 'Your shop grew! It is now a {n}', tierNext: '{n} at Lv {l}', tierTop: 'The biggest shop!',
  tu_little: 'Next: 5 places for wall things', tu_big: 'Next: 6 wall places and 4 shoppers at once', tu_super: 'Next: 2 special customers a day', tu_mega: 'Next: a golden sign and 5 shoppers at once',
  chestT: 'Daily chest', chestHint: 'Claim all of today\'s missions to open it ({d}/{n})', chestDone: 'Opened today. Come back tomorrow!', chestOpen: 'Open',
  chestGot: 'Chest opened!', streak: '{n} days in a row', streakHint: 'Open the chest every day for a bigger prize.', dailyT: 'Daily goals',
  se_winter: 'Winter season', se_spring: 'Spring season', se_summer: 'Summer season', se_autumn: 'Autumn season', se_ramadan: 'Ramadan',
  seasonHint: '{c} sell better, and there are new decorations!', seasonOver: 'This decoration comes back next season.',
  vip_chef: 'Chef Bruno', vip_teacher: 'Teacher Hana', vip_artist: 'Artist Luna', vip_gamer: 'Gamer Rex', vip_star: 'Movie star Mia', vip_collector: 'Collector Max', vip_picky: 'Picky Pip',
  'vip_s_winter': 'Snowy Sam', 'vip_s_spring': 'Blossom Bea', 'vip_s_summer': 'Beach Ben', 'vip_s_autumn': 'School Sara', 'vip_s_ramadan': 'Lantern Laila',
  vipHere: '{n} is here!', vipSee: 'See', vipWants: 'I would like {n} {c}, please!', vipPicky: 'I only buy from shops with 4 stars or more. Show me your best!',
  vipBonus: 'Pays {n}% extra for great service', vipServe: 'Serve', vipLater: 'Not today', vipNone: 'You have none on your shelves. Put some on a shelf!',
  vipLow: 'Picky Pip looked at your stars and left. Get 4 stars to win them back!', vipThanks: 'Thank you! Bonus {n}. Deliver the order from Orders.',
  pg_pets: 'Pets', pg_posters: 'Posters', pg_visitors: 'Special customers', pg_seasons: 'Seasons', pg_lucky: 'Lucky stickers',
  albumHint: 'Collect stickers by playing. A full page gives {n}', stkNew: 'New sticker in your album!', pageDone: 'Page complete!',
  petHungry: '{n} is hungry', petYum: 'Yum! Thank you!',
  d_poster_snow: 'Snowflake', d_counter_cocoa: 'Hot cocoa', d_plant_pine: 'Big pine tree', d_poster_butterfly: 'Butterfly', d_plant_blossom: 'Blossom',
  d_poster_sun: 'Beach', d_counter_ice: 'Ice cream', d_plant_palm: 'Palm tree', d_poster_leaf: 'Maple leaf', d_counter_apple: 'Apples',
  d_poster_moon: 'Crescent moon', d_counter_lantern: 'Lantern'
});
Object.assign(I18N.ar, {
  ft_vips: 'زبائن مميزون', ft_pets: 'رعاية الحيوانات', lk_pet: 'طعام الحيوان', tab_album: 'الألبوم',
  tier_corner: 'دكان الزاوية', tier_little: 'متجر صغير', tier_big: 'متجر كبير', tier_super: 'متجر رائع', tier_mega: 'متجر ضخم',
  tierUp: 'كبر متجرك! أصبح الآن {n}', tierNext: '{n} في المستوى {l}', tierTop: 'أكبر متجر!',
  tu_little: 'التالي: 5 أماكن لأشياء الجدار', tu_big: 'التالي: 6 أماكن على الجدار و4 زبائن معًا', tu_super: 'التالي: زبونان مميزان كل يوم', tu_mega: 'التالي: لافتة ذهبية و5 زبائن معًا',
  chestT: 'صندوق اليوم', chestHint: 'استلم كل مهام اليوم لتفتحه ({d}/{n})', chestDone: 'فُتح اليوم. عُد غدًا!', chestOpen: 'افتح',
  chestGot: 'فُتح الصندوق!', streak: '{n} أيام متتالية', streakHint: 'افتح الصندوق كل يوم لجائزة أكبر.', dailyT: 'أهداف اليوم',
  se_winter: 'موسم الشتاء', se_spring: 'موسم الربيع', se_summer: 'موسم الصيف', se_autumn: 'موسم الخريف', se_ramadan: 'رمضان',
  seasonHint: '{c} تُباع أكثر. زينة جديدة في متجر الديكور!', seasonOver: 'تعود هذه الزينة في موسمها القادم.',
  vip_chef: 'الطاهي برونو', vip_teacher: 'المعلمة هناء', vip_artist: 'الفنانة لونا', vip_gamer: 'اللاعب ريكس', vip_star: 'النجمة ميا', vip_collector: 'الجامع ماكس', vip_picky: 'بيب الصعب',
  'vip_s_winter': 'سامي الثلج', 'vip_s_spring': 'بيا الزهور', 'vip_s_summer': 'بن الشاطئ', 'vip_s_autumn': 'سارة المدرسة', 'vip_s_ramadan': 'ليلى الفانوس',
  vipHere: '{n} هنا!', vipSee: 'شاهد', vipWants: 'أريد {n} {c} من فضلك!', vipPicky: 'أشتري فقط من متجر تقييمه 4 نجوم أو أكثر. أرني أفضل ما لديك!',
  vipBonus: 'يدفع {n}% زيادة على الخدمة الممتازة', vipServe: 'اخدمه', vipLater: 'ليس اليوم', vipNone: 'لا يوجد منها على رفوفك. ضع بعضها على رف!',
  vipLow: 'نظر بيب إلى نجومك وغادر. احصل على 4 نجوم ليعود!', vipThanks: 'شكرًا! مكافأة {n}. وصّل الطلب من الطلبات.',
  pg_pets: 'الحيوانات', pg_posters: 'الملصقات', pg_visitors: 'زبائن مميزون', pg_seasons: 'المواسم', pg_lucky: 'ملصقات الحظ',
  albumHint: 'اجمع الملصقات وأنت تلعب. الصفحة الكاملة تعطي {n}', stkNew: 'ملصق جديد في ألبومك!', pageDone: 'اكتملت الصفحة!',
  petHungry: '{n} جائع', petYum: 'لذيذ! شكرًا!',
  d_poster_snow: 'ندفة ثلج', d_counter_cocoa: 'كاكاو ساخن', d_plant_pine: 'شجرة صنوبر كبيرة', d_poster_butterfly: 'فراشة', d_plant_blossom: 'زهرة',
  d_poster_sun: 'شاطئ', d_counter_ice: 'آيس كريم', d_plant_palm: 'نخلة', d_poster_leaf: 'ورقة قيقب', d_counter_apple: 'تفاح',
  d_poster_moon: 'هلال', d_counter_lantern: 'فانوس'
});

// v13: side shelf, warehouse, suppliers
Object.assign(I18N.en, {
  sh_m: 'Side shelf', sh_s: 'Warehouse', stockN: '{n} in the warehouse', stockHint: 'Customers cannot see these items. Put them on a shelf to sell them.',
  inStockroom: 'This item is in the warehouse. Put it on a shelf first.', wentStock: 'The shelves are full, so the new item went to the warehouse.',
  shelvesHint: 'Choose where each item stands. Customers only see items on a shelf, up to 10 of each.',
  ft_autofill: 'Shelves refill by themselves', whT: 'Warehouse', whN: 'Warehouse: {n}', onShelf: 'On the shelf: {n}/{m}',
  refillT: 'Refill', refillAllT: 'Refill all shelves', refilled: 'Refilled: {n}', nothingRefill: 'Nothing to refill.', buyMore: 'Buy more',
  supT: 'Suppliers', sup_fast: 'Speedy Supplies', sup_normal: 'Neighbour Wholesale', sup_bulk: 'Big Depot',
  supNow: 'right now', supTomorrow: 'tomorrow', supDays: 'in {n} days', supEach: '{n} each',
  supQ: 'Which supplier is the cheapest for each item?', supRight: 'Right! That one is the cheapest for each item.', supWrong: 'Not quite. Divide each price by the number of items.', supShow: 'Here are the prices for each item.',
  whFull: 'The warehouse is full ({n}). Sell or wait for space first.', supOrdered: 'Ordered {n}. It arrives {d}.', supArrived: '{n} × {i} are in the warehouse.', supCame: 'A delivery came: {n} items are in the warehouse.'
});
Object.assign(I18N.ar, {
  sh_m: 'الرف الجانبي', sh_s: 'المستودع', stockN: '{n} في المستودع', stockHint: 'الزبائن لا يرون هذه الأغراض. ضعها على رف لتبيعها.',
  inStockroom: 'هذا الغرض في المستودع. ضعه على رف أولًا.', wentStock: 'الرفوف ممتلئة، فذهب الغرض الجديد إلى المستودع.',
  shelvesHint: 'اختر مكان كل غرض. الزبائن يرون فقط ما على الرفوف، حتى 10 من كل غرض.',
  ft_autofill: 'الرفوف تمتلئ وحدها', whT: 'المستودع', whN: 'المستودع: {n}', onShelf: 'على الرف: {n}/{m}',
  refillT: 'املأ', refillAllT: 'املأ كل الرفوف', refilled: 'تمّ الملء: {n}', nothingRefill: 'لا شيء للملء.', buyMore: 'اشترِ المزيد',
  supT: 'المورّدون', sup_fast: 'المورّد السريع', sup_normal: 'تاجر الحيّ', sup_bulk: 'المخزن الكبير',
  supNow: 'الآن', supTomorrow: 'غدًا', supDays: 'بعد {n} أيام', supEach: '{n} للقطعة',
  supQ: 'أيّ مورّد أرخص للقطعة الواحدة؟', supRight: 'صحيح! هذا هو الأرخص للقطعة.', supWrong: 'ليس تمامًا. اقسم كل سعر على عدد القطع.', supShow: 'هذه أسعار القطعة الواحدة.',
  whFull: 'المستودع ممتلئ ({n}). بِع أو انتظر مكانًا أولًا.', supOrdered: 'طلبت {n}. يصل {d}.', supArrived: '{n} × {i} في المستودع.', supCame: 'وصلت شحنة: {n} قطعة في المستودع.'
});

/* v14: aquarium, parrot, the big pine tree and the full view */
Object.assign(I18N.en, {
  petsHungry: '{n} pets are hungry', slot_cage: 'Bird cage', slot_aqua: 'Aquarium', d_pet_fish: 'Aquarium fish',
  aquaDirty: 'The aquarium water is cloudy', aquaCleanB: 'Clean', aquaClean: 'Sparkling clean! The fish are happy',
  pHello: 'Hello!', pWelcome: 'Welcome!', pThanks: 'Thank you!', pBye: 'Bye bye!', pShop: 'Welcome to {n}!',
  fullOn: 'Full view', fullOff: 'Close full view', fullTurn: 'Turn your phone',
  lookT: 'Graphics on this device', look_auto: 'Auto', look_real: 'Realistic', look_full: 'High', look_light: 'Low', lookHint: 'Low is smoother on older phones.',
  treeT: 'Tree decorations', tree_auto: 'Season', tree_winter: 'Winter', tree_ramadan: 'Ramadan', tree_eid: 'Eid', tree_spring: 'Spring',
  tree_summer: 'Summer', tree_autumn: 'Autumn', tree_party: 'Party', tree_none: 'Plain'
});
Object.assign(I18N.ar, {
  petsHungry: 'حيوانات جائعة: {n}', slot_cage: 'قفص الطائر', slot_aqua: 'حوض السمك', d_pet_fish: 'أسماك الحوض',
  aquaDirty: 'ماء الحوض أصبح عكراً', aquaCleanB: 'نظّف', aquaClean: 'نظيف ولامع! الأسماك سعيدة',
  pHello: 'مرحباً!', pWelcome: 'أهلاً وسهلاً!', pThanks: 'شكراً!', pBye: 'مع السلامة!', pShop: 'أهلاً بكم في {n}!',
  fullOn: 'عرض كامل', fullOff: 'إغلاق العرض الكامل', fullTurn: 'أدِر هاتفك',
  lookT: 'الرسومات على هذا الجهاز', look_auto: 'تلقائي', look_real: 'واقعية', look_full: 'عالية', look_light: 'منخفضة', lookHint: 'المنخفضة أسلس على الهواتف القديمة.',
  treeT: 'زينة الشجرة', tree_auto: 'الموسم', tree_winter: 'الشتاء', tree_ramadan: 'رمضان', tree_eid: 'العيد', tree_spring: 'الربيع',
  tree_summer: 'الصيف', tree_autumn: 'الخريف', tree_party: 'حفلة', tree_none: 'بدون زينة'
});

/* v15: deals corner, shop signs, furniture materials, event decorations */
Object.assign(I18N.en, {
  saleT: 'SALE', sgt_sale: 'SALE', sgt_disc: 'DISCOUNT', sgt_new: 'NEW', sgt_half: '-50%',
  ri_sg_sale: 'Sale sign', ri_sg_disc: 'Discount sign', ri_sg_new: 'New sign', ri_sg_half: 'Half price sign',
  roomMat: 'Shelves, desk and aquarium stand', rm_oak: 'Oak', rm_walnut: 'Walnut', rm_white: 'White', rm_pink: 'Pink', rm_mint: 'Mint', rm_sky: 'Sky blue', rm_shop: 'Shop colour', rm_marble: 'Marble',
  evtT: 'Event decorations (tree, shelves, desk)',
  dcT: 'Deals corner', dcHint: 'Items with a deal go on the side shelf, under a SALE banner.', dcOn: 'Deals corner is open', dcOff: 'Deals corner is closed', dcKeep: 'Items with a deal stay in the deals corner. Close the corner or remove the deal first.'
});
Object.assign(I18N.ar, {
  saleT: 'تخفيضات', sgt_sale: 'تخفيضات', sgt_disc: 'خصم', sgt_new: 'جديد', sgt_half: '-50%',
  ri_sg_sale: 'لافتة تخفيضات', ri_sg_disc: 'لافتة خصم', ri_sg_new: 'لافتة جديد', ri_sg_half: 'لافتة نصف السعر',
  roomMat: 'الرفوف والطاولة وقاعدة الحوض', rm_oak: 'بلوط', rm_walnut: 'جوز', rm_white: 'أبيض', rm_pink: 'وردي', rm_mint: 'نعناعي', rm_sky: 'أزرق سماوي', rm_shop: 'لون المتجر', rm_marble: 'رخام',
  evtT: 'زينة المناسبات (الشجرة، الرفوف، الطاولة)',
  dcT: 'ركن العروض', dcHint: 'المنتجات التي عليها عرض توضع على الرف الجانبي تحت لافتة التخفيضات.', dcOn: 'تم فتح ركن العروض', dcOff: 'تم إغلاق ركن العروض', dcKeep: 'المنتجات التي عليها عرض تبقى في ركن العروض. أغلق الركن أو ألغِ العرض أولاً.'
});

/* v17: people. The avatar maker for the shopkeeper and the customers */
Object.assign(I18N.en, {
  avKeeper: 'My shopkeeper', avCust: 'Look of {n}', avNew: 'New look', avEdit: 'Change look', avKeeperB: 'My shopkeeper',
  av_t0: 'Face', av_t1: 'Hair', av_t2: 'Clothes', av_t3: 'Shoes', av_t4: 'Hats', av_t5: 'Extras',
  avSkin: 'Skin', avGlasses: 'Glasses', avHair: 'Hair style', avHc: 'Hair colour', avTop: 'Top', avTc: 'Top colour', avBottom: 'Bottom', avBc: 'Bottom colour',
  avShoes: 'Shoe colour', avHat: 'Hat', avHatc: 'Hat colour', avExtra: 'Extra', avXc: 'Extra colour',
  avRnd: 'Surprise me', avUni: 'Shop cap and apron', avUniHint: 'The shop cap shows your mascot badge.', avUniOn: 'The shop cap is on. Turn it off to wear your own hat.',
  avTurnL: 'Turn left', avTurnR: 'Turn right', avSaved: 'New look saved',
  hair_short: 'Short', hair_buzz: 'Buzz', hair_spiky: 'Spiky', hair_bob: 'Bob', hair_long: 'Long', hair_pony: 'Ponytail', hair_buns: 'Buns', hair_braids: 'Braids', hair_curly: 'Curly', hair_afro: 'Big curls',
  top_tee: 'T-shirt', top_stripes: 'Stripes', top_hoodie: 'Hoodie', top_jacket: 'Jacket', top_dress: 'Dress', top_abaya: 'Long dress',
  bot_pants: 'Trousers', bot_shorts: 'Shorts', bot_skirt: 'Skirt',
  hat_none: 'None', hat_cap: 'Cap', hat_beanie: 'Beanie', hat_hijab: 'Hijab', hat_bow: 'Bow', hat_band: 'Headband', hat_headphones: 'Headphones',
  gl_none: 'None', gl_round: 'Round', gl_square: 'Square', gl_sun: 'Sunglasses',
  ex_none: 'None', ex_scarf: 'Scarf', ex_backpack: 'Backpack', ex_bag: 'Bag'
});
Object.assign(I18N.ar, {
  avKeeper: 'صاحب المتجر', avCust: 'مظهر {n}', avNew: 'مظهر جديد', avEdit: 'غيّر المظهر', avKeeperB: 'صاحب المتجر',
  av_t0: 'الوجه', av_t1: 'الشعر', av_t2: 'الملابس', av_t3: 'الحذاء', av_t4: 'القبعات', av_t5: 'إضافات',
  avSkin: 'لون البشرة', avGlasses: 'النظارات', avHair: 'تسريحة الشعر', avHc: 'لون الشعر', avTop: 'القطعة العلوية', avTc: 'لون القطعة العلوية', avBottom: 'القطعة السفلية', avBc: 'لون القطعة السفلية',
  avShoes: 'لون الحذاء', avHat: 'القبعة', avHatc: 'لون القبعة', avExtra: 'إضافة', avXc: 'لون الإضافة',
  avRnd: 'فاجئني', avUni: 'قبعة المتجر والمريلة', avUniHint: 'على قبعة المتجر شارة رفيقك.', avUniOn: 'قبعة المتجر مفعّلة. أوقفها لتلبس قبعتك الخاصة.',
  avTurnL: 'أدِر لليسار', avTurnR: 'أدِر لليمين', avSaved: 'تم حفظ المظهر الجديد',
  hair_short: 'قصير', hair_buzz: 'محلوق', hair_spiky: 'مدبب', hair_bob: 'بوب', hair_long: 'طويل', hair_pony: 'ذيل حصان', hair_buns: 'كعكتان', hair_braids: 'ضفائر', hair_curly: 'مجعد', hair_afro: 'تجاعيد كبيرة',
  top_tee: 'قميص', top_stripes: 'مخطط', top_hoodie: 'هودي', top_jacket: 'سترة', top_dress: 'فستان', top_abaya: 'فستان طويل',
  bot_pants: 'بنطال', bot_shorts: 'شورت', bot_skirt: 'تنورة',
  hat_none: 'بدون', hat_cap: 'قبعة رياضية', hat_beanie: 'قبعة صوف', hat_hijab: 'حجاب', hat_bow: 'فيونكة', hat_band: 'طوق شعر', hat_headphones: 'سماعات',
  gl_none: 'بدون', gl_round: 'دائرية', gl_square: 'مربعة', gl_sun: 'نظارة شمسية',
  ex_none: 'بدون', ex_scarf: 'وشاح', ex_backpack: 'حقيبة ظهر', ex_bag: 'حقيبة يد'
});
/* v18: the Arrange screen (move and turn every piece of furniture) */
Object.assign(I18N.en, {
  arrT: 'Arrange your shop', arrClosed: 'Shop closed while you arrange', arrHint: 'Tap something to move it', arrDrag: 'Drag to move · turn with the buttons',
  arrWall: 'Slides along the walls', arrView: 'View', arrUndo: 'Undo', arrTurn: 'Turn',
  lay_side: 'Side cabinet', lay_counter: 'Counter', lay_shelf: 'Wall shelf',
  lay_door: 'Blocks the door!', lay_keeper: 'The keeper needs space here', lay_counterR: "Customers can't reach the counter", lay_shelfR: "Customers can't reach the shelf",
  lay_over: 'Something is already here', lay_wall: "It can't go here", lay_moved: 'Moved to the nearest free spot', lay_full: 'No free spot. It went back.',
  spaceFull: 'No free spot on the floor! Put something away or move things first.'
});
Object.assign(I18N.ar, {
  arrT: 'رتّب متجرك', arrClosed: 'المتجر مغلق أثناء الترتيب', arrHint: 'اضغط على شيء لتحريكه', arrDrag: 'اسحب للتحريك · أدِر بالأزرار',
  arrWall: 'يتحرك على الجدران', arrView: 'المنظر', arrUndo: 'تراجع', arrTurn: 'أدِر',
  lay_side: 'الخزانة الجانبية', lay_counter: 'الطاولة', lay_shelf: 'رف الحائط',
  lay_door: 'يسدّ الباب!', lay_keeper: 'يحتاج البائع إلى مكان هنا', lay_counterR: 'الزبائن لا يصلون إلى الطاولة', lay_shelfR: 'الزبائن لا يصلون إلى الرف',
  lay_over: 'يوجد شيء هنا', lay_wall: 'لا يمكن وضعه هنا', lay_moved: 'انتقل إلى أقرب مكان فارغ', lay_full: 'لا يوجد مكان فارغ. عاد إلى مكانه.',
  spaceFull: 'لا يوجد مكان فارغ على الأرض! أبعد شيئًا أو حرّك الأشياء أولًا.'
});
/* v19: the storage tray, ready-made layouts, a room that grows with the shop */
Object.assign(I18N.en, {
  arrTray: 'Storage', arrTrayEmpty: 'Everything you own is out in your shop.', arrAway: 'Put away', arrLayouts: 'Layouts',
  lay_awayDone: 'Put away in your storage', layT: 'Ready-made layouts', layHint: 'Pick one to try it. Undo brings yours back.',
  lp_reset: 'Start again', lp_walk: 'Big walkway', lp_cosy: 'Cosy corner', lp_market: 'Market', lp_done: 'New layout! Move things to make it yours.',
  roomGrew: 'Your shop grew! The room is bigger now.'
});
Object.assign(I18N.ar, {
  arrTray: 'المخزن', arrTrayEmpty: 'كل ما تملكه موجود في متجرك.', arrAway: 'أبعِده', arrLayouts: 'ترتيبات',
  lay_awayDone: 'وُضع في مخزنك', layT: 'ترتيبات جاهزة', layHint: 'اختر واحدًا لتجربته. زر التراجع يعيد ترتيبك.',
  lp_reset: 'من جديد', lp_walk: 'ممر واسع', lp_cosy: 'ركن مريح', lp_market: 'سوق', lp_done: 'ترتيب جديد! حرّك الأشياء لتجعله خاصًا بك.',
  roomGrew: 'كبر متجرك! أصبحت الغرفة أكبر.'
});
/* v21: slower levels, the shop road, the full view's menu, pet sounds */
Object.assign(I18N.en, {
  fmenu: 'Menu', rdNext: 'Lv {l}:', rdSoon: 'coming soon', rdAll: 'All the stops on my road', rdCurve: 'XP for one level: Lv 1-10 = 100 · 11-20 = 250 · 21-30 = 500 · 31-50 = 800 · then 1,200',
  rd_helper1: 'Hire your first helper', rd_side: 'Buy the side shelves', rd_island: 'Buy an island shelf', rd_wh: 'Warehouse racks + a second helper',
  rd_truck: 'A bigger delivery truck', rd_wh2: 'Make the warehouse bigger', rd_pets: 'Pet houses and a playground', rd_cafe: 'Open a second business: a café',
  petSndT: 'Pet sounds'
});
Object.assign(I18N.ar, {
  fmenu: 'القائمة', rdNext: 'المستوى {l}:', rdSoon: 'قريبًا', rdAll: 'كل محطات طريقي', rdCurve: 'نقاط الخبرة لكل مستوى: 1-10 = 100 · 11-20 = 250 · 21-30 = 500 · 31-50 = 800 · ثم 1200',
  rd_helper1: 'وظّف مساعدك الأول', rd_side: 'اشترِ الرفوف الجانبية', rd_island: 'اشترِ رفًّا وسطيًّا', rd_wh: 'رفوف المستودع + مساعد ثانٍ',
  rd_truck: 'شاحنة توصيل أكبر', rd_wh2: 'كبّر المستودع', rd_pets: 'بيوت للحيوانات وساحة لعب', rd_cafe: 'افتح عملًا ثانيًا: مقهى',
  petSndT: 'أصوات الحيوانات'
});
/* v22: avatar maker 2 (faces, more hair, hats and clothes, patterns, ages, the keeper's greeting, saved looks) */
Object.assign(I18N.en, {
  av_t6: 'Body', avEyes: 'Eyes', avMouth: 'Mouth', avBrows: 'Eyebrows', avFx: 'Cheeks', avBeard: 'Beard', avAge: 'Age', avPat: 'Pattern', avPose: 'Greeting',
  avPoseHint: 'What your shopkeeper does now and then to greet customers.', avLooks: 'My saved looks', avKeep: 'Save this look', avKept: 'Look saved in your list', avDelL: 'Remove this saved look', avFull: 'You can keep 8 looks. Remove one first.',
  eye_dot: 'Round', eye_happy: 'Happy', eye_big: 'Big', eye_sleepy: 'Sleepy', eye_wink: 'Wink',
  mou_smile: 'Smile', mou_grin: 'Big grin', mou_open: 'Wow!', mou_tongue: 'Silly', mou_calm: 'Calm',
  brow_soft: 'Soft', brow_thick: 'Thick', brow_raised: 'Raised', brow_none: 'None',
  fx_cheeks: 'Pink cheeks', fx_freckles: 'Freckles', fx_both: 'Both', fx_plain: 'None',
  beard_none: 'None', beard_moustache: 'Moustache', beard_short: 'Short beard', beard_full: 'Big beard',
  age_kid: 'Kid', age_teen: 'Teen', age_adult: 'Grown-up', age_grand: 'Grandparent',
  pat_plain: 'Plain', pat_stripes: 'Stripes', pat_dots: 'Dots', pat_checks: 'Checks', pat_stars: 'Stars',
  pose_stand: 'Wave', pose_wave: 'Big wave', pose_cheer: 'Cheer', pose_thumbs: 'Thumbs up',
  hair_side: 'Side sweep', hair_mohawk: 'Mohawk', hair_topknot: 'Top knot', hair_wavy: 'Long waves', hair_bald: 'Bald',
  top_polo: 'Polo shirt', top_overalls: 'Overalls', top_jersey: 'Football shirt', top_gandoura: 'Gandoura',
  hat_chef: 'Chef hat', hat_beret: 'Beret', hat_sunhat: 'Sun hat', hat_chechia: 'Chechia', hat_kufi: 'Kufi',
  ex_necklace: 'Necklace', ex_earrings: 'Earrings', ex_watch: 'Watch'
});
Object.assign(I18N.ar, {
  av_t6: 'الجسم', avEyes: 'العيون', avMouth: 'الفم', avBrows: 'الحواجب', avFx: 'الخدود', avBeard: 'اللحية', avAge: 'العمر', avPat: 'النقشة', avPose: 'التحية',
  avPoseHint: 'ما يفعله صاحب المتجر من حين لآخر ليحيّي الزبائن.', avLooks: 'مظاهري المحفوظة', avKeep: 'احفظ هذا المظهر', avKept: 'حُفظ المظهر في قائمتك', avDelL: 'احذف هذا المظهر', avFull: 'يمكنك حفظ 8 مظاهر. احذف واحدًا أولًا.',
  eye_dot: 'دائرية', eye_happy: 'سعيدة', eye_big: 'كبيرة', eye_sleepy: 'نعسانة', eye_wink: 'غمزة',
  mou_smile: 'ابتسامة', mou_grin: 'ضحكة كبيرة', mou_open: 'واو!', mou_tongue: 'مازح', mou_calm: 'هادئ',
  brow_soft: 'ناعمة', brow_thick: 'كثيفة', brow_raised: 'مرفوعة', brow_none: 'بدون',
  fx_cheeks: 'خدود وردية', fx_freckles: 'نمش', fx_both: 'الاثنان', fx_plain: 'بدون',
  beard_none: 'بدون', beard_moustache: 'شارب', beard_short: 'لحية قصيرة', beard_full: 'لحية كبيرة',
  age_kid: 'طفل', age_teen: 'مراهق', age_adult: 'بالغ', age_grand: 'جد أو جدة',
  pat_plain: 'سادة', pat_stripes: 'خطوط', pat_dots: 'نقاط', pat_checks: 'مربعات', pat_stars: 'نجوم',
  pose_stand: 'تلويحة', pose_wave: 'تلويحة كبيرة', pose_cheer: 'هتاف', pose_thumbs: 'إبهام للأعلى',
  hair_side: 'مائل للجانب', hair_mohawk: 'موهوك', hair_topknot: 'كعكة عالية', hair_wavy: 'طويل مموج', hair_bald: 'أصلع',
  top_polo: 'قميص بولو', top_overalls: 'سالوبيت', top_jersey: 'قميص كرة القدم', top_gandoura: 'قندورة',
  hat_chef: 'قبعة طاهٍ', hat_beret: 'بيريه', hat_sunhat: 'قبعة شمس', hat_chechia: 'شاشية', hat_kufi: 'طاقية',
  ex_necklace: 'قلادة', ex_earrings: 'أقراط', ex_watch: 'ساعة'
});
/* v23: the lower wall, carpets, furniture with product places, the pet corner, a bigger room */
Object.assign(I18N.en, {
  dadoT: 'Lower wall (both walls)', rd_zel_b: 'Zellige blue', rd_zel_g: 'Zellige green', rd_mosaic: 'Sea mosaic', rd_stripes: 'Painted stripes', rd_wood: 'Wood panels', rd_marble: 'Marble',
  rr_oval: 'Classic oval', rr_round_s: 'Small round', rr_stripes_m: 'Medium stripes', rr_kilim_m: 'Medium kilim', rr_round_l: 'Large round', rr_kilim_l: 'Large kilim',
  furnT: 'Furniture and room', furnHint: 'More places = more products on show = more customers. New furniture goes into the shop at once; move it with Arrange.',
  fuShop: 'Shop furniture', fuPets: 'Pet corner', fu_side2: 'Second side shelf', fu_basket: 'Sale basket', fu_island: 'Island shelf', fu_fridge: 'Cold fridge', fu_stand: 'Fruit & bread stand',
  fu_dogh: 'Big dog house', fu_cattw: 'Cat tower', fu_play: 'Pet playground', fuh_dogh: 'With your pet’s name', fuh_cattw: 'Three floors to climb and nap', fuh_play: 'A slide and a ball pit',
  fuPlaces: '+{n} product places', fuIn: 'In the shop', fuTrayB: 'In the tray', fuBought: '{x} is in your shop!', fuTray: 'No free spot: {x} waits in the Arrange tray',
  szT: 'Shop size', szNow: 'Now:', szDim: '{a} × {b} m', szHint: 'A bigger floor for more furniture', szMax: 'Your shop is as big as it gets', szFirst: 'Buy the size before first',
  coldT: 'COLD', sh_side2: 'Second side shelf'
});
Object.assign(I18N.ar, {
  dadoT: 'أسفل الجدار (الجداران)', rd_zel_b: 'زليج أزرق', rd_zel_g: 'زليج أخضر', rd_mosaic: 'فسيفساء البحر', rd_stripes: 'خطوط ملونة', rd_wood: 'ألواح خشب', rd_marble: 'رخام',
  rr_oval: 'بيضاوي كلاسيكي', rr_round_s: 'دائري صغير', rr_stripes_m: 'مخطط متوسط', rr_kilim_m: 'كليم متوسط', rr_round_l: 'دائري كبير', rr_kilim_l: 'كليم كبير',
  furnT: 'الأثاث والغرفة', furnHint: 'أماكن أكثر = منتجات أكثر معروضة = زبائن أكثر. الأثاث الجديد يدخل المتجر فورًا، وتحرّكه من «رتّب».',
  fuShop: 'أثاث المتجر', fuPets: 'ركن الحيوانات', fu_side2: 'رف جانبي ثانٍ', fu_basket: 'سلة التخفيضات', fu_island: 'رف وسطي', fu_fridge: 'ثلاجة باردة', fu_stand: 'كشك الفواكه والخبز',
  fu_dogh: 'بيت كلب كبير', fu_cattw: 'برج القطط', fu_play: 'ملعب الحيوانات', fuh_dogh: 'عليه اسم حيوانك', fuh_cattw: 'ثلاثة طوابق للتسلق والنوم', fuh_play: 'زحليقة وحوض كرات',
  fuPlaces: '+{n} أماكن للمنتجات', fuIn: 'في المتجر', fuTrayB: 'في الصندوق', fuBought: '{x} في متجرك الآن!', fuTray: 'لا مكان فارغ: {x} ينتظر في صندوق «رتّب»',
  szT: 'حجم المتجر', szNow: 'الآن:', szDim: '{a} × {b} م', szHint: 'أرضية أكبر لأثاث أكثر', szMax: 'متجرك بأكبر حجم ممكن', szFirst: 'اشترِ الحجم الذي قبله أولًا',
  coldT: 'بارد', sh_side2: 'رف جانبي ثانٍ'
});
/* v24: helpers with a daily wage, the warehouse room, weekly bills and the real profit */
Object.assign(I18N.en, {
  ft_staff: 'Helpers, warehouse and bills', h1Name: 'Sara', h2Name: 'Adam', job_fill: 'Shelf helper', job_cash: 'Second till',
  jobH_fill: 'Fills the shelves from the warehouse when they run low', jobH_cash: 'Serves at the second till: more customers and faster turns',
  wageDay: '{n} a day', atHome: 'at home today', working: 'working', dress: 'Clothes', letGo: 'Let go', hire: 'Hire',
  needCounter2: 'Buy the second till first', staffT: 'Helpers', hired: '{n} works in your shop now!', letGoQ: 'Let this helper go? You can hire again later.',
  wageHint: 'Helpers are paid every day they work. If the cash runs short, they stay at home that day.',
  billsT: 'Bills every week', rentT: 'Rent', powerT: 'Electricity', wagesWeek: 'Wages this week', oweT: 'Still to pay',
  billsHint: 'Bills come once a week. A bigger room costs more rent; the cold fridge uses more electricity.',
  wagesPaid: 'Wages paid: {n}', helperHome: 'Not enough cash: {n} stays at home today', billsPaid: 'Weekly bills paid: {n}', billsOwe: 'Bills: {n}. Still to pay: {o}',
  backShop: 'Back to the shop', shopT: 'Shop', whDeliv: 'Deliveries', whNew: 'New!', whRackN: 'Rack {n}',
  whRacks: '{n} of {m} racks · each rack holds {b} more', whH1: '{n} brings things to the shelves', whH1home: '{n} is at home today',
  whFillB: 'Fill shelf', whOrderB: 'Order', whRackB: 'Buy rack {n}', whRackH: '+{b} places in the warehouse',
  whBigB: 'Bigger warehouse', whBigH: 'Room for {n} racks', whTruckB: 'Own truck', whTruckH: 'Double packs and 10% off every order',
  whGot_rack: 'A new rack in the warehouse!', whGot_big: 'Your warehouse is bigger!', whGot_truck: 'Your own truck brings the orders!',
  racksMax: 'The warehouse is full of racks', racksFull: 'No room for more racks: buy the bigger warehouse',
  fu_counter2: 'Second till', fuh_counter2: 'Your second helper serves here',
  lk_wage: 'Wages', lk_rent: 'Rent', lk_power: 'Electricity', realT: 'Real profit this week', goodsProfit: 'Profit on sales', realProfit: 'Real profit', perM2H: 'Money per m² of floor',
  h1Week: 'Shelves filled by {n}: {k}', h2Week: 'Orders served by {n}: {k}'
});
Object.assign(I18N.ar, {
  ft_staff: 'المساعدون والمستودع والفواتير', h1Name: 'سارة', h2Name: 'آدم', job_fill: 'مساعد الرفوف', job_cash: 'الصندوق الثاني',
  jobH_fill: 'يملأ الرفوف من المستودع عندما تقلّ', jobH_cash: 'يخدم في الصندوق الثاني: زبائن أكثر ودور أسرع',
  wageDay: '{n} في اليوم', atHome: 'في البيت اليوم', working: 'يعمل', dress: 'الملابس', letGo: 'إنهاء العمل', hire: 'وظّف',
  needCounter2: 'اشترِ الصندوق الثاني أولًا', staffT: 'المساعدون', hired: '{n} يعمل في متجرك الآن!', letGoQ: 'هل تُنهي عمل هذا المساعد؟ يمكنك توظيفه لاحقًا.',
  wageHint: 'يُدفع للمساعد كل يوم يعمل فيه. إذا لم يكفِ المال، يبقى في البيت ذلك اليوم.',
  billsT: 'الفواتير كل أسبوع', rentT: 'الإيجار', powerT: 'الكهرباء', wagesWeek: 'أجور هذا الأسبوع', oweT: 'باقٍ للدفع',
  billsHint: 'تأتي الفواتير مرة كل أسبوع. الغرفة الأكبر إيجارها أكثر، والثلاجة تستهلك كهرباء أكثر.',
  wagesPaid: 'دُفعت الأجور: {n}', helperHome: 'المال لا يكفي: {n} يبقى في البيت اليوم', billsPaid: 'دُفعت فواتير الأسبوع: {n}', billsOwe: 'الفواتير: {n}. باقٍ للدفع: {o}',
  backShop: 'العودة إلى المتجر', shopT: 'المتجر', whDeliv: 'التوصيل', whNew: 'جديد!', whRackN: 'رف {n}',
  whRacks: '{n} من {m} رفوف · كل رف يتسع لـ {b} أكثر', whH1: '{n} ينقل الأشياء إلى الرفوف', whH1home: '{n} في البيت اليوم',
  whFillB: 'املأ الرف', whOrderB: 'اطلب', whRackB: 'اشترِ الرف {n}', whRackH: '+{b} مكانًا في المستودع',
  whBigB: 'مستودع أكبر', whBigH: 'مكان لـ {n} رفوف', whTruckB: 'شاحنتك الخاصة', whTruckH: 'علب مضاعفة وخصم 10% على كل طلب',
  whGot_rack: 'رف جديد في المستودع!', whGot_big: 'مستودعك أصبح أكبر!', whGot_truck: 'شاحنتك الخاصة تحضر الطلبات!',
  racksMax: 'المستودع ممتلئ بالرفوف', racksFull: 'لا مكان لرفوف أخرى: اشترِ المستودع الأكبر',
  fu_counter2: 'الصندوق الثاني', fuh_counter2: 'مساعدك الثاني يخدم هنا',
  lk_wage: 'الأجور', lk_rent: 'الإيجار', lk_power: 'الكهرباء', realT: 'الربح الحقيقي هذا الأسبوع', goodsProfit: 'الربح من المبيعات', realProfit: 'الربح الحقيقي', perM2H: 'المال لكل م² من الأرضية',
  h1Week: 'رفوف ملأها {n}: {k}', h2Week: 'طلبات خدمها {n}: {k}'
});
/* v25: advertising, the bank loan, the reviews */
Object.assign(I18N.en, {
  ft_ads: 'Advertising and reviews', ft_loan: 'Bank loan',
  adsT: 'Advertise my shop', adsHint: 'Spend money to bring more customers, then check if it paid off.',
  ad_flyer: 'Flyers', ad_poster: 'Big street poster', ad_radio: 'Radio ad', ad_social: 'Social post',
  adEffect: '+{n} customers a day · {d} days', adUntil: 'Running until {d}', adGo: '{x}: more customers are on their way!',
  adPaidQ: 'Did the {x} pay off?', adSoFar: '{x} so far', adCost: 'Cost', adExtra: 'Extra customers', adProfit: 'Profit from their orders', adResult: 'Result', adYes: 'yes!', adNo: 'not this time',
  bankT: 'The bank', loanWant: 'I want to borrow', loanGet: 'I get today', loanEachN: 'I pay each week, for {n} weeks', loanBack: 'I pay back in all', loanCost: 'The loan costs me', loanRate: 'interest, {n}%',
  loanWarn: 'The bank wants its {n} every week, even on quiet weeks with few customers.', loanTake: 'Borrow', loanNo: 'Not now', loanGot: 'The bank gave you {n}',
  loanNow: 'My loan: {n}', loanWeeks: '{k} of {n} weeks paid', loanEach: 'Each week', loanLeft: 'Still to pay', loanPayAll: 'Pay it all now', loanPaid: 'Loan payment: {n}', loanDone: 'The loan is paid back!',
  reviewsT: 'Reviews', rvFrom: '{s} from {n}', rvNone: 'No reviews yet. Deliver orders and customers will tell what they think.',
  rvFx: '4.5 stars or more: +2 customers a day. Under 3.5: customers start to go to other shops.',
  rvSorryB: 'Say sorry', rvSorried: 'You said sorry', rvSorryT: '{n} feels better', rvToday: 'today', rvYest: 'yesterday', rvDays: '{n} days ago',
  lost_stars: '{c} went to another shop (low stars)', lk_ad: 'Advertising', lk_loan: 'Loan payment', lk_loanin: 'Bank loan',
  rl_sale: 'Sales', rl_tip: 'Tips', rl_stock: 'Stock I bought', rl_rent: 'Rent', rl_power: 'Electricity', rl_wage: 'Wages', rl_ad: 'Advertising', rl_loan: 'Loan payment',
  perM2: '{n} per m² this week', lastWeek: 'last week {n}', h2Q: 'Question: wages were {w}. Was hiring {n} worth it?'
});
Object.assign(I18N.ar, {
  ft_ads: 'الإعلانات والتقييمات', ft_loan: 'قرض البنك',
  adsT: 'أعلن عن متجري', adsHint: 'أنفق المال لتجلب زبائن أكثر، ثم تحقّق: هل كان مربحًا؟',
  ad_flyer: 'منشورات', ad_poster: 'ملصق كبير في الشارع', ad_radio: 'إعلان في الراديو', ad_social: 'منشور على الإنترنت',
  adEffect: '+{n} زبائن في اليوم · {d} أيام', adUntil: 'يستمر حتى {d}', adGo: '{x}: زبائن جدد في الطريق!',
  adPaidQ: 'هل ربحت من {x}؟', adSoFar: '{x} حتى الآن', adCost: 'التكلفة', adExtra: 'زبائن إضافيون', adProfit: 'الربح من طلباتهم', adResult: 'النتيجة', adYes: 'نعم!', adNo: 'ليس هذه المرة',
  bankT: 'البنك', loanWant: 'أريد أن أقترض', loanGet: 'آخذ اليوم', loanEachN: 'أدفع كل أسبوع، لمدة {n} أسابيع', loanBack: 'أردّ في المجموع', loanCost: 'القرض يكلّفني', loanRate: 'فائدة {n}%',
  loanWarn: 'البنك يريد {n} كل أسبوع، حتى في الأسابيع الهادئة القليلة الزبائن.', loanTake: 'اقترض', loanNo: 'ليس الآن', loanGot: 'أعطاك البنك {n}',
  loanNow: 'قرضي: {n}', loanWeeks: 'دُفع {k} من {n} أسابيع', loanEach: 'كل أسبوع', loanLeft: 'باقٍ للدفع', loanPayAll: 'ادفع الكل الآن', loanPaid: 'دفعة القرض: {n}', loanDone: 'سُدّد القرض!',
  reviewsT: 'التقييمات', rvFrom: '{s} من {n}', rvNone: 'لا تقييمات بعد. سلّم الطلبات وسيقول الزبائن رأيهم.',
  rvFx: '4.5 نجوم أو أكثر: +2 زبائن في اليوم. أقل من 3.5: يبدأ الزبائن بالذهاب إلى متاجر أخرى.',
  rvSorryB: 'اعتذر', rvSorried: 'اعتذرت', rvSorryT: '{n} أصبح أسعد', rvToday: 'اليوم', rvYest: 'أمس', rvDays: 'منذ {n} أيام',
  lost_stars: 'ذهب {c} إلى متجر آخر (نجوم قليلة)', lk_ad: 'إعلان', lk_loan: 'دفعة القرض', lk_loanin: 'قرض البنك',
  rl_sale: 'المبيعات', rl_tip: 'البقشيش', rl_stock: 'البضاعة التي اشتريتها', rl_rent: 'الإيجار', rl_power: 'الكهرباء', rl_wage: 'الأجور', rl_ad: 'الإعلانات', rl_loan: 'دفعة القرض',
  perM2: '{n} لكل م² هذا الأسبوع', lastWeek: 'الأسبوع الماضي {n}', h2Q: 'سؤال: الأجور كانت {w}. هل كان توظيف {n} مفيدًا؟'
});
/* v26: the warehouse door in the shop */
Object.assign(I18N.en, { empOnly: 'Employees only' });
Object.assign(I18N.ar, { empOnly: 'للموظفين فقط' });
/* v27: Sara at work, the truck, the ad sign and the star board */
Object.assign(I18N.en, { rvBoard: 'Our stars', saraDay: "{n}'s day", sdFill: 'Shelves filled', sdUnload: 'Boxes unloaded from the truck', sdLoad: 'Parcels loaded on the truck',
  sdHint: 'When a parcel is shipped or new supplies come, watch the warehouse: the truck comes to the door.', sdNone: 'Nothing yet today.' });
Object.assign(I18N.ar, { rvBoard: 'نجومنا', saraDay: 'يوم {n}', sdFill: 'رفوف ملأتها', sdUnload: 'صناديق أنزلتها من الشاحنة', sdLoad: 'طرود حمّلتها في الشاحنة',
  sdHint: 'عندما يُشحن طرد أو تصل بضاعة جديدة، انظر إلى المستودع: الشاحنة تأتي إلى الباب.', sdNone: 'لا شيء بعد اليوم.' });
/* v28: the lounge (breakfast and café time; lunch and dinner come in v29) */
Object.assign(I18N.en, {
  rd_cafe: 'Open a second business: a lounge (food and drinks)', ft_lounge: 'The lounge (second business)', ft_lgearly: 'Lounge before Level 50',
  lk_lgsale: 'Lounge sale', lk_lgtip: 'Lounge tip', lk_lgbuy: 'Lounge food', rl_lgsale: 'Lounge sales', rl_lgtip: 'Lounge tips', rl_lgbuy: 'Lounge food I bought',
  lgT: 'Lounge', lgClose: 'Close', lgTotal: 'Total', lgCheap: 'Cheap', lgFair: 'Fair', lgDearP: 'Dear',
  lgm_bk: 'Breakfast', lgm_cafe: 'Café time', lgm_lunch: 'Lunch', lgm_dinner: 'Dinner',
  lgd_hotchoc: 'Hot chocolate', lgd_juice: 'Orange juice', lgd_croissant: 'Croissant', lgd_eggs: 'Eggs on toast', lgd_minttea: 'Mint tea', lgd_cakeslice: 'Strawberry cake', lgd_cookies: 'Cookies', lgd_shake: 'Milkshake',
  lgi_milk: 'Milk', lgi_cocoa: 'Cocoa', lgi_sugar: 'Sugar', lgi_orange: 'Oranges', lgi_dough: 'Croissant dough', lgi_butter: 'Butter', lgi_egg: 'Eggs', lgi_bread: 'Bread', lgi_tea: 'Mint tea leaves', lgi_cake: 'Cake', lgi_cookie: 'Cookies', lgi_icecream: 'Ice cream', lgi_berry: 'Strawberries',
  lgk_worker: 'off to work', lgk_student: 'students', lgk_grand: 'grandparents', lgk_friends: 'friends', lgk_couple: 'a couple',
  lgSaleT: 'The lounge next door is for sale!', lgSaleH: 'A second business: food and drinks for every meal time.',
  lgSaleL: 'Diners come in, sit at a table and order. You make each dish, serve it and bring the bill. Ingredients come in packs, so you work out what one plate costs and set your own prices.',
  lgBuyB: 'Buy the lounge · {n}', lgSave: 'You need {n} more. Keep saving!', lgBank: 'The bank can lend you money too.', lgEarlyH: 'Opens at Level 50. Parents can open it earlier.', lgGot: 'The lounge is yours! A pack of every ingredient is in the pantry.',
  lgDay: 'Day {n}', lgLeftT: '{n} left', lgDayEnd: 'The day is over', lgLast: 'Last diners', lgPause: 'Pause', lgGo: 'Open', lgPaused: 'The lounge is paused: nobody comes in and the clock waits.',
  lgSeeDay: 'See how the day went', lgFree: 'Free table', lgFreeT: 'Nobody sits here yet.', lgTable: 'Table {n}', lgGone: 'These diners have left.',
  lgSt_in: 'sitting down…', lgSt_order: 'waiting to order', lgSt_wait: 'waiting for food', lgSt_ready: 'food is ready', lgSt_eat: 'eating', lgSt_bill: 'wants the bill', lgSt_out: 'leaving, happy', lgSt_mad: 'leaving, angry',
  lgB_order: 'Take order', lgB_wait: 'Make', lgB_ready: 'Serve', lgB_eat: 'Look', lgB_bill: 'Bill',
  lgMenuT: 'Menu', lgPantryT: 'Pantry', lgTodayT: 'Today in the lounge', lgOrderH: 'They are ready to order.', lgMakeH: 'Make each dish, then serve it. Be quick for a good tip!',
  lgMade: 'ready', lgMiss: 'Buy {e}', lgMakeB: 'Make', lgServeB: 'Serve the food', lgEating: 'They are enjoying their food. The bill comes next.', lgBillH: 'They have finished and would like the bill.', lgBillB: 'Bring the bill',
  lgMakeT: 'Make: {n}', lgRecipe: 'Recipe:', lgEasyH: 'Tap the glowing ingredient.', lgWasteH: 'Careful: a wrong step spoils the plate and the ingredients are wasted.', lgTryH: 'Tap the ingredients in the right order.',
  lgNeed: 'You need {e}. Buy it in the pantry.', lgSpoilt: 'Oops, the plate is spoilt! {n} of food wasted.', lgWrong: 'Not that one. Look at the recipe!', lgServed1: 'Food served at table {n}!',
  lgSumQ: 'Add up the bill. What is the total?', lgTipQ: 'They leave a {p} tip on {n}. How much is the tip?', lgTipT: 'Tip ({p})', lgNoTip: 'No tip this time: they waited a long time.', lgTake: 'Take the money · {n}', lgWas: 'The answer was {n}.',
  lgThanks: 'Thank you! {n} paid.', lgLeft: 'Table {n} waited too long and left.', lgDear: 'A diner looked at the menu and left: too dear!',
  lgMenuH: 'Choose what you serve and set the prices. A plate costs the ingredients it uses; the rest is your profit.', lgOn: 'Add', lgOff: 'Remove', lgKeepOne: 'Keep at least one dish for each meal time.',
  lgCostOne: 'One plate costs', lgProfitOne: 'profit', lgWorkOut: 'Work it out', lgPackOf: 'pack of {n} = {p}', lgCostQH: 'Each ingredient comes in a pack. One plate uses one of each (×2 means two).', lgCostQ: 'What does one plate cost to make?', lgRight: 'Right! Now you know the cost of one plate.',
  lgPantryH: 'Buy packs of ingredients. The number is how many plates or cups you can still make.',
  lgDayT: 'Day {n} in the lounge', lgServed: 'Tables served', lgSales: 'Sales', lgTips: 'Tips', lgFood: 'Food used', lgWasteL: '{n} of it was wasted.', lgProfitDay: 'Profit today',
  lgLostL: 'Tables that left because they waited too long: {n}', lgDearL: 'Diners who found the prices too dear: {n}',
  lgTipFast: 'Tip: take orders quickly when diners arrive. Fast service means bigger tips.', lgTipPrice: 'Tip: your food costs a lot compared with your prices. Check the menu.', lgTipGood: 'Great day! Your diners were happy.',
  lgSaleSign: 'FOR SALE', lgNextB: 'Start the next day', lgNewDay: 'Day {n} begins. Breakfast time!'
});
Object.assign(I18N.ar, {
  rd_cafe: 'افتح عملًا ثانيًا: مطعم صغير (أكل ومشروبات)', ft_lounge: 'المطعم الصغير (العمل الثاني)', ft_lgearly: 'المطعم قبل المستوى 50',
  lk_lgsale: 'بيع في المطعم', lk_lgtip: 'بقشيش المطعم', lk_lgbuy: 'أكل للمطعم', rl_lgsale: 'مبيعات المطعم', rl_lgtip: 'بقشيش المطعم', rl_lgbuy: 'الأكل الذي اشتريته للمطعم',
  lgT: 'المطعم', lgClose: 'إغلاق', lgTotal: 'المجموع', lgCheap: 'رخيص', lgFair: 'مناسب', lgDearP: 'غالٍ',
  lgm_bk: 'الفطور', lgm_cafe: 'وقت القهوة', lgm_lunch: 'الغداء', lgm_dinner: 'العشاء',
  lgd_hotchoc: 'شوكولاتة ساخنة', lgd_juice: 'عصير برتقال', lgd_croissant: 'كرواسون', lgd_eggs: 'بيض مع خبز محمّص', lgd_minttea: 'شاي بالنعناع', lgd_cakeslice: 'كعكة الفراولة', lgd_cookies: 'بسكويت', lgd_shake: 'ميلك شيك',
  lgi_milk: 'حليب', lgi_cocoa: 'كاكاو', lgi_sugar: 'سكر', lgi_orange: 'برتقال', lgi_dough: 'عجينة الكرواسون', lgi_butter: 'زبدة', lgi_egg: 'بيض', lgi_bread: 'خبز', lgi_tea: 'أوراق شاي ونعناع', lgi_cake: 'كعكة', lgi_cookie: 'بسكويت', lgi_icecream: 'مثلجات', lgi_berry: 'فراولة',
  lgk_worker: 'في الطريق إلى العمل', lgk_student: 'طلاب', lgk_grand: 'جدّ وجدّة', lgk_friends: 'أصدقاء', lgk_couple: 'زوجان',
  lgSaleT: 'المطعم المجاور للبيع!', lgSaleH: 'عمل ثانٍ: أكل ومشروبات في كل وقت وجبة.',
  lgSaleL: 'يدخل الزبائن ويجلسون إلى طاولة ويطلبون. أنت تحضّر كل طبق وتقدّمه وتحضر الفاتورة. المكونات تأتي في علب، فتحسب كم يكلّف الطبق الواحد وتختار أسعارك.',
  lgBuyB: 'اشترِ المطعم · {n}', lgSave: 'ينقصك {n}. واصل الادخار!', lgBank: 'يمكن للبنك أن يقرضك أيضًا.', lgEarlyH: 'يُفتح في المستوى 50. يمكن للوالدين فتحه قبل ذلك.', lgGot: 'المطعم لك! في المخزن علبة من كل مكوّن.',
  lgDay: 'اليوم {n}', lgLeftT: 'باقي {n}', lgDayEnd: 'انتهى اليوم', lgLast: 'آخر الزبائن', lgPause: 'إيقاف مؤقت', lgGo: 'افتح', lgPaused: 'المطعم متوقف: لا يدخل أحد والساعة تنتظر.',
  lgSeeDay: 'انظر كيف كان اليوم', lgFree: 'طاولة فارغة', lgFreeT: 'لا أحد يجلس هنا بعد.', lgTable: 'الطاولة {n}', lgGone: 'غادر هؤلاء الزبائن.',
  lgSt_in: 'يجلسون…', lgSt_order: 'ينتظرون ليطلبوا', lgSt_wait: 'ينتظرون الأكل', lgSt_ready: 'الأكل جاهز', lgSt_eat: 'يأكلون', lgSt_bill: 'يريدون الفاتورة', lgSt_out: 'يغادرون سعداء', lgSt_mad: 'يغادرون غاضبين',
  lgB_order: 'خذ الطلب', lgB_wait: 'حضّر', lgB_ready: 'قدّم', lgB_eat: 'انظر', lgB_bill: 'الفاتورة',
  lgMenuT: 'قائمة الطعام', lgPantryT: 'المخزن', lgTodayT: 'اليوم في المطعم', lgOrderH: 'هم جاهزون للطلب.', lgMakeH: 'حضّر كل طبق ثم قدّمه. كن سريعًا لتحصل على بقشيش جيد!',
  lgMade: 'جاهز', lgMiss: 'اشترِ {e}', lgMakeB: 'حضّر', lgServeB: 'قدّم الأكل', lgEating: 'يستمتعون بأكلهم. الفاتورة بعد ذلك.', lgBillH: 'انتهوا ويريدون الفاتورة.', lgBillB: 'أحضر الفاتورة',
  lgMakeT: 'حضّر: {n}', lgRecipe: 'الوصفة:', lgEasyH: 'اضغط على المكوّن المضيء.', lgWasteH: 'انتبه: خطوة خاطئة تُفسد الطبق وتضيع المكونات.', lgTryH: 'اضغط على المكونات بالترتيب الصحيح.',
  lgNeed: 'تحتاج {e}. اشترِه من المخزن.', lgSpoilt: 'أوه، فسد الطبق! ضاع أكل بقيمة {n}.', lgWrong: 'ليس هذا. انظر إلى الوصفة!', lgServed1: 'قُدّم الأكل على الطاولة {n}!',
  lgSumQ: 'اجمع الفاتورة. كم المجموع؟', lgTipQ: 'يتركون بقشيشًا {p} من {n}. كم البقشيش؟', lgTipT: 'البقشيش ({p})', lgNoTip: 'لا بقشيش هذه المرة: انتظروا طويلًا.', lgTake: 'خذ النقود · {n}', lgWas: 'الجواب كان {n}.',
  lgThanks: 'شكرًا! دُفع {n}.', lgLeft: 'الطاولة {n} انتظرت طويلًا وغادرت.', lgDear: 'نظر زبون إلى القائمة وغادر: غالٍ جدًا!',
  lgMenuH: 'اختر ما تقدّمه وحدّد الأسعار. الطبق يكلّف المكونات التي يستعملها، والباقي ربحك.', lgOn: 'أضف', lgOff: 'احذف', lgKeepOne: 'أبقِ طبقًا واحدًا على الأقل لكل وقت وجبة.',
  lgCostOne: 'الطبق الواحد يكلّف', lgProfitOne: 'الربح', lgWorkOut: 'احسبها', lgPackOf: 'علبة من {n} = {p}', lgCostQH: 'كل مكوّن يأتي في علبة. الطبق الواحد يستعمل واحدًا من كل مكوّن (×2 يعني اثنين).', lgCostQ: 'كم يكلّف تحضير طبق واحد؟', lgRight: 'صحيح! الآن تعرف تكلفة الطبق الواحد.',
  lgPantryH: 'اشترِ علب المكونات. الرقم هو عدد الأطباق أو الأكواب التي ما زال بإمكانك تحضيرها.',
  lgDayT: 'اليوم {n} في المطعم', lgServed: 'طاولات خُدمت', lgSales: 'المبيعات', lgTips: 'البقشيش', lgFood: 'الأكل المستعمل', lgWasteL: 'ضاع منه {n}.', lgProfitDay: 'ربح اليوم',
  lgLostL: 'طاولات غادرت لأنها انتظرت طويلًا: {n}', lgDearL: 'زبائن وجدوا الأسعار غالية: {n}',
  lgTipFast: 'نصيحة: خذ الطلبات بسرعة عندما يصل الزبائن. الخدمة السريعة تعني بقشيشًا أكبر.', lgTipPrice: 'نصيحة: أكلك يكلّف كثيرًا مقارنة بأسعارك. راجع القائمة.', lgTipGood: 'يوم رائع! كان زبائنك سعداء.',
  lgSaleSign: 'للبيع', lgNextB: 'ابدأ اليوم التالي', lgNewDay: 'بدأ اليوم {n}. وقت الفطور!'
});
/* v29: lunch and dinner, families, fresh food goes off */
Object.assign(I18N.en, {
  lgd_sandwich: 'Cheese sandwich', lgd_pizza: 'Pizza slice', lgd_salad: 'Salad', lgd_couscous: 'Chicken couscous', lgd_soup: 'Vegetable soup', lgd_grill: 'Grilled chicken', lgd_pastadish: 'Pasta', lgd_flan: 'Caramel flan',
  lgi_cheese: 'Cheese', lgi_tomato: 'Tomatoes', lgi_lettuce: 'Lettuce', lgi_chicken: 'Chicken', lgi_semolina: 'Semolina', lgi_carrot: 'Carrots', lgi_pizzadough: 'Pizza dough', lgi_potato: 'Potatoes', lgi_pasta: 'Dry pasta',
  lgk_family: 'a family', lgNowMeal: '{n} time!', lgWentOff: 'Old food went off and was thrown away: {e}', lgOffToday: 'goes off today', lgOffTmw: 'goes off tomorrow', lgFreshN: 'fresh {n} days',
  lgOffL: 'Thrown away this morning (too old): {e}', lgTipFresh: 'Tip: fresh food only keeps a few days. Buy what you will use soon.'
});
Object.assign(I18N.ar, {
  lgd_sandwich: 'ساندويتش بالجبن', lgd_pizza: 'قطعة بيتزا', lgd_salad: 'سلطة', lgd_couscous: 'كسكس بالدجاج', lgd_soup: 'شوربة خضار', lgd_grill: 'دجاج مشوي', lgd_pastadish: 'معكرونة', lgd_flan: 'فلان بالكراميل',
  lgi_cheese: 'جبن', lgi_tomato: 'طماطم', lgi_lettuce: 'خس', lgi_chicken: 'دجاج', lgi_semolina: 'سميد', lgi_carrot: 'جزر', lgi_pizzadough: 'عجينة البيتزا', lgi_potato: 'بطاطا', lgi_pasta: 'معكرونة جافة',
  lgk_family: 'عائلة', lgNowMeal: 'وقت {n}!', lgWentOff: 'فسد أكل قديم ورُمي: {e}', lgOffToday: 'يفسد اليوم', lgOffTmw: 'يفسد غدًا', lgFreshN: 'طازج {n} أيام',
  lgOffL: 'رُمي هذا الصباح (قديم جدًا): {e}', lgTipFresh: 'نصيحة: الأكل الطازج يبقى أيامًا قليلة فقط. اشترِ ما ستستعمله قريبًا.'
});
/* v30: lounge helpers, the terrace, the week report per business */
Object.assign(I18N.en, {
  w1Name: 'Lina', c1Name: 'Omar', lgStaffT: 'Lounge helpers', lgStaffB: 'Helpers', lgj_waiter: 'Waiter', lgj_cook: 'Cook',
  lgjH_waiter: 'Takes the orders and brings the food to the tables. You still cook and bring the bill.',
  lgjH_cook: 'Cooks one dish at a time with what is in the pantry. You can cook too, and it goes faster.',
  lgWageDay: '{n} a lounge day', lgNeedServed: 'After {n} tables served ({h} so far)', lgHired: '{n} works in your lounge now!',
  lgStaffHint: 'Each helper costs a wage every lounge day. Look at the day summary: do they bring in more than they cost?',
  lgPerWeek: '{n} a week', lgWtDid: '{n} today: {a} orders taken, {b} tables served', lgCkDid: '{n} today: {k} dishes cooked',
  lgCookingP: '{n} is cooking it', lgWages: 'Wages', lgWagePaid: 'Lounge wages paid: {n}', lgStaffHome: 'Not enough cash: {n} stays at home tomorrow',
  lgTipStaff: 'Tip: the wages were big compared with today\'s sales. Helpers pay off when many diners come.',
  lgTerrT: 'Terrace', lgTerrH: 'Two more tables outside in the sun, under parasols. More diners can sit down, and more of them come.',
  lgTerrRent: 'The lounge rent goes up by {n} a week.', lgTerrB: 'Build the terrace · {n}', lgTerrGot: 'The terrace is open!',
  lk_lgwage: 'Lounge wage', lk_lgrent: 'Lounge rent', rl_lgwage: 'Lounge wages', rl_lgrent: 'Lounge rent',
  bizShop: 'The shop', bizLounge: 'The lounge', bizProfit: 'Profit', bizNone: 'Nothing this week.', bizWin: '{n} made more money this week.'
});
Object.assign(I18N.ar, {
  w1Name: 'لينا', c1Name: 'عمر', lgStaffT: 'مساعدو المطعم', lgStaffB: 'المساعدون', lgj_waiter: 'نادل', lgj_cook: 'طبّاخ',
  lgjH_waiter: 'يأخذ الطلبات ويحمل الأكل إلى الطاولات. أنت ما زلت تطبخ وتحضر الفاتورة.',
  lgjH_cook: 'يطبخ طبقًا واحدًا في كل مرة بما في المخزن. يمكنك أن تطبخ أنت أيضًا فيصير أسرع.',
  lgWageDay: '{n} في يوم المطعم', lgNeedServed: 'بعد خدمة {n} طاولة (حتى الآن {h})', lgHired: '{n} يعمل في مطعمك الآن!',
  lgStaffHint: 'كل مساعد له أجر في كل يوم من أيام المطعم. انظر إلى ملخّص اليوم: هل يجلب أكثر مما يكلّف؟',
  lgPerWeek: '{n} في الأسبوع', lgWtDid: '{n} اليوم: {a} طلبات أُخذت، {b} طاولات خُدمت', lgCkDid: '{n} اليوم: {k} أطباق طُبخت',
  lgCookingP: '{n} يطبخه الآن', lgWages: 'الأجور', lgWagePaid: 'دُفعت أجور المطعم: {n}', lgStaffHome: 'المال لا يكفي: {n} يبقى في البيت غدًا',
  lgTipStaff: 'نصيحة: الأجور كانت كبيرة مقارنة بمبيعات اليوم. المساعدون مفيدون عندما يأتي زبائن كثيرون.',
  lgTerrT: 'الشرفة', lgTerrH: 'طاولتان إضافيتان في الخارج تحت الشمس والمظلات. يجلس زبائن أكثر، ويأتي زبائن أكثر.',
  lgTerrRent: 'يزيد إيجار المطعم {n} في الأسبوع.', lgTerrB: 'ابنِ الشرفة · {n}', lgTerrGot: 'الشرفة مفتوحة!',
  lk_lgwage: 'أجر في المطعم', lk_lgrent: 'إيجار المطعم', rl_lgwage: 'أجور المطعم', rl_lgrent: 'إيجار المطعم',
  bizShop: 'المتجر', bizLounge: 'المطعم', bizProfit: 'الربح', bizNone: 'لا شيء هذا الأسبوع.', bizWin: '{n} ربح أكثر هذا الأسبوع.'
});
// v31: the game plays sideways; Go to Lounge; notifications; the products drawer
Object.assign(I18N.en, {
  holdT: 'How to hold the phone', hold_side: 'Sideways', hold_up: 'Upright', hold_free: 'Both', holdH_side: 'Big game screen', holdH_up: 'Like a book', holdH_free: 'Turns with the phone',
  turnUpT: 'Turn your phone upright', turnUpH: 'You chose to play upright. Changed your mind?', turnSide: '📱↔ Play sideways', turnGo: 'Turn the screen',
  turnT: 'Turn your phone sideways to play', turnH: 'The shop and the lounge play in landscape, like most games. Forms and parent screens still work upright.',
  lgDecT: 'Lounge decor', lgDecB: 'Decor', lgDecH: 'The lounge has its own look. Wallpaper, floors and lower walls you already bought for the shop are free here. Plants and wall things are bought for the lounge.',
  lgArrB: 'Arrange the lounge', lgArrT: 'Arrange the lounge', lgArrH: 'drag a table, a plant or a picture', lgFits: '✓ fits', lgClothT: 'Table cloths', lgPlantsT: 'Plants', lgPlace: 'Place', lgStored: '{n} in storage',
  lgW_out: 'Keep it inside the room', lgW_nogo: 'Keep the counter and the door free', lgW_hit: 'Something is already there', lgW_path: 'Guests could not reach a table', lgW_wall: 'No room on the wall here', lgW_busy: 'Guests sit at this table',
  lgMax: 'That is the most the lounge can hold', lgBoughtStore: 'Bought! It waits in storage until you make room.', lgRoomFull: 'No free spot. Make room on the Arrange screen.', lgArrSaved: 'The lounge is arranged!', lgArrNo3d: 'Arranging needs the 3D look',
  turnL: 'Turn the room left', turnR: 'Turn the room right', turnUp: '📱 Play upright', goLounge: 'Go to Lounge', goShop: 'Go to Shop', nTitle: 'Notifications', nNone: 'Nothing new. Your shop is running fine!',
  nOrders: '{n} orders waiting', nOpen: 'Open', nProducts: 'Products', lgTablesT: 'Tables'
});
Object.assign(I18N.ar, {
  holdT: 'كيف تمسك الهاتف', hold_side: 'بالعرض', hold_up: 'قائم', hold_free: 'كلاهما', holdH_side: 'شاشة لعب كبيرة', holdH_up: 'مثل الكتاب', holdH_free: 'يدور مع الهاتف',
  turnUpT: 'أدِر هاتفك قائمًا', turnUpH: 'اخترت اللعب والهاتف قائم. هل غيّرت رأيك؟', turnSide: '📱↔ العب بالعرض', turnGo: 'أدِر الشاشة',
  turnT: 'أدِر هاتفك جانبيًا لتلعب', turnH: 'المتجر والمطعم يُلعبان بالعرض، مثل معظم الألعاب. الاستمارات وشاشات الوالدين تعمل والهاتف قائم.',
  lgDecT: 'ديكور المطعم', lgDecB: 'الديكور', lgDecH: 'للمطعم مظهره الخاص. ورق الجدران والأرضيات والجدران السفلية التي اشتريتها للمتجر مجانية هنا. النباتات وأشياء الجدار تُشترى للمطعم.',
  lgArrB: 'رتّب المطعم', lgArrT: 'رتّب المطعم', lgArrH: 'اسحب طاولة أو نبتة أو صورة', lgFits: '✓ مناسب', lgClothT: 'مفارش الطاولات', lgPlantsT: 'النباتات', lgPlace: 'ضع', lgStored: '{n} في المخزن',
  lgW_out: 'أبقه داخل الغرفة', lgW_nogo: 'اترك المنضدة والباب فارغين', lgW_hit: 'يوجد شيء هنا', lgW_path: 'لا يستطيع الزبائن الوصول إلى طاولة', lgW_wall: 'لا مكان على الجدار هنا', lgW_busy: 'يجلس زبائن على هذه الطاولة',
  lgMax: 'هذا أقصى ما يتسع له المطعم', lgBoughtStore: 'تم الشراء! ينتظر في المخزن حتى تفسح مكانًا.', lgRoomFull: 'لا مكان فارغ. أفسح مكانًا في شاشة الترتيب.', lgArrSaved: 'تم ترتيب المطعم!', lgArrNo3d: 'الترتيب يحتاج المظهر ثلاثي الأبعاد',
  turnL: 'أدر الغرفة لليسار', turnR: 'أدر الغرفة لليمين', turnUp: 'العب والهاتف قائم', goLounge: 'إلى المطعم', goShop: 'إلى المتجر', nTitle: 'الإشعارات', nNone: 'لا جديد. متجرك يعمل جيدًا!',
  nOrders: '{n} طلبات تنتظر', nOpen: 'افتح', nProducts: 'المنتجات', lgTablesT: 'الطاولات'
});
/* v34: bug fixes (Arrange both rooms, zoom, the warehouse sideways, notifications) */
Object.assign(I18N.en, {
  arrLg: 'Arrange the lounge', arrShop: 'Arrange the shop', zoomIn: 'Zoom in', zoomOut: 'Zoom out', arrTrayB: 'Storage',
  whStock: 'Stock', whComing: '{n} on the way', lowStock1: '1 item almost sold out', nMenuX: 'Close the menu'
});
Object.assign(I18N.ar, {
  arrLg: 'رتّب المطعم', arrShop: 'رتّب المتجر', zoomIn: 'تكبير', zoomOut: 'تصغير', arrTrayB: 'المخزن',
  whStock: 'البضاعة', whComing: '{n} في الطريق', lowStock1: 'منتج واحد قارب على النفاد', nMenuX: 'أغلق القائمة'
});
Object.assign(I18N.en, { liveSale: '{c} ordered online · +{m}', liveSales: '{n} new orders · +{m}', lgAwayT: 'While you were away, Lina and Omar served {n} tables · +{m}' });
Object.assign(I18N.ar, { liveSale: '{c} طلب عبر الإنترنت · +{m}', liveSales: '{n} طلبات جديدة · +{m}', lgAwayT: 'أثناء غيابك، خدمت لينا وعمر {n} طاولات · +{m}' });
/* v35: cold food, electronics, luxuries, the luxury corner, the bigger lounge, the terrace in Arrange */
Object.assign(I18N.en, {
  cat_cold: 'Cold food', cat_elec: 'Electronics', cat_lux: 'Luxuries',
  pm_lux: 'Luxury price', pmd_lux: 'There is no top price. Rich customers pay for something special.', pm_luxhi: 'Very high', pmd_luxhi: 'You can ask this much, but fewer rich customers will buy it.',
  coldH: 'Cold food stays in the fridge.', coldNeed: 'Cold food stays in the fridge. Put the fridge in your shop to sell it (until then it waits in the warehouse).',
  warT: 'Warranty +{n}', warH: 'Customers can pay {n} more for a warranty. Sometimes a phone breaks and you pay for the repair: is it worth it?', warLine: 'Warranty',
  warFix: '{c} brought back {i}: the warranty repair cost {m}',
  luxH: 'Luxuries sell best in the luxury corner.', luxNeed: 'Only rich customers buy luxuries. The luxury corner (shop furniture) brings more of them.', luxOnly: 'The luxury corner is only for luxuries.',
  lost_look: '{c} looked at {i}, but only rich customers buy it', why_look: 'just looking',
  rl_war: 'Warranties sold', rl_repair: 'Warranty repairs', lk_war: 'Warranty', lk_repair: 'Warranty repair',
  vip_rich: 'Lady Goldie', vip_techie: 'Techie Zed', fu_luxc: 'Luxury corner', sh_luxc: 'Luxury corner', luxT: 'LUXURY',
  lgSzB: 'Bigger lounge', lgSzT: 'A bigger lounge', lgSzH1: 'Knock down a wall: the lounge gets 2.6 m wider, from {n} to {m} tables inside.', lgSzH2: 'The biggest lounge: {m} tables inside, and the terrace doubles to 4 tables.',
  lgSzNow: 'Tables', lgSzRent: 'The rent goes up by {n} a week.', lgSzBuyB: 'Make it bigger · {n}', lgSzGot: 'The lounge is bigger: {n} tables!', lgSzMax: 'Your lounge is as big as it gets.'
});
Object.assign(I18N.ar, {
  cat_cold: 'أطعمة باردة', cat_elec: 'إلكترونيات', cat_lux: 'كماليات فاخرة',
  pm_lux: 'سعر فاخر', pmd_lux: 'لا يوجد سعر أعلى. الزبائن الأغنياء يدفعون مقابل شيء مميز.', pm_luxhi: 'مرتفع جداً', pmd_luxhi: 'يمكنك طلب هذا السعر، لكن عدداً أقل من الأغنياء سيشتريه.',
  coldH: 'الأطعمة الباردة تبقى في الثلاجة.', coldNeed: 'الأطعمة الباردة تبقى في الثلاجة. ضع الثلاجة في متجرك لتبيعها (حتى ذلك الحين تنتظر في المستودع).',
  warT: 'ضمان +{n}', warH: 'يمكن للزبائن دفع {n} إضافية مقابل الضمان. أحياناً يتعطل هاتف فتدفع أنت ثمن الإصلاح: هل يستحق ذلك؟', warLine: 'الضمان',
  warFix: 'أعاد {c} {i}: كلّف الإصلاح بالضمان {m}',
  luxH: 'الكماليات تُباع أفضل في ركن الفخامة.', luxNeed: 'الزبائن الأغنياء فقط يشترون الكماليات. ركن الفخامة (أثاث المتجر) يجلب المزيد منهم.', luxOnly: 'ركن الفخامة للكماليات فقط.',
  lost_look: 'نظر {c} إلى {i}، لكن الأغنياء فقط يشترونه', why_look: 'يتفرج فقط',
  rl_war: 'ضمانات مباعة', rl_repair: 'إصلاحات بالضمان', lk_war: 'ضمان', lk_repair: 'إصلاح بالضمان',
  vip_rich: 'السيدة ذهبية', vip_techie: 'التقني زيد', fu_luxc: 'ركن الفخامة', sh_luxc: 'ركن الفخامة', luxT: 'فخامة',
  lgSzB: 'مطعم أكبر', lgSzT: 'مطعم أكبر', lgSzH1: 'اهدم جداراً: يصبح المطعم أعرض بـ 2.6 م، من {n} إلى {m} طاولات في الداخل.', lgSzH2: 'أكبر مطعم: {m} طاولات في الداخل، وتتضاعف الشرفة إلى 4 طاولات.',
  lgSzNow: 'الطاولات', lgSzRent: 'يزيد الإيجار {n} في الأسبوع.', lgSzBuyB: 'كبّره · {n}', lgSzGot: 'أصبح المطعم أكبر: {n} طاولات!', lgSzMax: 'مطعمك في أكبر حجم ممكن.'
});
Object.assign(I18N.en, {   // v36: the lounge's fun things, table covers and birthday parties
  lgf_aqua: 'Aquarium', lgf_piano: 'Piano', lgf_juke: 'Jukebox', lgf_kids: 'Kids corner',
  lgfH_aqua: 'Fish to watch: diners wait longer.', lgfH_piano: 'Music makes diners happy: a bit more tip. Tap the keys!', lgfH_juke: 'A song for each meal time: diners come a bit faster.', lgfH_kids: 'A play mat, blocks and a slide: more families come.',
  lgfIn: 'In the lounge', lgPlayB: 'Play', lgPfinT: 'Piano colour', lgPfinH: 'Black is the classic. On holidays and party days the piano gets dressed up by itself.',
  lgpf_black: 'Black', lgpf_white: 'White', lgpf_red: 'Red', lgpf_wood: 'Wood', lgpf_blue: 'Sky blue', lgpf_pink: 'Pink',
  lgCovT: 'Table covers', lgCovH: 'pick a table, then a cover', lgCovAll: 'All tables',
  lgcv_plain: 'Plain', lgcv_check: 'Checks', lgcv_stripe: 'Stripes', lgcv_lace: 'Lace', lgcv_flower: 'Flowers', lgcv_party: 'Party',
  lgFunT: 'Lounge fun', lgJukeH: 'Pick a song, or let it play one after the other.', lgPianoH: 'Tap the keys to play. Can you play the birthday song?', lgSongBday: 'Birthday song',
  lgPartyT: 'Birthday party', lgPartyFor: 'For', lgPartyWhen: 'When', lgPartyPrice: 'Price', lgPartyWas: 'The party is over. Thank you!', lgPartyBooked: 'Party booked: {k}',
  lgPartyAskT: 'A birthday party?', lgPartyAskH: 'The {f} family wants a party for {k} in your lounge.', lgPartyGuests: 'Guests', lgPartyGuestsN: '{n} people',
  lgPartyCan: 'They can pay', lgPartyAbout: 'about {n}', lgPartyPkg: 'Pick a party package (you pay for it):',
  lgPkg_simple: 'Simple', lgPkg_super: 'Super', lgPkg_mega: 'Mega', lgPkgH_simple: 'Cake and balloons', lgPkgH_super: 'Cake, balloons, presents', lgPkgH_mega: 'All that + the birthday song on the piano', lgPkgCost: 'costs {n}',
  lgPartyYour: 'Your price for the whole party', lgPartyNoB: 'No, thanks', lgPartyBookB: 'Book it', lgPartyHint: 'The package costs {n}. Choose a price that pays for it and leaves a profit.',
  lgProfit: 'Profit', lgPF_pricey: 'too dear: they may say no', lgPF_loss: 'you lose money', lgPF_cheap: 'cheap: they will be very happy', lgPF_fair: 'a fair price',
  lgPartyNow: 'Happy birthday {k}! The party starts.', lgPartyNowB: 'Party now: {k}', lgPartyDone: 'The party is over: the family paid {m}', lgPartyNoT: 'Maybe next time.',
  lgPartyNeedP: 'Type your price first', lgPartyDear: 'Too dear for them. Try a lower price.', lgPartyGone: 'Too dear: the family found another place.',
  lgPartyYes: 'Booked! {k}\'s party is on day {d}.', lgPartyNew: 'The {f} family asks for a birthday party!', lgBanner: 'Happy birthday {k}!',
  lgFunOne: 'You already have one.', lgPartyNoteA: 'Lounge: the {f} family asks for a birthday party', lgPartyNoteB: 'Lounge: {k}\'s birthday party today ({m})'
});
Object.assign(I18N.ar, {
  lgf_aqua: 'حوض سمك', lgf_piano: 'بيانو', lgf_juke: 'صندوق موسيقى', lgf_kids: 'ركن الأطفال',
  lgfH_aqua: 'أسماك للمشاهدة: ينتظر الزبائن وقتاً أطول.', lgfH_piano: 'الموسيقى تُسعد الزبائن: إكرامية أكثر قليلاً. اضغط على المفاتيح!', lgfH_juke: 'أغنية لكل وجبة: يأتي الزبائن أسرع قليلاً.', lgfH_kids: 'بساط لعب ومكعبات وزحليقة: تأتي عائلات أكثر.',
  lgfIn: 'في المطعم', lgPlayB: 'اعزف', lgPfinT: 'لون البيانو', lgPfinH: 'الأسود هو الكلاسيكي. في الأعياد وأيام الحفلات يتزيّن البيانو وحده.',
  lgpf_black: 'أسود', lgpf_white: 'أبيض', lgpf_red: 'أحمر', lgpf_wood: 'خشبي', lgpf_blue: 'أزرق سماوي', lgpf_pink: 'وردي',
  lgCovT: 'مفارش الطاولات', lgCovH: 'اختر طاولة، ثم مفرشاً', lgCovAll: 'كل الطاولات',
  lgcv_plain: 'سادة', lgcv_check: 'مربعات', lgcv_stripe: 'خطوط', lgcv_lace: 'دانتيل', lgcv_flower: 'زهور', lgcv_party: 'حفلة',
  lgFunT: 'متعة المطعم', lgJukeH: 'اختر أغنية، أو دعه يعزف واحدة بعد الأخرى.', lgPianoH: 'اضغط على المفاتيح لتعزف. هل تستطيع عزف أغنية عيد الميلاد؟', lgSongBday: 'أغنية عيد الميلاد',
  lgPartyT: 'حفلة عيد ميلاد', lgPartyFor: 'لـ', lgPartyWhen: 'متى', lgPartyPrice: 'السعر', lgPartyWas: 'انتهت الحفلة. شكراً!', lgPartyBooked: 'حفلة محجوزة: {k}',
  lgPartyAskT: 'حفلة عيد ميلاد؟', lgPartyAskH: 'عائلة {f} تريد حفلة لـ {k} في مطعمك.', lgPartyGuests: 'الضيوف', lgPartyGuestsN: '{n} أشخاص',
  lgPartyCan: 'يمكنهم دفع', lgPartyAbout: 'حوالي {n}', lgPartyPkg: 'اختر باقة الحفلة (أنت تدفع ثمنها):',
  lgPkg_simple: 'بسيطة', lgPkg_super: 'رائعة', lgPkg_mega: 'ضخمة', lgPkgH_simple: 'كعكة وبالونات', lgPkgH_super: 'كعكة وبالونات وهدايا', lgPkgH_mega: 'كل ذلك + أغنية عيد الميلاد على البيانو', lgPkgCost: 'ثمنها {n}',
  lgPartyYour: 'سعرك للحفلة كلها', lgPartyNoB: 'لا، شكراً', lgPartyBookB: 'احجز', lgPartyHint: 'ثمن الباقة {n}. اختر سعراً يغطيها ويترك لك ربحاً.',
  lgProfit: 'الربح', lgPF_pricey: 'غالٍ جداً: قد يرفضون', lgPF_loss: 'ستخسر مالاً', lgPF_cheap: 'رخيص: سيفرحون كثيراً', lgPF_fair: 'سعر عادل',
  lgPartyNow: 'عيد ميلاد سعيد يا {k}! بدأت الحفلة.', lgPartyNowB: 'الحفلة الآن: {k}', lgPartyDone: 'انتهت الحفلة: دفعت العائلة {m}', lgPartyNoT: 'ربما في المرة القادمة.',
  lgPartyNeedP: 'اكتب سعرك أولاً', lgPartyDear: 'غالٍ جداً عليهم. جرّب سعراً أقل.', lgPartyGone: 'غالٍ جداً: وجدت العائلة مكاناً آخر.',
  lgPartyYes: 'تم الحجز! حفلة {k} في اليوم {d}.', lgPartyNew: 'عائلة {f} تطلب حفلة عيد ميلاد!', lgBanner: 'عيد ميلاد سعيد يا {k}!',
  lgFunOne: 'لديك واحد بالفعل.', lgPartyNoteA: 'المطعم: عائلة {f} تطلب حفلة عيد ميلاد', lgPartyNoteB: 'المطعم: حفلة عيد ميلاد {k} اليوم ({m})'
});
Object.assign(I18N.en, {   // v36: app updates
  updBtn: 'Update', updT: 'App updates', updH: 'New versions download by themselves when the app is online. This version:', updCheck: 'Check for updates', updChecking: 'Checking…', updNow: 'Update now',
  updReady: 'A new version of the app is ready', updLater: 'Later', updNone: 'You have the newest version ({v}).', updGetting: 'Downloading the new version… the app restarts by itself.',
  updErr: 'No internet: try again later.', updNoSw: 'This browser cannot update the app by itself. Reload the page.'
});
Object.assign(I18N.ar, {
  updBtn: 'تحديث', updT: 'تحديثات التطبيق', updH: 'تُحمَّل الإصدارات الجديدة وحدها عندما يكون التطبيق متصلاً. هذا الإصدار:', updCheck: 'ابحث عن تحديثات', updChecking: 'جارٍ البحث…', updNow: 'حدّث الآن',
  updReady: 'إصدار جديد من التطبيق جاهز', updLater: 'لاحقاً', updNone: 'لديك أحدث إصدار ({v}).', updGetting: 'جارٍ تحميل الإصدار الجديد… سيُعاد تشغيل التطبيق وحده.',
  updErr: 'لا يوجد إنترنت: حاول لاحقاً.', updNoSw: 'هذا المتصفح لا يستطيع تحديث التطبيق وحده. أعد تحميل الصفحة.'
});
Object.assign(I18N.en, {   // v36.3: the jukebox
  lgJukeNow: 'Now playing', lgJukeOff: 'Stopped', lgJukePrev: 'Song before', lgJukeNext: 'Next song', lgJukeStopB: 'Stop', lgJukePlayB: 'Play',
  lgsg_twinkle: 'Twinkle little star', lgsg_jacques: 'Brother John', lgsg_ode: 'Song of joy'
});
Object.assign(I18N.ar, {
  lgJukeNow: 'يعزف الآن', lgJukeOff: 'متوقف', lgJukePrev: 'الأغنية السابقة', lgJukeNext: 'الأغنية التالية', lgJukeStopB: 'أوقف', lgJukePlayB: 'شغّل',
  lgsg_twinkle: 'نجمة صغيرة تلمع', lgsg_jacques: 'الأخ جون', lgsg_ode: 'أنشودة الفرح'
});
Object.assign(I18N.en, {   // v37: Little one (ages 3-5)
  lvl_little: 'Little one', lvlAge_little: 'Ages 3-5',
  todHello: 'Hello! Let us play shop!', todDressL: 'Dress up a friend', todPaintL: 'Paint the walls and the floor', todToysL: 'Move the toys', todAlbumL: 'Photo album',
  todLoungeL: 'Go to the lounge', todShopL: 'Back to the shop', todUndoL: 'Undo', todLockL: 'Grown-ups: hold for 3 seconds',
  todLockSay: 'Ask a grown-up to hold the lock.', todNo3d: 'This phone cannot show the friends.', todDressSay: 'Pick new clothes!', todDoneSay: 'Wow! So pretty! You got a star!',
  todToySel: 'Now tap where it goes.', todToysSay: 'Tap a toy, then tap another one.', todPaintSay: 'Pick a colour!', todAlbumSay: 'Your friends! Tap a photo for a sticker.',
  todAlbumNone: 'Dress up a friend to take a photo!', todBoxL: 'Toy box: pets, houses, playground, piano', todBoxSay: 'Tap a toy to put it in!', todPutSay: 'Yay!', todFull: 'No more room. Take one out first.', todLoungeSay: 'The lounge! Tap the piano!', todUndoNone: 'Nothing to undo.'
});
Object.assign(I18N.ar, {
  lvl_little: 'الصغير', lvlAge_little: 'من 3 إلى 5 سنوات',
  todHello: 'مرحباً! هيا نلعب بالمتجر!', todDressL: 'ألبس صديقاً', todPaintL: 'لوّن الجدران والأرضية', todToysL: 'حرّك الألعاب', todAlbumL: 'ألبوم الصور',
  todLoungeL: 'اذهب إلى المطعم', todShopL: 'عُد إلى المتجر', todUndoL: 'تراجع', todLockL: 'للكبار: اضغط مطولاً 3 ثوانٍ',
  todLockSay: 'اطلب من شخص كبير أن يضغط على القفل.', todNo3d: 'هذا الهاتف لا يستطيع عرض الأصدقاء.', todDressSay: 'اختر ملابس جديدة!', todDoneSay: 'رائع! جميل جداً! ربحت نجمة!',
  todToySel: 'الآن اضغط حيث تريد وضعها.', todToysSay: 'اضغط على لعبة، ثم على لعبة أخرى.', todPaintSay: 'اختر لوناً!', todAlbumSay: 'أصدقاؤك! اضغط على صورة لتضع ملصقاً.',
  todAlbumNone: 'ألبس صديقاً لتلتقط صورة!', todBoxL: 'صندوق الألعاب: حيوانات، بيوت، ملعب، بيانو', todBoxSay: 'اضغط على لعبة لتضعها!', todPutSay: 'هيييه!', todFull: 'لا مكان. أخرج واحدة أولاً.', todLoungeSay: 'المطعم! اضغط على البيانو!', todUndoNone: 'لا شيء للتراجع.'
});
Object.assign(I18N.en, {   // v38: Little one jobs, star store, wish jar, sticker book
  todArrL: "Move things around",
  todStoreL: "Star store",
  todBookL: "Sticker book",
  todWishL: "Wish jar",
  todServeL: "Serve",
  todWant: "{x}, please!",
  todNotThis: "Not this one. Look: {x}!",
  todToCash: "Yes! Now to the cashier.",
  todThanks: "Thank you! Here is a star!",
  todHungryL: "They are hungry! Tap the food.",
  todNotFood: "Nobody wants that one.",
  todTrayHint: "Tap the food below!",
  todSleep: "Shh... the pets are sleeping.",
  todYum: "Yummy! A star for you!",
  todClean: "All clean! Well done!",
  todStoreSay: "What do you want? Use your stars!",
  todBuyQ: "Tap the big tick to buy it!",
  todWishSet: "Your wish! {n} more stars.",
  todWishCount: "{n} stars! {m} more!",
  todWishDone: "Your wish came true!",
  todWishNone: "Pick a wish in the star store!",
  todBookSay: "Your sticker book!",
  todArrSay: "Move things where you like!",
  todToySel0: "Tap a toy first.",
  todToysSay: "Tap a toy, then another one. The box puts it away."
});
Object.assign(I18N.ar, {   // v38: Little one jobs, star store, wish jar, sticker book
  todArrL: "رتّب الأشياء",
  todStoreL: "متجر النجوم",
  todBookL: "كتاب الملصقات",
  todWishL: "جرّة الأمنية",
  todServeL: "قدّم",
  todWant: "{x}، من فضلك!",
  todNotThis: "ليس هذا. انظر: {x}!",
  todToCash: "نعم! الآن إلى الصندوق.",
  todThanks: "شكراً! هذه نجمة لك!",
  todHungryL: "إنهم جائعون! اضغط على الطعام.",
  todNotFood: "لا أحد يريد هذا.",
  todTrayHint: "اضغط على الطعام في الأسفل!",
  todSleep: "هسس... الحيوانات نائمة.",
  todYum: "لذيذ! نجمة لك!",
  todClean: "نظيف تماماً! أحسنت!",
  todStoreSay: "ماذا تريد؟ استعمل نجومك!",
  todBuyQ: "اضغط على علامة الصح الكبيرة لتشتريه!",
  todWishSet: "أمنيتك! بقي {n} نجوم.",
  todWishCount: "{n} نجوم! بقي {m}!",
  todWishDone: "تحققت أمنيتك!",
  todWishNone: "اختر أمنية في متجر النجوم!",
  todBookSay: "كتاب ملصقاتك!",
  todArrSay: "حرّك الأشياء كما تحب!",
  todToySel0: "اضغط على لعبة أولاً.",
  todToysSay: "اضغط على لعبة، ثم على أخرى. الصندوق يخبئها."
});

Object.assign(I18N.en, {   // v39: the Little one's workshop, moving the view
  todWsL: 'Workshop: trace, draw and play', ws_trace: 'Trace', ws_draw: 'Draw', ws_play: 'Little games', wsDayL: 'Workshop stars today',
  wsPrev: 'Back', wsNext: 'Next', wsSayL: 'Say it again', wsClearL: 'Start again', wsHangL: 'Hang this picture', wsEraser: 'Eraser', wsSizeL: 'Thin or thick', wsSaveL: 'Finished! Hang it on the wall',
  wsTraceSay: 'Follow the line with your finger:', wsFollow: 'Follow the dotted line!', wsGood: 'Well done! A star for you!', wsDayDone: 'Well done! Come back tomorrow for more workshop stars.',
  wsDrawSay: 'Draw anything you like!', wsMore: 'Draw a little more first!', wsHung: 'Your picture is on the wall!',
  wsCount: 'How many {x}?', wsSame: 'Find the same one!', wsBig: 'Tap the big one!', wsSmall: 'Tap the small one!', wsTry: 'Try again!',
  wsT_apple: 'apples', wsT_fish: 'fish', wsT_star: 'stars', wsT_balloon: 'balloons', wsT_chick: 'chicks', wsT_car: 'cars',
  wsSh_circle: 'circle', wsSh_square: 'square', wsSh_triangle: 'triangle', wsSh_star: 'star', wsSh_heart: 'heart',
  panU: 'Look further', panD: 'Look closer to me', panL: 'Look left', panR: 'Look right', panR0: 'See the whole room'
});
Object.assign(I18N.ar, {   // v39: the Little one's workshop, moving the view
  todWsL: 'الورشة: تتبّع وارسم والعب', ws_trace: 'تتبّع', ws_draw: 'ارسم', ws_play: 'ألعاب صغيرة', wsDayL: 'نجوم الورشة اليوم',
  wsPrev: 'رجوع', wsNext: 'التالي', wsSayL: 'قلها مرة أخرى', wsClearL: 'ابدأ من جديد', wsHangL: 'علّق هذه الرسمة', wsEraser: 'ممحاة', wsSizeL: 'رفيع أو سميك', wsSaveL: 'انتهيت! علّقها على الجدار',
  wsTraceSay: 'اتبع الخط بإصبعك:', wsFollow: 'اتبع الخط المنقّط!', wsGood: 'أحسنت! هذه نجمة لك!', wsDayDone: 'أحسنت! عد غداً لنجوم ورشة أخرى.',
  wsDrawSay: 'ارسم ما تحب!', wsMore: 'ارسم قليلاً بعد!', wsHung: 'رسمتك على الجدار!',
  wsCount: 'كم عدد {x}؟', wsSame: 'جد الشكل نفسه!', wsBig: 'اضغط على الكبير!', wsSmall: 'اضغط على الصغير!', wsTry: 'حاول مرة أخرى!',
  wsT_apple: 'التفاحات', wsT_fish: 'الأسماك', wsT_star: 'النجوم', wsT_balloon: 'البالونات', wsT_chick: 'الكتاكيت', wsT_car: 'السيارات',
  wsSh_circle: 'دائرة', wsSh_square: 'مربع', wsSh_triangle: 'مثلث', wsSh_star: 'نجمة', wsSh_heart: 'قلب',
  panU: 'انظر بعيداً', panD: 'انظر قريباً', panL: 'انظر يساراً', panR: 'انظر يميناً', panR0: 'شاهد الغرفة كلها'
});
Object.assign(I18N.en, {   // v42: the box, the style meter, wishes, missions, magic themes
  arBoxEmpty: 'Your box is empty', arDice: 'Mix', arDiced: 'All mixed up! Undo brings it back.', arBoxT: 'Your box', arInBox: 'In your box', arFits: 'Fits well! {n} {x}', arS_cosy: 'Cosy',
  arS_colours: 'Colours', arS_walk: 'Easy walk', arS_special: 'Special', arStyleT: 'Shop style', arStyleL: 'Lounge style', arStars: 'Your style now has {n} stars!',
  arOf: '{a} of {b}', arSetNeed: 'Still needed: {x}', arSetOn: 'Customers tip {n} more', arSetYes: '{x} is complete! Customers tip more now.', arSet_garden: 'Garden set', arSet_ocean: 'Ocean set',
  arSet_home: 'Home set', arSet_royal: 'Royal set', arSet_cafe: 'Garden café set', arSet_music: 'Music set', arSet_family: 'Family set', arWishOf: '{n}\'s wish',
  arReward: 'Reward: {n}', arWishDone: 'Wish granted! A new one comes tomorrow.', arWishYes: '{n} loves it! You get {m}.', arW_nour: 'Nour', arW_omar: 'Omar', arW_lina: 'Lina',
  arW_karim: 'Karim', arW_salma: 'Salma', arW_adam: 'Adam', arSay0: 'I love shops with a story. Surprise me!', arSay1: 'I would love a shop that feels like home.', arSay2: 'I would stay longer if the shop looked like this:',
  arSay3: 'I will bring my friends if you do this:', arSay0l: 'I love lounges with a story. Surprise me!', arSay1l: 'I would love a lounge that feels like home.', arSay2l: 'I would stay longer if the lounge looked like this:', arSay3l: 'I will bring my friends if you do this:', arR_plants: 'Plants: {n}',
  arR_walls: 'Things on the wall: {n}', arR_rug: 'A carpet', arR_rugc: 'A {c} carpet', arR_wc: '{c} walls', arR_tint: 'Something {c}: walls, tiles or furniture', arR_cloth: '{c} table cloths',
  arR_home: 'A home for a pet', arR_pet: 'A pet', arR_floor: 'A {x} floor', arR_wood: 'Walnut or marble furniture', arR_dado: 'A lower wall', arR_cov: 'Table covers: {n}',
  arR_walk: 'More room to walk', arR_door: 'A plant near the door', arR_pcounter: 'A plant beside the counter', arC_green: 'green', arC_blue: 'blue', arC_pink: 'pink',
  arC_purple: 'purple', arC_orange: 'orange', arC_red: 'red', arC_brown: 'brown', arCat_all: 'Everything in your box', arCat_furn: 'Shelves and tables',
  arCat_pets: 'Pets', arCat_plants: 'Plants', arCat_wall: 'For the wall', arCat_fun: 'Fun things', arCat_wand: 'Magic!', arTh_none: 'Just your shop',
  arTh_jungle: 'The jungle!', arTh_sea: 'Under the sea!', arTh_space: 'Off to space!', arTh_candy: 'Candy land!', arMissL: 'Hear the mission again', arMissNear: 'Can you put the {a} next to the {b}?',
  arMissOut: 'Take the {a} out of the box!', arMissYes: 'You did it! Two stars!', arHomeOf: 'home of', arGiftL: 'A surprise for today', arGiftYes: 'A surprise! It is in your box.', arGiftStars: 'Three stars for you!',
  todPal_wall: 'Walls', todPal_floor: 'Floor', todPal_dado: 'Lower wall', todPal_mat: 'Furniture colour', todPal_rug: 'Carpet', todPal_cov: 'Table covers',
  todPal_pfin: 'Piano colour', lgW_keep2: 'Two tables always stay in the lounge'
});
Object.assign(I18N.ar, {   // v42: the box, the style meter, wishes, missions, magic themes
  arBoxEmpty: 'صندوقك فارغ', arDice: 'اخلط', arDiced: 'اختلط كل شيء! التراجع يعيده.', arBoxT: 'صندوقك', arInBox: 'في صندوقك', arFits: 'مكان مناسب! {n} {x}', arS_cosy: 'الدفء',
  arS_colours: 'الألوان', arS_walk: 'سهولة المشي', arS_special: 'التميّز', arStyleT: 'أناقة المتجر', arStyleL: 'أناقة المطعم', arStars: 'أناقتك الآن {n} نجوم!',
  arOf: '{a} من {b}', arSetNeed: 'ما زال ينقص: {x}', arSetOn: 'الزبائن يزيدون البقشيش {n}', arSetYes: 'اكتملت {x}! الزبائن يزيدون البقشيش الآن.', arSet_garden: 'مجموعة الحديقة', arSet_ocean: 'مجموعة المحيط',
  arSet_home: 'مجموعة البيت', arSet_royal: 'المجموعة الملكية', arSet_cafe: 'مجموعة مقهى الحديقة', arSet_music: 'مجموعة الموسيقى', arSet_family: 'مجموعة العائلة', arWishOf: 'أمنية {n}',
  arReward: 'المكافأة: {n}', arWishDone: 'تحققت الأمنية! تأتي أمنية جديدة غدًا.', arWishYes: 'أعجب ذلك {n}! حصلت على {m}.', arW_nour: 'نور', arW_omar: 'عمر', arW_lina: 'لينا',
  arW_karim: 'كريم', arW_salma: 'سلمى', arW_adam: 'آدم', arSay0: 'أحب المتاجر التي لها حكاية. فاجئني!', arSay1: 'أتمنى متجرًا يشبه البيت.', arSay2: 'سأبقى أطول إذا كان المتجر هكذا:',
  arSay3: 'سأحضر أصدقائي إذا فعلت هذا:', arSay0l: 'أحب المطاعم التي لها حكاية. فاجئني!', arSay1l: 'أتمنى مطعمًا يشبه البيت.', arSay2l: 'سأبقى أطول إذا كان المطعم هكذا:', arSay3l: 'سأحضر أصدقائي إذا فعلت هذا:', arR_plants: 'نباتات: {n}',
  arR_walls: 'أشياء على الجدار: {n}', arR_rug: 'سجادة', arR_rugc: 'سجادة بلون {c}', arR_wc: 'جدران بلون {c}', arR_tint: 'شيء بلون {c}: الجدران أو البلاط أو الأثاث', arR_cloth: 'مفارش طاولات بلون {c}',
  arR_home: 'بيت لحيوان أليف', arR_pet: 'حيوان أليف', arR_floor: 'أرضية {x}', arR_wood: 'أثاث من الجوز أو الرخام', arR_dado: 'جدار سفلي', arR_cov: 'أغطية طاولات: {n}',
  arR_walk: 'مساحة أكبر للمشي', arR_door: 'نبتة قرب الباب', arR_pcounter: 'نبتة بجانب المنضدة', arC_green: 'أخضر', arC_blue: 'أزرق', arC_pink: 'وردي',
  arC_purple: 'بنفسجي', arC_orange: 'برتقالي', arC_red: 'أحمر', arC_brown: 'بني', arCat_all: 'كل ما في صندوقك', arCat_furn: 'رفوف وطاولات',
  arCat_pets: 'حيوانات أليفة', arCat_plants: 'نباتات', arCat_wall: 'للجدار', arCat_fun: 'أشياء ممتعة', arCat_wand: 'سحر!', arTh_none: 'متجرك العادي',
  arTh_jungle: 'الغابة!', arTh_sea: 'تحت البحر!', arTh_space: 'إلى الفضاء!', arTh_candy: 'أرض الحلوى!', arMissL: 'اسمع المهمة مرة أخرى', arMissNear: 'هل تضع {a} بجانب {b}؟',
  arMissOut: 'أخرج {a} من الصندوق!', arMissYes: 'أحسنت! نجمتان لك!', arHomeOf: 'بيت', arGiftL: 'مفاجأة اليوم', arGiftYes: 'مفاجأة! إنها في صندوقك.', arGiftStars: 'ثلاث نجوم لك!',
  todPal_wall: 'الجدران', todPal_floor: 'الأرضية', todPal_dado: 'الجدار السفلي', todPal_mat: 'لون الأثاث', todPal_rug: 'السجادة', todPal_cov: 'أغطية الطاولات',
  todPal_pfin: 'لون البيانو', lgW_keep2: 'تبقى طاولتان دائمًا في المطعم'
});
Object.assign(I18N.en, {   // v43: the glass front, the street, curtains, graphics
  frT: 'Shop front', frGlass: 'Glass', frWall: 'Wall', frStreet: 'From the street', frStreetH: 'Your shop as customers see it', frWinH: 'Pick up to 6 things for the window. Customers choose them a little more often.',
  rvT: 'River view', rvH: 'On the balcony. Slide your finger to look around.', rvRoadH: 'Your lounge as the guests see it', rvBack: 'Back into the lounge',
  frBack: 'Back into the shop', frT_win: 'Window', frT_sign: 'Sign', frT_aw: 'Awning', frT_glass: 'Frame', frFull: 'The window holds {n} things. Take one out first.',
  frNo3d: 'The street needs the 3D look. Change it in Graphics.', frWallOn: 'The front is a wall now. Decor brings the glass back.', winT: 'Windows and curtains', cur_curtain: 'Curtains', cur_roller: 'Roller blinds', cur_slats: 'Slat blinds',
  curCol: 'Colour and design', curPat_plain: 'Plain', curPat_stripe: 'Stripes', curPat_dots: 'Dots', curPat_star: 'Stars', curPat_zel: 'Zellige',
  curOpenC: 'Open', curCloseC: 'Closed', curOpen: 'Open the curtains', curClose: 'Close the curtains', gfxT: 'Graphics', gfxH: 'Only for this phone or tablet. Choose Low if the game feels slow or the phone gets warm.',
  gfx_auto: 'The game picks what this device can do', gfx_real: 'Real wood, metal, glass and sunlight. For computers and very strong tablets; downloads about 21 MB the first time', gfx_full: 'Shadows, people in the street, sharp pictures', gfx_light: 'Smoother on older phones, saves the battery', no3d: 'This device or browser cannot show the 3D shop (it needs WebGL2). Update the browser or try another device. Everything else in the menus still works.', gfxNow: 'Now playing: {x}', todPal_win: 'Windows', todPal_ter: 'Terrace', ter_hedge: 'Green hedge', ter_glass: 'Glass screens'
});
Object.assign(I18N.ar, {   // v43: the glass front, the street, curtains, graphics
  frT: 'واجهة المتجر', frGlass: 'زجاج', frWall: 'جدار', frStreet: 'من الشارع', frStreetH: 'متجرك كما يراه الزبائن', frWinH: 'اختر حتى 6 أشياء للواجهة. يختارها الزبائن أكثر قليلًا.',
  rvT: 'منظر النهر', rvH: 'على الشرفة. مرّر إصبعك لتنظر حولك.', rvRoadH: 'مطعمك كما يراه الضيوف', rvBack: 'العودة إلى المطعم',
  frBack: 'العودة إلى المتجر', frT_win: 'الواجهة', frT_sign: 'اللافتة', frT_aw: 'المظلة', frT_glass: 'الإطار', frFull: 'الواجهة تتسع لـ {n} أشياء. أخرج واحدًا أولًا.',
  frNo3d: 'الشارع يحتاج إلى الشكل ثلاثي الأبعاد. غيّره من الرسومات.', frWallOn: 'الواجهة الآن جدار. يعيد الديكور الزجاج.', winT: 'النوافذ والستائر', cur_curtain: 'ستائر', cur_roller: 'ستائر لفّافة', cur_slats: 'ستائر شرائح',
  curCol: 'اللون والنقش', curPat_plain: 'سادة', curPat_stripe: 'خطوط', curPat_dots: 'نقاط', curPat_star: 'نجوم', curPat_zel: 'زليج',
  curOpenC: 'مفتوحة', curCloseC: 'مغلقة', curOpen: 'افتح الستائر', curClose: 'أغلق الستائر', gfxT: 'الرسومات', gfxH: 'لهذا الهاتف أو الجهاز اللوحي فقط. اختر منخفضة إذا كانت اللعبة بطيئة أو سخن الهاتف.',
  gfx_auto: 'تختار اللعبة ما يناسب هذا الجهاز', gfx_real: 'خشب ومعدن وزجاج وضوء شمس كالحقيقة. للحواسيب والأجهزة القوية جدًا، وتنزّل نحو 21 ميغابايت أول مرة', gfx_full: 'ظلال وناس في الشارع وصور واضحة', gfx_light: 'أسلس على الهواتف القديمة وتوفر البطارية', no3d: 'لا يستطيع هذا الجهاز أو المتصفح عرض المتجر بالأبعاد الثلاثية (يحتاج إلى WebGL2). حدّث المتصفح أو جرّب جهازًا آخر. كل ما في القوائم ما زال يعمل.', gfxNow: 'الآن: {x}', todPal_win: 'النوافذ', todPal_ter: 'الشرفة', ter_hedge: 'سياج أخضر', ter_glass: 'ألواح زجاجية'
});
Object.assign(I18N.en, {   // v44: the live party, piano lessons, the lounge's music
  ptSing1: 'Happy birthday to you', ptSing3: 'Happy birthday, dear {k}', ptBlow: 'Tap to blow!', ptAgain: 'Sing again', ptBlowSay: 'Blow out the candles!', ptHappySay: 'Hooray! Happy birthday!', todPartyL: 'A birthday party',
  lmT: 'Lounge music', lmOn: 'Lounge music: on', lmOff: 'Lounge music: off', lmSongs: 'Songs', lmMute: 'The sound of the game is off',
  pnFree: 'Play freely', pnFreeH: 'Tap the keys, or pick a song.', pnM_slow: 'Slow', pnM_normal: 'Normal', pnM_demo: 'Play it for me',
  pnH_slow: 'Press the shining key. The song waits for you.', pnH_normal: 'Press the key when its note comes down.', pnH_demo: 'Watch and listen.',
  pns_bday: 'Happy birthday', pns_twinkle: 'Twinkle', pns_jingle: 'Jingle Bells', pns_mary: 'Mary\'s lamb', pns_row: 'Row your boat', pns_mac: 'Old MacDonald', pns_bridge: 'London Bridge',
  pnEnd1: 'You finished the song!', pnEnd2: 'Very good!', pnEnd3: 'Perfect! Bravo!', pnYou: 'Now it is your turn!', pnTry: 'I try', pnAgain: 'Again', pnNext: 'Next song'
});
Object.assign(I18N.ar, {   // v44: the live party, piano lessons, the lounge's music
  ptSing1: 'سنة حلوة يا جميل', ptSing3: 'سنة حلوة يا {k}', ptBlow: 'اضغط لتنفخ!', ptAgain: 'غنّوا من جديد', ptBlowSay: 'انفخ على الشموع!', ptHappySay: 'مرحى! عيد ميلاد سعيد!', todPartyL: 'حفلة عيد ميلاد',
  lmT: 'موسيقى المطعم', lmOn: 'موسيقى المطعم: تعمل', lmOff: 'موسيقى المطعم: متوقفة', lmSongs: 'الأغاني', lmMute: 'صوت اللعبة مغلق',
  pnFree: 'اعزف كما تحب', pnFreeH: 'اضغط على المفاتيح، أو اختر أغنية.', pnM_slow: 'بطيء', pnM_normal: 'عادي', pnM_demo: 'اعزفها لي',
  pnH_slow: 'اضغط على المفتاح المضيء. الأغنية تنتظرك.', pnH_normal: 'اضغط على المفتاح حين تنزل نوتته.', pnH_demo: 'شاهد واستمع.',
  pns_bday: 'سنة حلوة', pns_twinkle: 'نجمة صغيرة', pns_jingle: 'أجراس العيد', pns_mary: 'خروف ماري', pns_row: 'جدّف بقاربك', pns_mac: 'مزرعة ماكدونالد', pns_bridge: 'جسر لندن',
  pnEnd1: 'أكملت الأغنية!', pnEnd2: 'جيد جدًا!', pnEnd3: 'رائع! أحسنت!', pnYou: 'والآن دورك!', pnTry: 'سأجرّب', pnAgain: 'مرة أخرى', pnNext: 'الأغنية التالية'
});
Object.assign(I18N.en, {   // v45: the guided start
  gdHi: 'Hello {n}! Let us open your shop together. It takes five minutes.', gdGo: 'Let us go!', gdSkip: 'Skip the tour', gdSay: 'Read it to me', gdAgain: 'Show me the tour again', gdLaterT: 'You can see the tour again in your settings.',
  gdBack: 'Let us go back to the shop.', gdAdd: 'Tap ＋ to put your first thing on the shelf.', gdDraw: 'Open your products here.', gdName: 'What do you sell? Write its name.', gdPrice: 'Now choose a price.', gdSave: 'Save it, and it goes on the shelf!',
  gdComing: 'Look, your first customer is coming in!', gdServe: 'Your customer is waiting. Tap Serve!', gdOpen: 'The shop is closed. Turn the sign to open.', gdNoStock: 'The shelves are empty. Fill them again later.', gdDear: 'Too dear! Tap "{i}" on the shelf and choose a lower price.', gdLater: 'Customers come while you play and send their orders. You find them in Orders.',
  gdMenu: 'Open the menu here.', gdDecor: 'I have a present for your shop! Open Decorate.', gdMove: 'Tap here to move things around.', gdPut: 'Your present is in the box. Tap it to put it in the shop.', gdDone: 'Drag things where you like. Then tap Done.',
  gdGoals: 'Every day has new goals. Look here!', gdGoals2: 'Finish a goal and take your prize. New goals come every day.', gdEnd: 'Well done, {n}! Now the shop is yours. Have fun!', gdEndB: 'Play!',
  gdHiT: 'Hello! Come and play with me!', gdComeT: 'Somebody is coming!', gdToyT: 'Give them this toy!', gdWalkT: 'Now they go to pay.', gdPayT: 'Tap the bag!', gdDressT: 'Let us dress up a friend!', gdDress2T: 'Choose new clothes. Then tap here!', gdStoreT: 'You have stars! Look in the star store.', gdStore2T: 'Tap a thing you like!', gdEndT: 'Hooray! Three stars for you!'
});
Object.assign(I18N.ar, {   // v45: the guided start
  gdHi: 'مرحبًا {n}! لنفتح متجرك معًا. يستغرق الأمر خمس دقائق.', gdGo: 'هيا بنا!', gdSkip: 'تخطَّ الجولة', gdSay: 'اقرأها لي', gdAgain: 'أرني الجولة مرة أخرى', gdLaterT: 'يمكنك رؤية الجولة مرة أخرى من إعداداتك.',
  gdBack: 'لنعد إلى المتجر.', gdAdd: 'اضغط ＋ لتضع أول شيء على الرف.', gdDraw: 'افتح منتجاتك من هنا.', gdName: 'ماذا تبيع؟ اكتب اسمه.', gdPrice: 'والآن اختر سعرًا.', gdSave: 'احفظه، وسيظهر على الرف!',
  gdComing: 'انظر، أول زبون يدخل متجرك!', gdServe: 'الزبون ينتظر. اضغط على زر الخدمة!', gdOpen: 'المتجر مغلق. اقلب اللافتة لتفتحه.', gdNoStock: 'الرفوف فارغة. املأها من جديد لاحقًا.', gdDear: 'السعر غالٍ! اضغط على «{i}» على الرف واختر سعرًا أقل.', gdLater: 'يأتي الزبائن أثناء لعبك ويرسلون طلباتهم. تجدها في الطلبات.',
  gdMenu: 'افتح القائمة من هنا.', gdDecor: 'عندي هدية لمتجرك! افتح الديكور.', gdMove: 'اضغط هنا لتحريك الأشياء.', gdPut: 'هديتك في الصندوق. اضغط عليها لتضعها في المتجر.', gdDone: 'اسحب الأشياء إلى حيث تحب. ثم اضغط تم.',
  gdGoals: 'كل يوم فيه أهداف جديدة. انظر هنا!', gdGoals2: 'أكمل هدفًا وخذ جائزتك. تأتي أهداف جديدة كل يوم.', gdEnd: 'أحسنت يا {n}! المتجر لك الآن. استمتع!', gdEndB: 'العب!',
  gdHiT: 'مرحبًا! تعال والعب معي!', gdComeT: 'هناك من يأتي!', gdToyT: 'أعطه هذه اللعبة!', gdWalkT: 'والآن يذهب ليدفع.', gdPayT: 'اضغط على الكيس!', gdDressT: 'لنلبس صديقًا ملابس جديدة!', gdDress2T: 'اختر ملابس جديدة. ثم اضغط هنا!', gdStoreT: 'عندك نجوم! انظر في متجر النجوم.', gdStore2T: 'اضغط على شيء يعجبك!', gdEndT: 'مرحى! ثلاث نجوم لك!'
});
Object.assign(I18N.en, {   // v45: safe copies, one child's save, the parents' page
  cpT: 'Safe copies on this device', cpH: 'The game keeps a copy by itself every day and before each update. If something goes wrong, bring one back. A copy is not a backup: if the phone is lost, it is lost too.', cpNone: 'No copies yet. The first one is made tomorrow.',
  cp_day: 'Copy of the day', cp_upd: 'Before an update', cp_pre: 'Before the last restore', cpBack: 'Bring back', cpDelT: 'Deleted profiles', cpDel: 'Deleted {d}', cpDelH: 'You can bring this profile back for {n} days.',
  cpOneH: 'Bring back one child, or everybody.', cpAll: 'Bring back everything', cpAllH: 'Every profile goes back to this copy.', cpPreH: 'The game keeps a copy of how things are now.',
  kidInQ: '{n} is already on this device. Which one stays?', kidHere: 'On this device', kidFile: 'In the copy', kidRep: 'Use the one in the copy', kidBoth: 'Keep both', kidInOk: 'The profile is back!', kidPin: 'The save is here. Now choose a parent PIN.', kidOut: 'Send to another phone',
  mvT: 'Move to a new phone', mv1: 'On this phone, tap "Export backup" (or "Send to another phone" in a child\'s report) and send the file to yourself.', mv2: 'On the new phone, open MyShop and tap "I already have a save".', mv3: 'Choose the file. Everything comes back, with the PIN of the backup.', haveSave: 'I already have a save', haveSaveH: 'Choose the backup file from your old phone.',
  faWeek: 'The last 7 days: {a} to {b}', faTime: 'Time played', faDays: 'Days played', faJobs: 'Jobs done', faRight: 'Right answers', faServed: 'Customers served', faOf: 'of {n}', faMin: '{n} min', faHM: '{h} h {m} min', faMore: '{t} more than last week', faLess: '{t} less than last week', faSame: 'same as last week',
  faChart: 'Minutes played each day', faPract: 'Practised this week', faDid: 'What they did this week', faNothing: 'Nothing yet this week.', faGood: 'Strong', faMid: 'Getting there', faLow: 'Needs practice', faMoney: 'Money this week', faEarned: 'Earned', faSaved: 'Put in the Save jar', faAll: 'All time', gdAgainP: 'Show the tour', sk_pct: 'Percentages',
  faTipLow: '{s}: still hard.', faTipHigh: '{s}: going very well. Say bravo!', faTipNoQ: 'No sums this week. In Level you can switch on adding up and giving change.', faTipWs: 'Try the 🖍️ workshop together: letters, drawing and little games.', faTipTod: 'A good week! Look at the sticker book together.',
  faHow_sum: 'Count the shopping together at the table, with real coins.', faHow_change: 'Play shop with real coins: pay 10 and ask how much comes back.', faHow_pct: 'Look at the sale signs in a real shop: what is 10% of the price?', faHow_profit: 'Ask: you bought it for 3 and sold it for 5, what is left?', faHow_invoice: 'Read a real receipt together, line by line.', faHow_exch: 'Compare a price in two currencies.', faHow_plan: 'Ask: if 4 are sold each day, how many for a week?',
  faJ_traced: 'letters traced', faJ_drawn: 'drawings', faJ_solved: 'puzzles', faJ_served: 'visitors served', faJ_fed: 'pets fed', faJ_washed: 'pets washed', faJ_wiped: 'paw prints cleaned', faJ_tank: 'fish tank cleaned', faJ_diner: 'diners served', faJ_table: 'tables wiped', faJ_piano: 'songs played', faJ_party: 'parties', faJ_wish: 'wishes come true'
});
Object.assign(I18N.ar, {   // v45: safe copies, one child's save, the parents' page
  cpT: 'نسخ آمنة على هذا الجهاز', cpH: 'تحفظ اللعبة نسخة بنفسها كل يوم وقبل كل تحديث. إذا حدثت مشكلة، استرجع واحدة منها. هذه ليست نسخة احتياطية: إذا ضاع الهاتف ضاعت معه.', cpNone: 'لا توجد نسخ بعد. تُحفظ أول نسخة غدًا.',
  cp_day: 'نسخة اليوم', cp_upd: 'قبل تحديث', cp_pre: 'قبل آخر استرجاع', cpBack: 'استرجع', cpDelT: 'ملفات محذوفة', cpDel: 'حُذف {d}', cpDelH: 'يمكنك استرجاع هذا الملف خلال {n} يومًا.',
  cpOneH: 'استرجع طفلًا واحدًا أو الجميع.', cpAll: 'استرجع كل شيء', cpAllH: 'تعود كل الملفات إلى هذه النسخة.', cpPreH: 'تحفظ اللعبة نسخة من الوضع الحالي.',
  kidInQ: '{n} موجود على هذا الجهاز. أيهما يبقى؟', kidHere: 'على هذا الجهاز', kidFile: 'في النسخة', kidRep: 'استعمل الذي في النسخة', kidBoth: 'احتفظ بالاثنين', kidInOk: 'عاد الملف!', kidPin: 'وصل الحفظ. اختر الآن رمز الوالدين.', kidOut: 'أرسله إلى هاتف آخر',
  mvT: 'الانتقال إلى هاتف جديد', mv1: 'على هذا الهاتف، اضغط «تصدير نسخة احتياطية» (أو «أرسله إلى هاتف آخر» في تقرير الطفل) وأرسل الملف إلى نفسك.', mv2: 'على الهاتف الجديد، افتح MyShop واضغط «عندي حفظ من قبل».', mv3: 'اختر الملف. يعود كل شيء مع رمز النسخة الاحتياطية.', haveSave: 'عندي حفظ من قبل', haveSaveH: 'اختر ملف النسخة الاحتياطية من هاتفك القديم.',
  faWeek: 'آخر 7 أيام: من {a} إلى {b}', faTime: 'وقت اللعب', faDays: 'أيام اللعب', faJobs: 'مهام منجزة', faRight: 'إجابات صحيحة', faServed: 'زبائن خُدموا', faOf: 'من {n}', faMin: '{n} د', faHM: '{h} س {m} د', faMore: 'أكثر من الأسبوع الماضي بـ {t}', faLess: 'أقل من الأسبوع الماضي بـ {t}', faSame: 'مثل الأسبوع الماضي',
  faChart: 'دقائق اللعب كل يوم', faPract: 'ما تدرّب عليه هذا الأسبوع', faDid: 'ما فعله هذا الأسبوع', faNothing: 'لا شيء بعد هذا الأسبوع.', faGood: 'قوي', faMid: 'يتحسن', faLow: 'يحتاج تدريبًا', faMoney: 'مال هذا الأسبوع', faEarned: 'كسب', faSaved: 'وُضع في حصالة الادخار', faAll: 'منذ البداية', gdAgainP: 'أرِه الجولة', sk_pct: 'النسب المئوية',
  faTipLow: '{s}: ما زال صعبًا.', faTipHigh: '{s}: يسير بشكل ممتاز. قل له أحسنت!', faTipNoQ: 'لا حساب هذا الأسبوع. من المستوى يمكنك تشغيل الجمع وإعادة الباقي.', faTipWs: 'جرّبا معًا الورشة 🖍️: حروف ورسم وألعاب صغيرة.', faTipTod: 'أسبوع جيد! تصفحا معًا كتاب الملصقات.',
  faHow_sum: 'اجمعا المشتريات معًا على الطاولة بنقود حقيقية.', faHow_change: 'العبا لعبة المتجر بنقود حقيقية: ادفع 10 واسأل كم يبقى.', faHow_pct: 'انظرا إلى لافتات التخفيض في متجر حقيقي: كم تساوي 10% من السعر؟', faHow_profit: 'اسأل: اشتريته بـ 3 وبعته بـ 5، كم بقي لك؟', faHow_invoice: 'اقرآ معًا فاتورة حقيقية سطرًا سطرًا.', faHow_exch: 'قارنا سعرًا بعملتين.', faHow_plan: 'اسأل: إذا بيع 4 كل يوم، كم نحتاج لأسبوع؟',
  faJ_traced: 'حروف كُتبت', faJ_drawn: 'رسومات', faJ_solved: 'ألغاز', faJ_served: 'زوار خُدموا', faJ_fed: 'حيوانات أُطعمت', faJ_washed: 'حيوانات غُسلت', faJ_wiped: 'آثار أقدام نُظفت', faJ_tank: 'تنظيف الحوض', faJ_diner: 'ضيوف خُدموا', faJ_table: 'طاولات مُسحت', faJ_piano: 'أغانٍ عُزفت', faJ_party: 'حفلات', faJ_wish: 'أمنيات تحققت'
});
Object.assign(I18N.en, {   // v47: the item library, the little one's helpers
  libT: 'Library', libChoose: 'Choose from the library', libSearch: 'Search: teddy, apple...', libAll: 'All', libNone: 'Nothing found. Try another word, or take a picture.',
  todMateL: 'Your helper', todMateGo: 'I will bring it!', todMateClean: 'I will clean it!',
  gdLib: 'Tap here to choose something to sell!', gdLib2: 'Tap the thing you like!', gdBringT: 'Your helper brings it!'
});
Object.assign(I18N.ar, {
  libT: 'المكتبة', libChoose: 'اختر من المكتبة', libSearch: 'ابحث: دبدوب، تفاحة...', libAll: 'الكل', libNone: 'لم نجد شيئًا. جرّب كلمة أخرى أو التقط صورة.',
  todMateL: 'مساعدك', todMateGo: 'سأحضرها!', todMateClean: 'سأنظفه!',
  gdLib: 'اضغط هنا لتختار شيئًا تبيعه!', gdLib2: 'اضغط على الشيء الذي يعجبك!', gdBringT: 'مساعدك يحضرها!'
});
Object.assign(I18N.en, {   // v48: the checkout, Adam and Sara at work, shop or online
  coHello: 'Hello! I would like to pay, please.', coCheckS: 'Is my bill right?', coPay_card: 'I pay with my card.', coPay_exact: 'Here is the exact money.', coPay_cash: 'Here you are!', coBagS: 'Can I have a bag, please?', coByeS: 'Bye! See you soon!', coAsk: 'This bill looks strange. Can you check it, please?',
  coEmpty: 'The bill is empty.', coScanH: 'Tap every item to scan it.', coCheckH: 'Compare the bill with the price tags. Is a line wrong? Tap it.', coRight: 'The bill is right', coYes: 'Yes, the bill is right!', coWasOk: 'Every line was right this time.', coLineOk: 'This line is right. Look again.', coLook: 'Look again: something is wrong.', coGood: 'Good eye!',
  coBadPrice: '{i} costs {p}.', coBadQty: '{i}: only {q} on the counter.', coBadExtra: '{i} is not on the counter.', coBadTotal: 'The total was wrong.',
  coYouGive: 'You give back', coGiveB: 'Give the change', coTake: 'Take the money', coCardB: 'Card on the reader', coTooMuch: 'That is too much.', coTooFew: 'That is not enough yet.', coShow: '{a} - {b} = {c}. Here are the coins.', coBagB: 'Put it all in the bag', coThanks: 'Thank you for shopping with us!', coClose: 'Close', coUndoL: 'Take the last coin back',
  adAsk: '{n} needs you: is this bill right? Tap {n}.', adThx: 'Thank you, you helped me a lot!', adOk: 'Thank you for looking!', adPacked: '{n} packed an online order.', adBy: 'Packed by {n}', adHint: '{n} serves every second customer and packs every second online order. When you see ❓, tap to check a bill.',
  saNone: '{n}: the warehouse has no more {i}.', saRule: 'Fill a shelf when there are', saLeft: '{n} left', saList: 'Nothing left in the warehouse', saBuy: 'Buy',
  crServed: 'Customers', crBills: 'Bills checked', crPacked: 'Parcels packed', crTook: 'Money taken', crWage: 'Wage a day', crFast: 'Training makes the helper faster', crBest: 'Fully trained!', crTrain: 'Train', crDone: '{n} is faster now!',
  cmT: 'Shop or online?', cmWeek: 'The last 7 days', cmShop: 'In the shop', cmNet: 'Online', cmNone: 'No sales yet. Come back after your first customers.', cmQ: 'Which one brought more money?', cmQp: 'Which one made more profit?', cmQn: 'Where did you sell more things?', cmRight: 'Yes, you know your shop!', cmWrong: 'Surprise! Look at the numbers.',
  cmCust: 'Customers', cmAvg: 'Each customer pays', cmTips: 'Tips', cmWinS: 'The shop is ahead this week!', cmWinN: 'Online is ahead this week!', cmTie: 'Both are the same.',
  cmTipNet: 'Nobody has ordered online yet. Orders come while you are away.', cmTipShop: 'Nobody has paid at the till yet. Open the shop and wait for customers.', cmTipLate: 'Online, late parcels cost stars. Send them the same day.', cmTipWait: 'Some parcels are still waiting. Pack and send them.', cmTipLost: 'In the shop more customers left without buying. Look at your prices and shelves.', cmTipAvgS: 'A customer in the shop pays {a}, online only {b}.', cmTipAvgN: 'An online customer pays {a}, in the shop only {b}.', cmTipBoth: 'Good: you sell in two ways. If one is quiet, the other helps.',
  gdCo_scan: 'Tap the item to scan it!', gdCo_check: 'Check the bill, then tap here!', gdCo_bad: 'This line is wrong. Tap it!', gdCo_pay: 'Now the money!', gdCo_coin: 'Give back this one!', gdCo_bag: 'Put it in the bag!', gdCo_bye: 'Say thank you!'
});
Object.assign(I18N.ar, {
  coHello: 'مرحبًا! أريد أن أدفع من فضلك.', coCheckS: 'هل فاتورتي صحيحة؟', coPay_card: 'سأدفع بالبطاقة.', coPay_exact: 'تفضل المبلغ بالضبط.', coPay_cash: 'تفضل!', coBagS: 'هل يمكنني أخذ كيس من فضلك؟', coByeS: 'مع السلامة! أراك قريبًا!', coAsk: 'هذه الفاتورة غريبة. هل تتحقق منها من فضلك؟',
  coEmpty: 'الفاتورة فارغة.', coScanH: 'اضغط على كل غرض لتمسحه.', coCheckH: 'قارن الفاتورة ببطاقات الأسعار. هل يوجد سطر خاطئ؟ اضغط عليه.', coRight: 'الفاتورة صحيحة', coYes: 'نعم، الفاتورة صحيحة!', coWasOk: 'كل السطور كانت صحيحة هذه المرة.', coLineOk: 'هذا السطر صحيح. انظر مرة أخرى.', coLook: 'انظر مرة أخرى: هناك خطأ.', coGood: 'نظرك قوي!',
  coBadPrice: 'سعر {i} هو {p}.', coBadQty: '{i}: يوجد {q} فقط.', coBadExtra: '{i} ليس على الطاولة.', coBadTotal: 'المجموع كان خاطئًا.',
  coYouGive: 'ستعيد', coGiveB: 'أعد الباقي', coTake: 'خذ المال', coCardB: 'البطاقة على الجهاز', coTooMuch: 'هذا كثير.', coTooFew: 'هذا لا يكفي بعد.', coShow: '{a} - {b} = {c}. هذه هي القطع.', coBagB: 'ضع كل شيء في الكيس', coThanks: 'شكرًا لتسوقك معنا!', coClose: 'إغلاق', coUndoL: 'استرجع آخر قطعة',
  adAsk: '{n} يحتاجك: هل هذه الفاتورة صحيحة؟ اضغط على {n}.', adThx: 'شكرًا، ساعدتني كثيرًا!', adOk: 'شكرًا على المراجعة!', adPacked: '{n} غلّف طلبًا من الإنترنت.', adBy: 'غلّفه {n}', adHint: '{n} يخدم زبونًا من كل اثنين ويغلّف طلبًا من كل طلبين من الإنترنت. عندما ترى ❓ اضغط لتراجع فاتورة.',
  saNone: '{n}: لم يبق في المستودع: {i}.', saRule: 'املأ الرف عندما يبقى', saLeft: 'يبقى {n}', saList: 'لم يبق شيء في المستودع', saBuy: 'شراء',
  crServed: 'الزبائن', crBills: 'فواتير تم فحصها', crPacked: 'طرود مغلفة', crTook: 'المال المقبوض', crWage: 'أجر اليوم', crFast: 'التدريب يجعل المساعد أسرع', crBest: 'تدريب كامل!', crTrain: 'تدريب', crDone: '{n} أسرع الآن!',
  cmT: 'المتجر أم الإنترنت؟', cmWeek: 'آخر 7 أيام', cmShop: 'في المتجر', cmNet: 'عبر الإنترنت', cmNone: 'لا مبيعات بعد. عد بعد أول زبائنك.', cmQ: 'أيهما جلب مالًا أكثر؟', cmQp: 'أيهما حقق ربحًا أكبر؟', cmQn: 'أين بعت أشياء أكثر؟', cmRight: 'نعم، أنت تعرف متجرك!', cmWrong: 'مفاجأة! انظر إلى الأرقام.',
  cmCust: 'الزبائن', cmAvg: 'يدفع كل زبون', cmTips: 'البقشيش', cmWinS: 'المتجر متقدم هذا الأسبوع!', cmWinN: 'الإنترنت متقدم هذا الأسبوع!', cmTie: 'الاثنان متساويان.',
  cmTipNet: 'لم يطلب أحد عبر الإنترنت بعد. تأتي الطلبات عندما تكون غائبًا.', cmTipShop: 'لم يدفع أحد في المتجر بعد. افتح المتجر وانتظر الزبائن.', cmTipLate: 'الطرود المتأخرة تفقدك النجوم. أرسلها في اليوم نفسه.', cmTipWait: 'بعض الطرود ما زالت تنتظر. غلّفها وأرسلها.', cmTipLost: 'في المتجر غادر زبائن أكثر دون شراء. انظر إلى أسعارك ورفوفك.', cmTipAvgS: 'يدفع زبون المتجر {a}، وزبون الإنترنت {b} فقط.', cmTipAvgN: 'يدفع زبون الإنترنت {a}، وزبون المتجر {b} فقط.', cmTipBoth: 'جيد: تبيع بطريقتين. إذا هدأت واحدة ساعدتها الأخرى.',
  gdCo_scan: 'اضغط على الغرض لتمسحه!', gdCo_check: 'تحقق من الفاتورة ثم اضغط هنا!', gdCo_bad: 'هذا السطر خاطئ. اضغط عليه!', gdCo_pay: 'الآن المال!', gdCo_coin: 'أعد هذه القطعة!', gdCo_bag: 'ضعه في الكيس!', gdCo_bye: 'قل شكرًا!'
});

/* v49: man or lady, new haircuts and clothes */
Object.assign(I18N.en, {
  sex_m: 'Man', sex_f: 'Lady', sexK_m: 'Boy', sexK_f: 'Girl', avShoe: 'Shoes', shoe_sneakers: 'Sneakers', shoe_boots: 'Boots', shoe_sandals: 'Sandals', shoe_heels: 'Heels',
  hair_fade: 'Fade', hair_quiff: 'Quiff', hair_slick: 'Combed back', hair_locs: 'Locs', hair_pixie: 'Pixie', hair_chignon: 'Low bun', hair_plait: 'Side braid', hair_halfup: 'Half up', hair_fringe: 'Fringe',
  top_shirt: 'Shirt', top_sweater: 'Sweater', top_suit: 'Suit', top_burnous: 'Burnous', top_blouse: 'Blouse', top_summer: 'Summer dress', top_kaftan: 'Kaftan', bot_jeans: 'Jeans', bot_maxi: 'Long skirt',
  hat_fedora: 'Fedora', hat_shayla: 'Shawl hijab', hat_flowers: 'Flower crown', gl_cat: 'Cat eye', ex_tie: 'Tie', ex_bowtie: 'Bow tie', ex_purse: 'Handbag',
});
Object.assign(I18N.ar, {
  sex_m: 'رجل', sex_f: 'سيدة', sexK_m: 'ولد', sexK_f: 'بنت', avShoe: 'الحذاء', shoe_sneakers: 'حذاء رياضي', shoe_boots: 'بوت', shoe_sandals: 'صندل', shoe_heels: 'كعب',
  hair_fade: 'متدرج', hair_quiff: 'مرفوع', hair_slick: 'للخلف', hair_locs: 'جدائل', hair_pixie: 'قصير ناعم', hair_chignon: 'كعكة منخفضة', hair_plait: 'ضفيرة جانبية', hair_halfup: 'نصف مرفوع', hair_fringe: 'غرّة',
  top_shirt: 'قميص', top_sweater: 'كنزة', top_suit: 'بدلة', top_burnous: 'برنوس', top_blouse: 'بلوزة', top_summer: 'فستان صيفي', top_kaftan: 'قفطان', bot_jeans: 'جينز', bot_maxi: 'تنورة طويلة',
  hat_fedora: 'قبعة فيدورا', hat_shayla: 'حجاب شال', hat_flowers: 'تاج زهور', gl_cat: 'عين القطة', ex_tie: 'ربطة عنق', ex_bowtie: 'فيونكة عنق', ex_purse: 'حقيبة يد',
});
/* v49: the lounge delivers */
Object.assign(I18N.en, {
  dlT: 'Home delivery', dlFee: 'Delivery', dlRing: 'The phone is ringing! Tap it.', dlMissed: 'Nobody answered the phone. They will call again.', dlAsk: 'Hello! I am at home and hungry. Can you send me {l}, please?',
  dlYes: 'Yes, we send it!', dlNo: 'Sorry, not now', dlCookH: 'Make the food, then pack it for the scooter.', dlPackH: 'Everything is ready. Put it in the bag!', dlPack: 'Pack it and call the scooter', dlCome: 'The scooter is on its way!', dlHere: 'The rider is here for the food!',
  dlGive: 'Give the food and the bill', dlBye: 'The rider takes the food to the customer.', dlGone: 'This delivery is finished.', dlPaid: 'Off it goes! You got {n}.', dlDay: '{n} home deliveries: {m}',
  dlSt_order: 'is calling', dlSt_wait: 'waits for the food', dlSt_pack: 'ready to pack', dlSt_come: 'scooter on its way', dlSt_bill: 'the rider is here', dlSt_out: 'riding away', dlB_order: 'Answer', dlB_wait: 'Cook', dlB_pack: 'Pack', dlB_bill: 'Give it',
  dlTod: 'The scooter is here! Which food?', dlTodBye: 'Thank you! Bye bye!',
  rcCard: 'Card', rcCash: 'Cash', rcChange: 'Change', rcNo: 'No. {n}', rcThanks: 'Thank you for shopping with us!',
  careT: 'Likes your shop', careH: '{n} hearts out of 5', careGood: 'Hello again! Last time you were quick, thank you.', careLove: 'Hi! This is my favourite shop!', care_slow: 'Hello. Last time I waited a long time...', care_wrong: 'Hello. Is my bill right this time?', care_wait: 'Hello. Last time nobody came to the till, so I left.',
  care_sold: 'Hello. Last time {i} was sold out.', careBack: 'You have {i} again! I came back for it.', care_help: 'Hello! You helped me so well.',
  careL_good: 'Last time: quick and right.', careL_slow: 'Last time: waited a long time.', careL_wrong: 'Last time: there was a mistake at the till.', careL_wait: 'Last time: left without buying, nobody came.', careL_sold: 'Last time: {i} was sold out.', careL_help: 'Last time: you helped them.',
  careTap: '{n} needs help. Tap them!', careH_p: 'Tap the right thing.', careH_n: 'Tap the right number.', careThx: '{n} says thank you! +6 XP', careOk: '{n} found it.',
  careQ_where: 'Excuse me, where can I find {c}?', careQ_cheap: '{i} costs {p}. Do you have something cheaper?', careQ_fit: 'I have {m}. What can I buy?', careQ_count: '{i} costs {p}. I have {m}. How many can I buy?',
  careNo_where: '{i}? That is {c}.', careNo_cheap: '{i} costs {p}. That is not cheaper.', careNo_fit: '{i} costs {p}. I only have {m}.', careNo_count: '{n} would cost {s}. I have {m}. What is the most I can buy?',
});
Object.assign(I18N.ar, {
  dlT: 'توصيل إلى المنزل', dlFee: 'التوصيل', dlRing: 'الهاتف يرن! اضغط عليه.', dlMissed: 'لم يرد أحد على الهاتف. سيتصلون مرة أخرى.', dlAsk: 'مرحبًا! أنا في البيت وجائع. هل ترسلون لي {l} من فضلكم؟',
  dlYes: 'نعم، سنرسله!', dlNo: 'عذرًا، ليس الآن', dlCookH: 'حضّر الطعام ثم ضعه في الكيس للدراجة.', dlPackH: 'كل شيء جاهز. ضعه في الكيس!', dlPack: 'ضعه في الكيس واطلب الدراجة', dlCome: 'الدراجة في الطريق!', dlHere: 'وصل عامل التوصيل ليأخذ الطعام!',
  dlGive: 'أعطه الطعام والفاتورة', dlBye: 'عامل التوصيل يأخذ الطعام إلى الزبون.', dlGone: 'انتهى هذا التوصيل.', dlPaid: 'انطلق الطلب! حصلت على {n}.', dlDay: 'توصيلات إلى المنزل {n}: {m}',
  dlSt_order: 'يتصل', dlSt_wait: 'ينتظر الطعام', dlSt_pack: 'جاهز للتغليف', dlSt_come: 'الدراجة في الطريق', dlSt_bill: 'وصل عامل التوصيل', dlSt_out: 'في طريقه إلى الزبون', dlB_order: 'أجب', dlB_wait: 'اطبخ', dlB_pack: 'غلّف', dlB_bill: 'أعطه',
  dlTod: 'وصلت الدراجة! أي طعام؟', dlTodBye: 'شكرًا! مع السلامة!',
  rcCard: 'بطاقة', rcCash: 'نقدًا', rcChange: 'الباقي', rcNo: 'رقم {n}', rcThanks: 'شكرًا لتسوقكم معنا!',
  careT: 'يحب متجرك', careH: '{n} قلوب من 5', careGood: 'مرحبًا من جديد! كنت سريعًا في المرة الماضية، شكرًا.', careLove: 'أهلًا! هذا متجري المفضل!', care_slow: 'مرحبًا. انتظرت طويلًا في المرة الماضية...', care_wrong: 'مرحبًا. هل فاتورتي صحيحة هذه المرة؟', care_wait: 'مرحبًا. لم يأتِ أحد إلى الصندوق في المرة الماضية فغادرت.',
  care_sold: 'مرحبًا. في المرة الماضية نفد {i}.', careBack: 'عاد {i} إلى الرف! رجعت من أجله.', care_help: 'مرحبًا! ساعدتني كثيرًا.',
  careL_good: 'آخر مرة: خدمة سريعة وصحيحة.', careL_slow: 'آخر مرة: انتظار طويل.', careL_wrong: 'آخر مرة: كان هناك خطأ عند الصندوق.', careL_wait: 'آخر مرة: غادر دون شراء، لم يأتِ أحد.', careL_sold: 'آخر مرة: نفد {i}.', careL_help: 'آخر مرة: ساعدته.',
  careTap: '{n} بحاجة إلى مساعدة. اضغط عليه!', careH_p: 'اضغط على الشيء الصحيح.', careH_n: 'اضغط على العدد الصحيح.', careThx: '{n} يشكرك! ‎+6 XP', careOk: '{n} وجد ما يريد.',
  careQ_where: 'من فضلك، أين أجد {c}؟', careQ_cheap: 'سعر {i} هو {p}. هل لديك شيء أرخص؟', careQ_fit: 'معي {m}. ماذا يمكنني أن أشتري؟', careQ_count: 'سعر {i} هو {p}. معي {m}. كم يمكنني أن أشتري؟',
  careNo_where: '{i}؟ هذا من قسم {c}.', careNo_cheap: 'سعر {i} هو {p}. هذا ليس أرخص.', careNo_fit: 'سعر {i} هو {p}. معي {m} فقط.', careNo_count: 'ثمن {n} هو {s}. معي {m}. ما أكبر عدد يمكنني شراؤه؟',
});

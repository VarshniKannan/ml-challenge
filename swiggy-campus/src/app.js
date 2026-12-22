'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rs = n => '₹' + n;
const img = (n, a = '') => `<img src="${window.IMG?.[n] || `assets/img/${n}.webp`}" alt="" ${a}>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const ICONS = {
  home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
  group: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>',
  plan: '<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.500 18.500h5"/>',
  deals: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1"/>',
  earn: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l2-9h-3M4 11h6l3 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', ticket: '<path d="M3 7h18v4a2 2 0 0 0 0 3v4H3v-4a2 2 0 0 0 0-3zM14 7v11"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.300"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- state ---------- */
const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const at = (day, h, m = 0) => day * 86400 + h * 3600 + m * 60;   // week starts on Saturday
const TIMES = { thu: at(5, 21, 12), fri: at(6, 19, 2), late: at(6, 21, 12) };

let S, timers = [];
function fresh() {
  timers.forEach(clearTimeout); timers = [];
  return {
    clock: TIMES.thu, screen: 'welcome', tab: 'home', from: 'home', cafe: null, cart: {}, coupon: null, window: '7 to 8 pm',
    budget: 500, spent: 310, query: '', meals: null, sheet: null, orders: [], placed: 0,
    coupons: [{ id: 'c1', amt: 30, code: 'CHAI30', from: 'Bought at Chai Adda', min: 99, status: 'mine' }],
    scanned: false,
    group: { step: 'pick', item: null, members: ['Meera', 'Divya'], paid: {} },
    deals: DEALS.map(d => ({ ...d })), claimed: {},
    shifts: [], shiftsOk: false, run: 0, handed: false,
    cafes: CAFES.map(c => ({ ...c })),
  };
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

/* ---------- derived ---------- */
const ITEMS = {};
CAFES.forEach(c => c.items.forEach(i => { ITEMS[i.id] = { ...i, cafe: c.id }; }));
STORE.items.forEach(i => { ITEMS[i.id] = { ...i, cafe: 'store' }; });
const cafe = id => S.cafes.find(c => c.id === id) || STORE;
const day = () => Math.floor(S.clock / 86400);
const isOpen = () => day() < 6;
const dealsOpen = () => { const h = S.clock % 86400 / 3600; return h >= 21 && h < 22; };
const inCart = id => Object.entries(S.cart).filter(([k]) => ITEMS[k].cafe === id).reduce((a, [, q]) => a + q, 0);
const slotsLeft = c => c.slots - inCart(c.id);
const cartCafes = () => [...S.cafes, STORE].filter(c => inCart(c.id));
const count = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
const bill = () => {
  const items = Object.entries(S.cart).reduce((a, [k, q]) => a + ITEMS[k].price * q, 0);
  const cp = S.coupon && S.coupons.find(c => c.id === S.coupon);
  const off = cp && items >= cp.min ? cp.amt : 0;
  return { items, off, fee: FEE, usual: USUAL_FEE * cartCafes().length, total: items + FEE - off };
};
const left = () => Math.max(0, S.budget - S.spent);
const clockText = () => { const s = S.clock % 86400, h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return `${DAYS[day()].slice(0, 3)} ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const hms = s => { s = Math.max(0, s); const p = n => String(n).padStart(2, '0'); return `${s >= 3600 ? Math.floor(s / 3600) + 'h ' : ''}${p(Math.floor(s % 3600 / 60))}m ${p(s % 60)}s`; };
const orderCloses = () => hms(at(6, 0) - S.clock);
const dealsClose = () => hms(day() * 86400 + 22 * 3600 - S.clock);
const shares = () => { const g = S.group, n = g.members.length + 1, t = g.item.price + FEE, b = Math.floor(t / n); return ['You', ...g.members].map((m, i) => ({ name: m, amt: b + (i < t % n ? 1 : 0) })); };
const shareOver = () => { const o = shares()[0].amt - left(); return S.group.paid.You || o <= 0 ? '' : `<p class="warn">Your share is ${rs(o)} over this week’s food money.</p>`; };
const groupDone = () => S.group.step === 'pay' && shares().every(s => S.group.paid[s.name]);
const zoneOrders = () => WEEKS.reduce((a, b) => a + b, 0) + S.placed;
const pct = (a, b) => Math.min(100, Math.round(a / b * 100));

/* ---------- small pieces ---------- */
const mark = d => d ? `<span class="veg ${d}" role="img" aria-label="${{ v: 'Veg', e: 'Has egg', n: 'Non-veg' }[d]}"></span>` : '';
const bar = (t, right = '') => `<header class="top"><button class="ico" data-a="back" aria-label="Back">${ic('back')}</button><h1>${t}</h1>${right}</header>`;
function addBtn(id, slots = 99) {
  const q = S.cart[id] || 0, n = esc(ITEMS[id].name);
  if (q) return `<div class="qty"><button data-a="dec" data-v="${id}" aria-label="Remove one ${n}">−</button><span>${q}</span><button data-a="inc" data-v="${id}" aria-label="Add one ${n}">+</button></div>`;
  if (!isOpen()) return `<button class="add" disabled>Opens Sat</button>`;
  return `<button class="add" data-a="inc" data-v="${id}" aria-label="Add ${n}" ${slots < 1 ? 'disabled' : ''}>${slots < 1 ? 'Full' : 'Add'}</button>`;
}
const slotText = c => { const n = slotsLeft(c); return n < 1 ? '<span class="low">Full for this Friday</span>' : `<span class="${n < 10 ? 'low' : ''}">${plural(n, 'slot')} left</span> of ${c.cap}`; };

/* ---------- screens ---------- */
const V = {};

V.welcome = () => `<div class="welcome">
  <div class="scene">${img('crescent_moon', 'style="width:58px;right:42px;top:14px"')}<div class="hill"></div>
    ${img('school', 'style="width:138px;left:32px;bottom:32px"')}${img('hut', 'style="width:62px;right:98px;bottom:42px"')}${img('hut', 'style="width:46px;right:44px;bottom:35px"')}
    ${img('motor_scooter', 'style="width:66px;left:174px;bottom:20px;transform:scaleX(-1)"')}</div>
  <div class="wbody"><h1 style="font-size:32px;font-weight:800;line-height:1.03;color:var(--o2)">Your college is far out. Friday dinner still comes.</h1>
    <div class="stat"><span class="dot">${ic('pin')}</span><span><b>${COLLEGE.name}</b>27 km from the nearest Swiggy zone</span></div>
    <div class="stat"><span class="dot">${ic('x')}</span><span><b>Everyday Swiggy delivery</b>Not available here yet</span></div>
    <div class="stat"><span class="dot g">${ic('check')}</span><span><b>Swiggy Campus is open here</b>Order Saturday to Thursday. Students who live nearby deliver on Friday for ${rs(FEE)}.</span></div>
    <button class="btn" style="margin-top:auto" data-a="enter">Order for Friday</button></div></div>`;

V.home = () => {
  const open = isOpen(), o = S.orders[0];
  return `<section class="hero">
    <div class="place"><div class="grow"><b>${COLLEGE.hostel}</b><span>${COLLEGE.name}</span></div>
      <button class="ico" data-a="go" data-v="coupons" aria-label="Coupons">${ic('ticket')}<em>${S.coupons.filter(c => c.status === 'mine').length}</em></button></div>
    <h1>${open ? 'Friday dinner, brought to your hostel' : 'It’s Friday. Dinner is on the road'}</h1>
    <div class="road">${img('motor_scooter', `class="sc" style="left:${(Math.min(day(), open ? 5 : 5.1) + .5) / 7 * 100}%"`)}${img('school', 'class="sch"')}
      ${DAYS.map((d, i) => `<span class="${i === 6 ? 'fri' : ''}">${d.slice(0, 3)}</span>`).join('')}</div>
    <div class="count">${open ? `<p>Orders close<br>Thursday midnight</p><span class="num" data-t="order">${orderCloses()}</span>` : `<p>Ordering for next Friday opens tomorrow, Saturday</p>`}</div>
  </section>
  <div class="pad">
    ${o ? `<button class="ordercard" data-a="track" data-v="0">${img('motor_scooter')}<span class="grow"><h3>${o.title}</h3><span class="sm">${o.done ? 'Delivered' : open ? `Booked for Friday, ${o.window}` : 'On the way tonight'}</span></span><b>View</b></button>` : ''}
    <h2 class="sec">Cafés cooking for Friday</h2>
    <p class="mute sm">Pick from as many as you like. Delivery stays ${rs(FEE)}.</p>
    ${S.cafes.map(c => `<button class="cafe ${c.slots ? '' : 'full'}" data-a="cafe" data-v="${c.id}"><span class="thumb">${img(c.img)}</span><span class="grow"><h3>${c.name}</h3><span class="mute sm">${c.about}</span>
      <span class="meter" style="display:block"><i style="width:${pct(slotsLeft(c), c.cap)}%" data-m="${c.id}"></i></span><span class="sm" data-s="${c.id}">${slotText(c)}</span></span></button>`).join('')}
    <h2 class="sec">Hostel essentials</h2>
    <p class="mute sm" style="margin-bottom:10px">Same trip, packed in a plain sealed bag.</p>
    <div class="shelf">${STORE.items.map(i => `<div><span class="thumb">${img(i.img)}</span><p>${i.name}<br><b>${rs(i.price)}</b></p>${addBtn(i.id)}</div>`).join('')}</div>
    <button class="zone" data-a="go" data-v="zone">${img('school', 'width="58"')}<span class="grow"><h3>${zoneOrders() >= ZONE_GOAL ? 'Alternate-day delivery unlocked' : `${ZONE_GOAL - zoneOrders()} orders to alternate-day delivery`}</h3>
      <span class="meter" style="display:block"><i style="width:${pct(zoneOrders(), ZONE_GOAL)}%"></i></span></span></button>
  </div>`;
};

V.cafe = () => {
  const c = cafe(S.cafe), n = slotsLeft(c);
  return bar(c.name) + `<div class="pad" style="padding-top:2px">
    <div class="slotline"><div class="row"><span class="grow" data-s="${c.id}">${slotText(c)}</span>${isOpen() && c.slots ? `<b class="strong" data-t="order" style="font-variant-numeric:tabular-nums">${orderCloses()}</b>` : ''}</div>
      <div class="meter" style="background:#fff"><i style="width:${pct(n, c.cap)}%" data-m="${c.id}"></i></div>
      <p class="sm mute" style="margin-top:6px">Small kitchen, so each dish uses one Friday slot. ${c.km} km from campus.</p></div>
    ${c.items.map(i => `<div class="item"><span class="thumb">${img(i.img)}</span><span class="grow"><b>${mark(i.diet)}${i.name}</b>${rs(i.price)}</span>${addBtn(i.id, n)}</div>`).join('')}
    ${inCart(c.id) ? `<button class="btn alt gap" data-a="tab" data-v="home">Add from another café, same ${rs(FEE)} delivery</button>` : ''}</div>`;
};

function swapFor() {
  const need = bill().total - left(), ok = { v: 'v', e: 've', n: 'ven' }; let best = null;
  for (const k of Object.keys(S.cart)) {
    const a = ITEMS[k]; if (!a.kind) continue;
    for (const b of Object.values(ITEMS)) {
      const save = a.price - b.price;
      if (b.kind !== a.kind || save <= 0 || !ok[a.diet].includes(b.diet) || S.cart[b.id] || slotsLeft(cafe(b.cafe)) < 1) continue;
      const fits = save >= need, score = fits ? 1000 - save : save;
      if (!best || score > best.score) best = { a, b, save, fits, score };
    }
  }
  return best;
}
V.cart = () => {
  if (!count()) return bar('Your cart') + `<div class="pad center">${img('takeout_box', 'width="120" style="margin:40px auto 10px"')}<h2>Nothing here yet</h2><p class="mute gap">Add dishes from any café. One partner collects them all.</p><button class="btn gap" data-a="tab" data-v="home">See cafés</button></div>`;
  const b = bill(), cs = cartCafes(), over = b.total - left(), sw = over > 0 ? swapFor() : null, cp = S.coupons.find(c => c.status === 'mine');
  return bar('Your cart') + `<div class="pad" style="padding-top:0">
    <div class="route">${cs.map(c => `<div>${img(c.img || 'package')}${c.name}</div><hr>`).join('')}<div>${img('motor_scooter', 'class="flip"')}${rs(FEE)} once</div><hr><div>${img('school')}Hostel</div></div>
    <p class="mute sm">${cs.length > 1 ? `One student partner collects from all ${cs.length} and rides once.` : 'Add from another café and delivery stays the same.'}</p>
    ${over > 0 ? `<div class="warn"><h3>${rs(over)} over this week’s food money</h3><p>You have ${rs(left())} left until Friday.${sw ? ` ${sw.b.name} instead of ${sw.a.name.toLowerCase()} saves ${rs(sw.save)}${sw.fits ? ' and fits.' : '.'}` : ''}</p>${sw ? `<button class="btn dark" data-a="swap" data-v="${sw.a.id}|${sw.b.id}">Swap and save ${rs(sw.save)}</button>` : ''}</div>` : ''}
    ${cs.map(c => `<h2 class="grp">${c.name}</h2>` + Object.keys(S.cart).filter(k => ITEMS[k].cafe === c.id).map(k => `<div class="line"><span class="grow">${mark(ITEMS[k].diet)}${ITEMS[k].name}<br><span class="mute">${rs(ITEMS[k].price * S.cart[k])}</span></span>${addBtn(k)}</div>`).join('')).join('')}
    ${cp ? `<button class="tick ${S.coupon ? 'on' : ''}" data-a="coupon" data-v="${cp.id}">${ic(S.coupon ? 'check' : 'ticket')}<span class="grow">${S.coupon ? `${cp.code} applied, ${rs(b.off)} off` : `Use ${cp.code} for ${rs(cp.amt)} off`}</span></button>` : ''}
    <h2 class="grp" style="margin-bottom:8px">Friday delivery time</h2>
    <div class="seg">${['6 to 7 pm', '7 to 8 pm', '8 to 9 pm'].map(w => `<button class="${S.window === w ? 'on' : ''}" aria-pressed="${S.window === w}" data-a="window" data-v="${w}">${w}</button>`).join('')}</div>
    <div class="bill"><div><span>Items</span><span>${rs(b.items)}</span></div>
      <div><span>Delivery, ${plural(cs.length, 'stop')}</span><span>${b.usual > b.fee ? `<s>${rs(b.usual)}</s> ` : ''}${rs(b.fee)}</span></div>
      ${b.off ? `<div class="good"><span>Coupon</span><span>−${rs(b.off)}</span></div>` : ''}
      <div class="tot"><span>To pay</span><span>${rs(b.total)}</span></div></div>
    <div class="pair"><button class="btn" data-a="pay" data-v="cart">${over > 0 ? 'Pay anyway, ' : 'Pay '}${rs(b.total)}</button>
      <button class="btn alt" data-a="splitcart">Split with friends</button></div></div>`;
};

// One ride covers every order still to be delivered, so each café is visited once.
const RUN = () => {
  const due = S.orders.filter(o => !o.done), cs = S.orders.length ? [...new Set((due.length ? due : S.orders).flatMap(o => o.stops))] : ['Amma Mess', 'Chai Adda', 'Bake House'];
  return [...cs.map(c => ({ t: `Collect from ${c}`, done: `Collected from ${c}`, b: 'Mark collected' })), { t: 'Ride to campus', done: 'At the campus gate', b: 'I’m at the gate' }, { t: `Hand over at ${COLLEGE.hostel}`, done: `Handed over at ${COLLEGE.hostel}`, b: 'Check code and hand over' }];
};
const track = (steps, n) => `<ol class="track">${steps.map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"><span class="pt">${i < n ? ic('check') : ''}</span><span><b>${i < n ? s.done : s.t}</b></span></li>`).join('')}</ol>`;
const active = () => S.orders.find(o => o.id === S.orderId) || S.orders[0];

V.order = () => {
  const o = active(), fri = !isOpen(), steps = RUN();
  return bar(fri ? (o.done ? 'Delivered' : 'On the way') : 'Booked for Friday') + `<div class="pad" style="padding-top:0">
    <div class="route">${o.stops.map((s, i) => `<div>${img(o.imgs[i])}${s}</div><hr>`).join('')}<div>${img('motor_scooter', 'class="flip"')}Karthik</div><hr><div>${img('school')}Hostel</div></div>
    <h2 class="sec">${o.title}</h2>
    <p class="mute">${o.lines}</p>
    <div class="code"><span>${o.group ? 'Everyone paid' : 'Paid'} ${rs(o.total)}<br><span class="mute sm">Friday, ${o.window}</span></span><span class="center"><span class="num">${o.code}</span><br><span class="mute sm">Hand-over code</span></span></div>
    ${fri ? track(steps, o.done ? steps.length : S.run) : `<div class="row"><span class="av">K</span><span><b class="strong">Karthik, 3rd year</b><br><span class="mute sm">Day scholar, lives 1 km from campus. Rides your Friday slot.</span></span></div>
      <button class="btn gap" data-a="time" data-v="fri">Skip to Friday evening</button><p class="mute sm center" style="margin-top:6px">Demo shortcut</p>`}
    ${o.done ? `<button class="btn gap" data-a="go" data-v="zone">See what this order unlocked</button>` : ''}</div>`;
};

V.group = () => {
  const g = S.group;
  if (g.step === 'pick') return `<div class="pad"><h1 style="font-size:32px;font-weight:800">Order together. Nobody owes anybody.</h1>
    <p class="mute" style="margin:8px 0 16px">Each person pays Swiggy directly. The order goes through only when everyone has paid.</p>
    ${count() ? `<button class="pick" data-a="splitcart"><span class="thumb">${img('takeout_box')}</span><span class="grow"><h3>Split my cart</h3><span class="mute">${plural(count(), 'item')}</span></span><b>${rs(bill().items)}</b></button>` : ''}
    ${CAKES.map(c => `<button class="pick" data-a="gitem" data-v="${c.id}"><span class="thumb">${img(c.img)}</span><span class="grow"><h3>${c.name}</h3><span class="mute">${cafe(c.cafe || 'bake').name}</span></span><b>${rs(c.price)}</b></button>`).join('')}</div>`;
  const sh = shares(), t = g.item.price + FEE, n = sh.filter(s => g.paid[s.name]).length, all = n === sh.length;
  if (g.step === 'members') return bar('Split the bill') + `<div class="pad" style="padding-top:0"><div class="row"><span class="thumb">${img(g.item.img)}</span><span class="grow"><h2 style="font-size:20px">${g.item.name}</h2><span class="mute">${rs(t)} with ${rs(FEE)} delivery</span></span></div>
    <div class="center" style="margin:16px 0;background:var(--peach);border-radius:24px;padding:16px"><div class="big" style="color:var(--o2)">${rs(sh.at(-1).amt)}</div><p>each, for ${plural(sh.length, 'person').replace('persons', 'people')}</p>${sh[0].amt !== sh.at(-1).amt ? `<p class="mute sm">Leftover rupees go to the first ${plural(t % sh.length, 'person').replace('persons', 'people')}.</p>` : ''}</div>
    ${shareOver()}${sh.map(s => `<div class="mem"><span class="av">${s.name[0]}</span><b class="grow">${s.name}</b><span>${rs(s.amt)}</span>${s.name === 'You' ? '' : `<button class="ico" data-a="gremove" data-v="${s.name}" aria-label="Remove ${s.name}">${ic('x')}</button>`}</div>`).join('')}
    <h2 class="grp" style="margin-bottom:8px">Add friends</h2><div class="chips">${FRIENDS.filter(f => !g.members.includes(f)).map(f => `<button class="chip" data-a="gadd" data-v="${f}">+ ${f}</button>`).join('')}</div>
    <button class="btn gap" data-a="gsend" ${g.members.length ? '' : 'disabled'}>Send ${plural(sh.length, 'payment link')}</button></div>`;
  return bar(all ? 'Order placed' : 'Waiting for everyone') + `<div class="pad" style="padding-top:0">
    <div class="ring ${all ? 'done' : ''}" style="--p:${n / sh.length * 100}"><div>${img(g.item.img)}<span class="num">${n} of ${sh.length} paid</span></div></div>
    <p class="center" style="margin-bottom:8px">${all ? `<b>Everyone paid, so ${esc(g.item.name)} is booked for Friday.</b>` : `The café gets this order when all ${sh.length} have paid. If someone hasn’t by midnight, everyone is refunded.`}</p>
    ${shareOver()}${sh.map(s => { const p = g.paid[s.name]; return `<div class="mem ${p ? 'paid' : ''}"><span class="av">${s.name[0]}</span><span class="grow"><b>${s.name}</b><br><span class="mute sm">${rs(s.amt)} to Swiggy</span></span>${p ? `<span class="good row" style="gap:4px">${ic('check')}Paid</span>` : s.name === 'You' ? `<button class="sbtn f" data-a="pay" data-v="share">Pay ${rs(s.amt)}</button>` : g.slow === s.name ? `<button class="sbtn" data-a="nudge" data-v="${s.name}">Remind</button>` : '<span class="mute">Waiting</span>'}</div>`; }).join('')}
    ${all ? `<div class="pair"><button class="btn" data-a="gtrack">See the order</button><button class="btn alt" data-a="gnew">Start another group order</button></div>` : `<div class="pair"><button class="btn alt" data-a="gshare">Share group link</button><button class="btn" disabled>${ic('lock')} Order locked, ${sh.length - n} left to pay</button></div>`}</div>`;
};

V.plan = () => `<div class="pad"><div class="wallet"><div class="row"><div class="grow"><p>Food money left this week</p><div class="big">${rs(left())}</div></div>
    <button class="step" data-a="budget" data-v="-50" aria-label="Lower weekly budget by ₹50">−</button><button class="step" data-a="budget" data-v="50" aria-label="Raise weekly budget by ₹50">+</button></div>
    <div class="meter" style="margin:8px 0 6px"><i style="width:${pct(Math.max(0, left()), S.budget)}%"></i></div><p class="sm">${rs(S.spent)} spent of ${rs(S.budget)}. We warn you before you go over.</p></div>
  <h1 style="font-size:26px;margin-bottom:10px">What do you feel like, and for how much?</h1>
  <form class="ask" data-f="plan"><input id="q" aria-label="Budget and craving" autocomplete="off" placeholder="₹120, spicy, veg" value="${esc(S.query)}"><button class="btn">Find</button></form>
  <div class="chips">${['₹120, spicy, veg', '₹160, chicken', '₹70, light snack'].map(q => `<button class="chip" data-a="ask" data-v="${q}">${q}</button>`).join('')}</div>
  ${!S.meals ? '' : S.meals.list.length ? `<p class="gap">${S.meals.say}</p>` + S.meals.list.map((m, i) => `<article class="meal ${i ? '' : 'best'}"><div class="imgs">${m.items.map(x => img(x.img)).join('')}</div>
      <div class="row"><h3 class="grow">${m.items.map(x => x.name).join(' + ')}</h3><b class="num" style="font-size:22px">${rs(m.total)}</b></div><p class="mute sm">${m.why}</p>
      <button class="btn ${i ? 'alt' : ''}" data-a="meal" data-v="${i}">Add this meal</button></article>`).join('') : `<div class="warn"><h3>No meal fits that</h3><p>${S.meals.say}</p></div>`}</div>`;

V.deals = () => {
  const open = dealsOpen(), fri = !isOpen();
  return `<section class="dealhero"><div class="grow"><h1>Good food, closing soon</h1>${open ? `<div class="num" data-t="deals">${dealsClose()}</div>` : ''}<p>${open ? 'left before cafés shut at 10 pm' : 'Leftovers go cheap from 9 pm every night'}</p></div>${img('alarm_clock')}</section>
  <div class="pad" style="padding-top:8px"><p class="sm mute">${fri ? 'Tonight the last run brings these to your hostel.' : 'Collect from the café tonight. On Fridays the last run brings these to your hostel.'}</p>
  ${S.deals.map(d => `<div class="deal"><span class="thumb">${img(d.img)}</span><span class="grow"><span class="tag">${d.type === 'b1g1' ? 'Buy 1, get 1 free' : pct(d.was - d.now, d.was) + '% off'}</span><h3>${d.name}</h3><s>${rs(d.was)}</s> <b class="strong">${rs(d.now)}</b><br><span class="mute sm">${cafe(d.cafe).name}, ${d.left} left</span></span>
    ${S.claimed[d.id] ? `<span class="good center">Code<br><b class="num" style="font-size:20px">${S.claimed[d.id]}</b></span>` : `<button class="add" data-a="deal" data-v="${d.id}" ${open ? '' : 'disabled'}>${open ? 'Claim' : 'At 9 pm'}</button>`}</div>`).join('')}</div>`;
};

V.earn = () => {
  if (S.shiftsOk && !isOpen()) {
    const steps = RUN(), done = S.run >= steps.length;
    return `<section class="earnhero"><div class="grow"><h1>${done ? `You earned ${rs(S.shifts.length * 150)}` : 'Your Friday run'}</h1><p>${done ? 'Paid to your UPI tonight.' : `10 drops on one ride, ${rs(FEE)} each.`}</p></div>${img(done ? 'money_with_wings' : 'motor_scooter', done ? 'style="transform:none"' : '')}</section>
      <div class="pad">${track(steps, S.run)}${done ? '' : `<button class="btn" data-a="runstep">${steps[S.run].b}</button>`}</div>`;
  }
  if (S.shiftsOk) return `<section class="earnhero"><div class="grow"><h1>You’re on for Friday</h1><p>Slots allotted to you.</p></div>${img('motor_scooter')}</section>
    <div class="pad">${S.shifts.map(id => SHIFTS.find(s => s.id === id)).map(s => `<div class="shift on"><span class="box">${ic('check')}</span><b class="grow">${s.label}</b><span>up to ${rs(150)}</span></div>`).join('')}
    <p class="gap">We’ll send your pick-up list at 4 pm on Friday, grouped so you ride once.</p>
    <div class="pair"><button class="btn" data-a="time" data-v="fri">Skip to Friday evening</button><button class="btn alt" data-a="earnedit">Change my slots</button></div><p class="mute sm center" style="margin-top:6px">Skip is a demo shortcut</p></div>`;
  return `<section class="earnhero"><div class="grow"><h1>Live near campus? Get paid to deliver.</h1><p>Only on Fridays, only when you’re free.</p></div>${img('motor_scooter')}</section>
    <div class="pad"><h2 class="sec">When are you free this Friday?</h2>
    ${SHIFTS.map(s => { const on = S.shifts.includes(s.id), n = s.need - s.have; return `<button class="shift ${on ? 'on' : ''}" aria-pressed="${on}" data-a="shift" data-v="${s.id}" ${n && isOpen() ? '' : 'disabled'}><span class="box">${on ? ic('check') : ''}</span><span class="grow"><b>${s.label}</b><br><span class="mute sm">${n ? `${plural(n, 'partner')} needed` : 'Full'}${s.note ? `. ${s.note}` : ''}</span></span><span>${rs(150)}</span></button>`; }).join('')}
    <p class="mute sm" style="margin:4px 0 14px">10 drops an hour at ${rs(FEE)} each. The whole delivery fee is yours.</p>
    <button class="btn" data-a="shiftok" ${S.shifts.length ? '' : 'disabled'}>${S.shifts.length ? `Take ${plural(S.shifts.length, 'slot')}, earn up to ${rs(S.shifts.length * 150)}` : isOpen() ? 'Pick a slot' : 'Slots for next Friday open tomorrow'}</button></div>`;
};

V.coupons = () => bar('Coupons') + `<div class="pad" style="padding-top:0"><p class="mute" style="margin-bottom:14px">Buy at a partner café or its fest stall and get a coupon. Share it. When your friend orders, you get another.</p>
  ${S.coupons.map(c => `<div class="coupon" ${c.status === 'mine' ? '' : 'style="background:var(--ink)"'}><div class="amt">${rs(c.amt)}<small>off</small></div><div class="c"><b>${c.code}</b><p>${c.status === 'sent' ? `Sent to ${c.to}, waiting for their order` : c.status === 'used' ? `${c.to} ordered with it` : c.from}</p>${c.status === 'mine' ? `<button class="sbtn" data-a="cshare" data-v="${c.id}">Share with a friend</button>` : ''}</div></div>`).join('')}
  ${S.scanned ? '' : `<div class="zone" style="margin-top:18px">${img('convenience_store', 'width="64"')}<span class="grow"><h3>At a fest stall?</h3><span class="mute sm">Scan the bill QR for a coupon.</span></span><button class="sbtn f" data-a="scan">Scan</button></div>`}</div>`;

V.zone = () => {
  const n = zoneOrders(), ok = n >= ZONE_GOAL, w = [...WEEKS]; w[5] += S.placed;
  return bar(ok ? 'New zone unlocked' : 'Growing this zone') + `<div class="pad" style="padding-top:0">
    <p style="margin-bottom:12px">${ok ? `${COLLEGE.name} reached ${ZONE_GOAL} orders. Next step is alternate-day delivery.` : `${ZONE_GOAL - n} more orders and delivery moves from Fridays to alternate days.`}</p>
    <ol class="ladder"><li class="${ok ? '' : 'on'}"><b>Fridays</b>${ok ? 'Done' : 'You are here'}</li><li class="${ok ? 'on' : ''}"><b>Alternate days</b>${ok ? 'Starts next week' : `At ${ZONE_GOAL} orders`}</li><li><b>Instant</b>Like any city zone</li></ol>
    <h2 class="sec">Orders each Friday</h2>
    <div class="bars">${w.map((v, i) => `<div>${v}<i style="height:${v / Math.max(...w) * 68}%"></i><small>${i === 5 ? 'This' : 'Wk ' + (i + 1)}</small></div>`).join('')}</div>
    <h2 class="sec">What Swiggy learns before investing</h2>
    <dl class="facts"><div><dt>Orders in six weeks</dt><dd>${n}</dd></div><div><dt>Students who ordered again</dt><dd>61%</dd></div><div><dt>Student partners signed up</dt><dd>${14 + (S.shiftsOk ? 1 : 0)}</dd></div><div><dt>Café slots filled</dt><dd>82%</dd></div></dl>
    <p class="mute sm">Sample figures for this prototype.</p></div>`;
};

V.live = () => {
  const L = LIVE, title = L.test ? 'Swiggy check' : 'Real Swiggy check', sample = L.test ? '<p style="background:#fff4d6;border-radius:12px;padding:8px 14px;margin-bottom:12px"><b>Tom is a demo student.</b> These are not real Swiggy results.</p>' : '', err = sample + (L.error ? `<div class="warn"><h3>That didn’t work</h3><p>${esc(L.error)}</p></div>` : ''), wait = L.busy ? '<div class="spin"></div><p class="center mute">Asking Swiggy</p>' : '';
  if (!L.signedIn) return bar(title) + `<div class="pad" style="padding-top:0">${err}<p>${L.test ? 'Tom studies at a village college. Sign in as Tom to see what gets delivered there.' : 'Sign in with your own Swiggy number to see what Swiggy really delivers at your college.'}</p>
    <p class="mute gap">This only looks things up. It can’t change your cart, order or pay.</p><a class="btn gap" style="text-decoration:none" href="/login">${L.test ? 'Sign in as Tom' : 'Sign in to Swiggy'}</a></div>`;
  const label = (a, i) => esc(String(a.category || a.annotation || a.label || a.tag || `Address ${i + 1}`)), text = a => esc(String(a.addressLine || a.address || ''));
  const R = L.result, open = R?.list?.filter(x => !x.availabilityStatus || x.availabilityStatus === 'OPEN');
  return bar(title, '<button class="sbtn" data-a="lout">Sign out</button>') + `<div class="pad" style="padding-top:0">${err}
    ${L.addresses ? L.addresses.length ? `<h2 class="grp" style="margin:0 0 8px">${L.test ? 'Tom’s' : 'Your'} saved addresses</h2><div class="chips">${L.addresses.map((a, i) => `<button class="chip" ${L.address === a.id ? 'style="background:var(--o2);color:#fff"' : ''} aria-pressed="${L.address === a.id}" data-a="laddr" data-v="${i}">${label(a, i)}${L.showText ? `<br><span class="sm">${text(a)}</span>` : ''}</button>`).join('')}</div>
      <button class="reset" data-a="ltext">${L.showText ? 'Hide' : 'Show'} full addresses</button>` : '<p>No saved addresses. Add your college as an address in the Swiggy app, then come back.</p>' : L.busy ? '' : '<button class="btn" data-a="lload">Load my addresses</button>'}
    ${L.address ? `<div class="seg gap" style="margin-bottom:10px">${Object.entries(L.KINDS).map(([k, v]) => `<button class="${L.kind === k ? 'on' : ''}" aria-pressed="${L.kind === k}" data-a="lkind" data-v="${k}">${v[2]}</button>`).join('')}</div>
      <form class="ask" data-f="live"><input id="lq" aria-label="Search Swiggy" autocomplete="off" value="${esc(L.q)}"><button class="btn">Search</button></form>` : ''}
    ${wait}${R && !L.busy ? open ? `<div class="center" style="background:var(--peach);border-radius:24px;padding:16px;margin:12px 0"><div class="big" style="color:var(--o2)">${open.length}</div><p>${open.length ? `open result${open.length === 1 ? '' : 's'} for “${esc(R.q)}” at this address${L.test ? '' : ', from Swiggy just now'}` : R.list.length ? `open results for “${esc(R.q)}”. Swiggy lists ${R.list.length} here, but all are closed right now.` : `results for “${esc(R.q)}” at this address`}</p></div>
        ${open.length ? open.slice(0, 8).map(x => `<div class="mem"><b class="grow">${esc(LIVE.name(x))}</b></div>`).join('') : R.list.length ? '' : '<button class="btn" data-a="tab" data-v="home">See how Swiggy Campus fills this gap</button>'}`
      : `<h2 class="grp">Swiggy’s answer</h2><p class="sm" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(R.text.slice(0, 1500) || 'Swiggy sent an empty answer.')}</p>` : ''}</div>`;
};
async function liveAsk(server, tool, args, done) {
  if (LIVE.busy) return;
  LIVE.busy = true; LIVE.error = ''; render();
  try { const d = await LIVE.ask(server, tool, args), note = done(d); MCP.call(server, tool, { ...args, ...(args.addressId ? { addressId: 'hidden' } : {}) }, note, true); }
  catch (e) { LIVE.error = e instanceof TypeError ? 'The local server is not running. Start it again with: node live/server.js' : e.message; }
  LIVE.busy = false; render();
}
const liveAddresses = () => liveAsk('food', 'get_addresses', {}, d => { LIVE.addresses = (d.data?.addresses || []).filter(a => a && a.id); if (!d.data?.addresses) throw new Error('Swiggy’s address list came back in a form this app does not know.'); return plural(LIVE.addresses.length, 'address').replace('addresss', 'addresses'); });
const liveSearch = () => { const [srv, tool] = LIVE.KINDS[LIVE.kind], q = LIVE.q.trim(); if (!q) return; LIVE.result = null; return liveAsk(srv, tool, { addressId: LIVE.address, query: q }, d => { const list = LIVE.list(d.data); LIVE.result = { q, list, text: d.text || '' }; return list ? `${plural(list.length, 'result')}, ${list.filter(x => !x.availabilityStatus || x.availabilityStatus === 'OPEN').length} open` : 'Answer received'; }); };

/* ---------- sheets ---------- */
const SH = {
  pay: s => s.busy ? `<div class="center"><h2>Confirming ${rs(s.amt)}</h2><div class="spin"></div><p class="mute">Waiting for ${s.app}</p></div>` : `<h2>Pay ${rs(s.amt)}</h2><p class="mute">Straight to Swiggy by UPI</p>${['GPay', 'PhonePe', 'Paytm'].map(u => `<button class="upi" data-a="upi" data-v="${u}"><i>${u[0]}</i>${u}</button>`).join('')}<p class="mute sm gap">Prototype. No money moves.</p>`,
  share: s => `<h2>${s.title}</h2><p class="mute" style="margin-bottom:12px">${s.text}</p><div class="chips">${FRIENDS.slice(0, 6).map(f => `<button class="chip" data-a="csend" data-v="${s.id}|${f}">${f}</button>`).join('')}</div>`,
  link: s => `<h2>Group link</h2><p class="mute">Anyone in the group can open it and pay their own ${rs(s.amt)}.</p><div class="code"><b style="overflow-wrap:anywhere">campus.example/g/${s.code}</b></div><button class="btn" data-a="copy" data-v="campus.example/g/${s.code}">Copy link</button>`,
  demo: () => `<h2>Demo controls</h2>${clockHtml()}<h2 class="grp">Jump to</h2>${STEPS.map((s, i) => `<button class="upi" data-a="jump" data-v="${i}">${s.t}</button>`).join('')}<h2 class="grp" style="margin-bottom:8px">Swiggy MCP calls</h2><ol class="minilog">${logHtml(6)}</ol>${LIVE.on ? '<button class="btn alt gap" data-a="go" data-v="live">' + (LIVE.test ? 'Check with Swiggy (demo)' : 'Check with real Swiggy') + '</button>' : ''}<button class="reset" data-a="reset">Restart demo</button>`,
};

/* ---------- guide and log ---------- */
const STEPS = [
  { t: 'A remote college', d: 'No Swiggy zone nearby, so the app opens in Friday mode.', on: ['welcome'] },
  { t: 'Friday slots and timer', d: 'Each café has limited slots. They drop while the clock runs.', on: ['home', 'cafe'] },
  { t: 'Meals that fit your money', d: 'Type a budget and a craving.', on: ['plan'] },
  { t: 'Many cafés, one delivery fee', d: 'Three cafés in one cart, ₹15 once. Warns when over budget.', on: ['cart'] },
  { t: 'Group order, everyone pays', d: 'The order stays locked until the last person has paid.', on: ['group'] },
  { t: 'Closing-time deals', d: 'Leftovers at a discount or buy 1, get 1 free.', on: ['deals'] },
  { t: 'Coupons that travel', d: 'From café and fest stalls to friends, and back to you.', on: ['coupons'] },
  { t: 'Students deliver', d: 'Day scholars pick free slots and ride on Friday.', on: ['earn', 'order'] },
  { t: 'A new zone for Swiggy', d: 'Demand is proven first: Fridays, then alternate days, then instant.', on: ['zone'] },
];
const clockHtml = () => `<div class="clock"><h2>Set the time</h2><div class="seg">${[['thu', 'Thu 9:12 pm'], ['fri', 'Fri 7:02 pm'], ['late', 'Fri 9:12 pm']].map(([k, l]) => { const on = Math.abs(S.clock - TIMES[k]) < 5400; return `<button class="${on ? 'on' : ''}" aria-pressed="${on}" data-a="time" data-v="${k}">${l}</button>`; }).join('')}</div></div>`;
const logHtml = n => MCP.calls.slice(0, n).map(c => `<li class="${c.server}"><b><i></i>${c.tool}</b>${c.live ? ` <span class="tag">${LIVE.test ? 'Demo' : 'Live'}</span>` : ''}<code>${esc(Object.entries(c.args).map(([k, v]) => `${k}: ${v}`).join(', '))}</code>${esc(c.result)}</li>`).join('') || '<li>Tap through the app to see calls here.</li>';
MCP.onCall = () => { $('log').innerHTML = logHtml(40); };

/* ---------- render ---------- */
let lastScreen = '';
function render() {
  const view = $('view'), y = view.scrollTop, shelf = view.querySelector('.shelf')?.scrollLeft || 0, sheetWas = $('sheet').dataset.k || '';
  const f = document.activeElement, key = f?.dataset?.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v || ''}"]` : ['q', 'lq'].includes(f?.id) ? '#' + f.id : null;
  view.innerHTML = V[S.screen]();
  const id = S.screen + (S.cafe || '') + S.group.step;
  if (id !== lastScreen) { view.scrollTop = 0; lastScreen = id; } else { view.scrollTop = y; const s = view.querySelector('.shelf'); if (s) s.scrollLeft = shelf; }
  $('status').className = 'status' + (['welcome', 'home'].includes(S.screen) ? '' : ' light');
  $('status').innerHTML = `<button data-a="demo" aria-label="Demo controls"><span data-t="clock">${clockText()}</span></button><span>${S.screen === 'earn' ? 'Partner' : 'Concept'}</span>`;
  $('tabs').hidden = S.screen === 'welcome'; $('tabs').style.display = S.screen === 'welcome' ? 'none' : '';
  $('tabs').innerHTML = [['home', 'Friday'], ['group', 'Group'], ['plan', 'Plan'], ['deals', 'Deals'], ['earn', 'Earn']].map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''} data-a="tab" data-v="${k}">${ic(k)}${l}</button>`).join('');
  $('cartbar').innerHTML = count() && ['home', 'cafe', 'plan'].includes(S.screen) ? `<button class="btn split" data-a="go" data-v="cart"><span>${plural(count(), 'item')} from ${plural(cartCafes().length, 'place')}</span><span>View cart</span></button>` : '';
  const k = S.sheet ? S.sheet.k + (S.sheet.busy ? 'b' : '') : '';
  $('sheet').className = 'sheetwrap' + (sheetWas && k ? ' quiet' : ''); $('sheet').dataset.k = k;
  $('sheet').innerHTML = S.sheet ? `<button class="scrim" data-a="close" aria-label="Close"></button><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${SH[S.sheet.k](S.sheet)}</div>` : '';
  const at = S.screen === 'order' && isOpen() ? (active().group ? 'group' : 'cart') : S.screen, on = STEPS.findIndex(s => s.on.includes(at)), sy = document.querySelector('.steps')?.scrollTop || 0;
  $('guide').innerHTML = `<h1>Swiggy Campus</h1><p>Friday food for colleges Swiggy can’t reach yet.</p><ol class="steps">${STEPS.map((s, i) => `<li><button class="${i === on ? 'on' : ''}" data-a="jump" data-v="${i}"><i>${i + 1}</i><span><b>${s.t}</b><small>${s.d}</small></span></button></li>`).join('')}</ol>${clockHtml()}<button class="reset" data-a="reset">Restart demo</button>${LIVE.on ? '<button class="btn alt" style="margin-top:8px;background:#fff" data-a="go" data-v="live">' + (LIVE.test ? 'Check with Swiggy (demo)' : 'Check with real Swiggy') + '</button>' : ''}<p class="fine">Concept prototype with made-up data. Not an official Swiggy app.</p>`;
  document.querySelector('.steps').scrollTop = sy;
  if (S.sheet && !sheetWas) document.querySelector('.sheet').focus({ preventScroll: true });
  else if (key) document.querySelector(key)?.focus({ preventScroll: true });
  if (key?.[0] === '#') { const q = document.querySelector(key); if (q) q.setSelectionRange(q.value.length, q.value.length); }
}
let toastT;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 3000); }
function go(screen) {
  if (screen !== S.screen) S.from = S.screen;
  S.screen = screen; S.sheet = null;
  S.tab = ['group', 'plan', 'deals', 'earn'].includes(screen) ? screen : 'home';
  if (screen === 'coupons') MCP.call('food', 'fetch_food_coupons', { addressId: 'nila-hostel' }, plural(S.coupons.filter(c => c.status === 'mine').length, 'coupon') + ' available');
  if (screen === 'deals') MCP.call('campus', 'list_closing_deals', { before: '10 pm' }, `${S.deals.length} dishes left over at cafés`);
  if (screen === 'zone') MCP.call('campus', 'zone_signals', { college: COLLEGE.name }, `${zoneOrders()} orders so far`);
  if (screen === 'order' && !isOpen()) rideAlong();
  render();
}

/* ---------- ordering ---------- */
const closed = () => { if (isOpen()) return false; toast('This Friday is closed. Ordering opens again on Saturday.'); return true; };
function change(id, d) {
  const i = ITEMS[id], c = cafe(i.cafe);
  if (d > 0) {
    if (closed()) return false;
    if (c !== STORE && slotsLeft(c) < 1) { toast(`${c.name} has no slots left for this Friday.`); return false; }
  }
  S.cart[id] = (S.cart[id] || 0) + d; if (S.cart[id] <= 0) delete S.cart[id];
  if (!count()) S.coupon = null;
  if (c === STORE) MCP.call('im', 'update_cart', { item: i.name, qty: S.cart[id] || 0 }, 'Essentials cart updated');
  else MCP.call('food', 'update_food_cart', { restaurant: c.name, item: i.name, qty: S.cart[id] || 0 }, `Its own cart, one of ${plural(S.cafes.filter(x => inCart(x.id)).length, 'café cart')}`);
  return true;
}
function book(o) {
  S.orders.unshift({ id: Date.now() + Math.random(), code: String(4827 + S.orders.length * 1316).slice(0, 4), window: S.window, ...o });
  S.orderId = S.orders[0].id; S.run = 0;
  const was = zoneOrders(); S.placed += o.stops.length;
  MCP.call('campus', 'assign_partner', { window: S.window, stops: o.stops.length }, 'Karthik rides all stops in one trip');
  if (was < ZONE_GOAL && zoneOrders() >= ZONE_GOAL) later(() => toast(`That was order ${ZONE_GOAL}. Alternate-day delivery is unlocked.`), 1400);
}
function placeCart() {
  const cs = cartCafes(), b = bill();
  cs.forEach(c => { if (c === STORE) MCP.call('im', 'checkout', { paymentMethod: 'UPI' }, 'Essentials order placed'); else { MCP.call('food', 'place_food_order', { restaurant: c.name, paymentMethod: 'UPI' }, 'Order placed for Friday'); c.slots -= inCart(c.id); } });
  book({ title: cs.length > 1 ? `Your order from ${cs.length} places` : `Your order from ${cs[0].name}`, stops: cs.map(c => c.name), imgs: cs.map(c => c.img || 'package'), lines: Object.entries(S.cart).map(([k, q]) => `${q} ${ITEMS[k].name}`).join(', '), total: b.total });
  if (S.coupon && b.off) S.coupons = S.coupons.filter(c => c.id !== S.coupon);
  S.spent += b.total; S.cart = {}; S.coupon = null; go('order'); toast(`Paid ${rs(b.total)}. Booked for Friday.`);
}
function paid(kind, s) {
  if (kind === 'cart') return placeCart();
  if (kind === 'share') { S.spent += s.amt; settle('You'); return; }
  if (kind === 'deal') {
    const d = S.deals.find(x => x.id === s.id); d.left--; S.spent += s.amt; S.claimed[d.id] = String(200 + Math.floor(Math.random() * 700));
    MCP.call('food', 'place_food_order', { restaurant: cafe(d.cafe).name, item: d.name }, isOpen() ? 'Collect before 10 pm' : 'Added to the last run');
    render(); toast(isOpen() ? `Show code ${S.claimed[d.id]} at ${cafe(d.cafe).name} before 10 pm.` : 'Added to tonight’s last run to your hostel.');
  }
}

/* ---------- group ---------- */
function settle(name) {
  const g = S.group; if (g.step !== 'pay' || g.paid[name]) return;
  g.paid[name] = true; const sh = shares(), n = sh.filter(s => g.paid[s.name]).length;
  MCP.call('campus', 'collect_share', { from: name, amount: rs(sh.find(s => s.name === name).amt) }, `${n} of ${sh.length} paid, order ${n < sh.length ? 'still locked' : 'unlocked'}`);
  if (n === sh.length) {
    const from = g.item.stops;
    if (from) from.forEach(([c, , q]) => { const x = S.cafes.find(y => y.name === c); if (x) x.slots = Math.max(0, x.slots - q); });
    else { const c = cafe(g.item.cafe || 'bake'); c.slots = Math.max(0, c.slots - 1); }
    const stops = from ? from.map(x => x[0]) : [cafe(g.item.cafe || 'bake').name];
    stops.forEach(c => c === STORE.name ? MCP.call('im', 'checkout', { paymentMethod: 'UPI' }, 'Essentials order placed') : MCP.call('food', 'place_food_order', { restaurant: c, paymentMethod: 'UPI' }, 'Placed only after everyone paid'));
    book({ title: g.item.name, stops, imgs: from ? from.map(x => x[1]) : [g.item.img], lines: `Shared by ${sh.map(s => s.name).join(', ')}`, total: g.item.price + FEE, group: true });
    toast('Everyone paid. Order placed.');
  }
  render();
}
function sendLinks() {
  if (closed()) return;
  const g = S.group; g.step = 'pay'; g.paid = {}; g.slow = null; g.code = Math.random().toString(36).slice(2, 7);
  MCP.call('campus', 'create_split', { total: rs(g.item.price + FEE), people: g.members.length + 1 }, 'Order locked until all shares are in');
  const slow = g.members.at(-1), code = g.code;
  g.members.slice(0, -1).forEach((m, i) => later(() => S.group.code === code && settle(m), 1300 + i * 900));
  later(() => { if (S.group.code === code && !g.paid[slow]) { g.slow = slow; render(); } }, 1500 + (g.members.length - 1) * 900);
}

/* ---------- meal finder: ranks real menu combinations against budget, diet and craving ---------- */
function findMeals(q) {
  S.query = q; const t = q.toLowerCase(), num = +(t.match(/\d{2,4}/) || [])[0] || Math.max(0, left());
  const over = left() < 60 && num > left(), cap = over ? num : Math.min(num, left());   // 60 is the cheapest meal with delivery
  const meat = /non.?veg|chicken|biryani/.test(t), diet = !meat && /\bveg/.test(t) ? 'v' : /\begg/.test(t) ? 've' : 'ven';
  const want = [['spicy', /spic|hot|masala/], ['light', /light|small|snack/], ['sweet', /sweet|dessert|cake|ice/], ['filling', /fill|heavy|hungry|full/]].filter(w => w[1].test(t)).map(w => w[0]);
  const snack = /snack|light/.test(t), sweet = want.includes('sweet');
  const pool = Object.values(ITEMS).filter(i => i.kind && diet.includes(i.diet) && slotsLeft(cafe(i.cafe)) > 0);
  const lead = pool.filter(i => (sweet && !/meal|dinner/.test(t) ? i.kind === 'sweet' : snack ? i.kind !== 'drink' : i.kind === 'main') && (!meat || i.diet === 'n') && (diet !== 've' || i.diet === 'e'));
  const side = pool.filter(i => i.kind !== 'main'), out = [];
  for (const a of lead) for (const s of [[], ...side.map(x => [x]), ...side.flatMap((x, i) => side.slice(i + 1).filter(z => z.kind !== x.kind).map(z => [x, z]))]) {
    const items = [a, ...s]; if (new Set(items).size < items.length) continue;
    const total = items.reduce((n, i) => n + i.price, 0) + FEE; if (total > cap) continue;
    const hit = want.filter(w => items[0].tags.includes(w)), extra = items.slice(1).filter(i => want.some(w => i.tags.includes(w))).length;
    out.push({ items, total, hit, score: hit.length * 5 + extra * .8 + total / cap * 3 - (items.length > 2 ? .6 : 0) });
  }
  out.sort((a, b) => b.score - a.score);
  const list = []; for (const m of out) if (list.length < 3 && !list.some(l => l.items[0] === m.items[0] || l.items.map(i => i.id).sort().join() === m.items.map(i => i.id).sort().join())) list.push(m);
  list.forEach(m => { const cs = new Set(m.items.map(i => i.cafe)).size; m.why = `${m.hit.length ? m.hit.join(' and ').replace(/^./, c => c.toUpperCase()) + '. ' : ''}${cs > 1 ? `From ${cs} cafés, ` : 'From one café, '}delivery included. ${m.total > left() ? `${rs(m.total - left())} over this week’s money.` : `Leaves you ${rs(left() - m.total)}.`}`; });
  const min = lead.length ? Math.min(...lead.map(i => i.price)) + FEE : 0;
  S.meals = { list, say: list.length ? (over ? `Only ${rs(left())} of this week’s food money is left, so these would go over.` : cap < num ? `You asked for ${rs(num)}, but ${rs(cap)} is left this week, so these fit that.` : `Best matches under ${rs(cap)} with delivery:`) : min ? `The cheapest match is ${rs(min)} with delivery. Try a higher amount.` : 'Nothing with free slots matches. Try another craving.' };
  MCP.call('food', 'search_menu', { query: q || 'anything', address: COLLEGE.hostel }, `${pool.length} dishes ranked by budget and craving`);
}

/* ---------- Friday ride: customer tracking and partner list share S.run ---------- */
let ride = 0;
function advance() {
  const o = S.orders.find(x => !x.done), steps = RUN(); S.run++;
  MCP.call('food', 'track_food_order', { order: 'Friday run' }, steps[S.run - 1].done);
  if (S.run >= steps.length && o) { S.orders.forEach(x => { x.done = true; }); toast('Delivered. Enjoy your dinner.'); }
}
function rideAlong() {
  const my = ++ride;
  const tick = () => { if (my !== ride || S.screen !== 'order' || isOpen() || active()?.done) return; advance(); render(); later(tick, 1300); };
  later(tick, 1300);
}
function closeWeek() {
  if (S.group.step === 'pay' && !groupDone()) {
    if (S.group.paid.You) S.spent -= shares()[0].amt;
    S.group = { step: 'pick', item: null, members: ['Meera', 'Divya'], paid: {} };
    toast('Not everyone paid in time. The group order was cancelled and refunded.');
  }
  S.cart = {}; S.coupon = null;
}
function setTime(k) {
  const was = isOpen(); S.clock = TIMES[k]; S.sheet = null;
  if (isOpen()) return;
  if (was) closeWeek();
  if (S.screen === 'cart' || S.screen === 'welcome') S.screen = S.tab = 'home';
  if (S.screen === 'order') rideAlong();
}

/* ---------- jump points for the demo ---------- */
function jump(i) {
  S.sheet = null; const to = STEPS[i].on[0];
  if (!isOpen() && ['welcome', 'home', 'plan', 'cart', 'group'].includes(to)) setTime('thu');
  if (to === 'cart' && cartCafes().length < 3) { S.cart = {}; S.coupon = null; ['biryani', 'coffee', 'slice'].forEach(k => slotsLeft(cafe(ITEMS[k].cafe)) > 0 && change(k, 1)); }
  if (to === 'deals' && !dealsOpen()) setTime(isOpen() ? 'thu' : 'late');
  go(to);
}

/* ---------- actions ---------- */
const A = {
  enter() { MCP.call('food', 'get_addresses', {}, COLLEGE.name); MCP.call('food', 'search_restaurants', { address: COLLEGE.name, query: 'dinner' }, 'No instant delivery at this address'); MCP.call('campus', 'open_friday_zone', { cafes: S.cafes.length }, 'Friday mode on'); go('home'); },
  go: v => go(v), tab: v => { S.tab = v; go(v); },
  back() {
    const g = S.group;
    if (S.screen === 'group') {
      if (g.step === 'pay' && !groupDone()) return go('home');   // payments already started, so keep the order open
      if (g.step === 'pay') return A.gnew();
      g.step = 'pick'; return go('group');
    }
    go(S.screen === 'cart' && S.from === 'cafe' ? 'cafe' : S.screen === 'cart' && S.from === 'plan' ? 'plan' : 'home');
  },
  cafe(v) { S.cafe = v; MCP.call('food', 'get_restaurant_menu', { restaurant: cafe(v).name }, `${cafe(v).items.length} dishes`); go('cafe'); },
  inc: v => { change(v, 1); render(); }, dec: v => { change(v, -1); render(); },
  coupon(v) { S.coupon = S.coupon ? null : v; if (S.coupon && !bill().off) { S.coupon = null; toast(`Add items worth ${rs(S.coupons.find(c => c.id === v).min)} to use this coupon.`); } else if (S.coupon) MCP.call('food', 'apply_food_coupon', { code: S.coupons.find(c => c.id === v).code }, `${rs(bill().off)} off`); render(); },
  window: v => { S.window = v; render(); },
  swap(v) { const [a, b] = v.split('|'); change(a, -1); change(b, 1); toast(`Swapped. You saved ${rs(ITEMS[a].price - ITEMS[b].price)}.`); render(); },
  pay(v) {
    if (v !== 'deal' && closed()) return;
    S.sheet = { k: 'pay', kind: v, amt: v === 'cart' ? bill().total : shares()[0].amt };
    MCP.call('food', 'get_payment_options', { amount: rs(S.sheet.amt) }, 'UPI apps available'); render();
  },
  upi(v) { const s = S.sheet; s.busy = true; s.app = v; render(); later(() => { if (S.sheet !== s) return; S.sheet = null; MCP.call('food', 'check_payment_status', { app: v }, 'Payment successful'); paid(s.kind, s); render(); }, 800); },
  close() { if (S.sheet?.busy) return; S.sheet = null; render(); },
  track(v) { S.orderId = S.orders[v].id; go('order'); },
  gitem(v) { const g = S.group; g.item = CAKES.find(c => c.id === v); g.step = 'members'; render(); },
  splitcart() { if (closed()) return; S.group.item = { name: 'Your cart', price: bill().items, img: 'takeout_box', stops: cartCafes().map(c => [c.name, c.img || 'package', inCart(c.id)]) }; S.group.step = 'members'; go('group'); },
  gadd: v => { S.group.members.push(v); render(); }, gremove: v => { S.group.members = S.group.members.filter(m => m !== v); render(); },
  gsend() { sendLinks(); if (S.group.item.stops && S.group.step === 'pay') { S.cart = {}; S.coupon = null; } render(); },
  nudge(v) { toast(`Reminder sent to ${v}.`); S.group.slow = null; render(); const c = S.group.code; later(() => S.group.code === c && settle(v), 900); },
  gshare() { S.sheet = { k: 'link', code: S.group.code, amt: shares().at(-1).amt }; render(); },
  gtrack() { S.orderId = S.orders.find(o => o.group).id; go('order'); },
  gnew() { S.group = { step: 'pick', item: null, members: ['Meera', 'Divya'], paid: {} }; render(); },
  copy(v) { const p = navigator.clipboard?.writeText(v); (p || Promise.reject()).then(() => toast('Link copied.'), () => toast('Copy was blocked. Press and hold the link to copy it.')); S.sheet = null; render(); },
  budget(v) { S.budget = Math.max(S.spent, Math.min(1500, S.budget + +v)); if (S.meals) findMeals(S.query); render(); },
  ask(v) { findMeals(v); render(); },
  meal(v) { let ok = true; S.meals.list[v].items.forEach(i => { ok = ok && change(i.id, 1); }); if (ok) go('cart'); else render(); },
  deal(v) { const d = S.deals.find(x => x.id === v); S.sheet = { k: 'pay', kind: 'deal', id: v, amt: d.now }; render(); },
  shift(v) { S.shifts = S.shifts.includes(v) ? S.shifts.filter(x => x !== v) : [...S.shifts, v].sort(); render(); },
  shiftok() { S.shiftsOk = true; MCP.call('campus', 'allot_slots', { slots: S.shifts.length, day: 'Friday' }, 'Partner confirmed'); render(); $('view').scrollTop = 0; },
  earnedit() { S.shiftsOk = false; render(); },
  runstep() { ride++; advance(); render(); },
  cshare(v) { const c = S.coupons.find(x => x.id === v); S.sheet = { k: 'share', id: v, title: `Share ${c.code}`, text: `They get ${rs(c.amt)} off. You get a ₹20 coupon when they order.` }; render(); },
  csend(v) {
    const [id, f] = v.split('|'), c = S.coupons.find(x => x.id === id); c.status = 'sent'; c.to = f; S.sheet = null; if (S.coupon === id) S.coupon = null;
    MCP.call('campus', 'share_coupon', { code: c.code, to: f }, 'Waiting for their order'); toast(`Sent to ${f}.`); render();
    later(() => { c.status = 'used'; S.coupons.unshift({ id: 'r' + Date.now(), amt: 20, code: `THANKS${f.toUpperCase()}`, from: `${f} used your coupon`, min: 60, status: 'mine' }); MCP.call('campus', 'reward_referral', { friend: f }, '₹20 coupon added'); toast(`${f} ordered. You earned a ₹20 coupon.`); render(); }, 2000);
  },
  scan() { S.scanned = true; S.coupons.unshift({ id: 'fest', amt: 40, code: 'FEST40', from: 'Bake House stall, college fest', min: 120, status: 'mine' }); MCP.call('campus', 'issue_coupon', { source: 'fest stall bill' }, 'FEST40 added'); toast('Coupon added from the fest stall.'); render(); },
  demo() { S.sheet = { k: 'demo' }; render(); },
  time(v) { setTime(v); render(); $('view').scrollTop = 0; },
  lload: () => liveAddresses(), ltext() { LIVE.showText = !LIVE.showText; render(); },
  laddr(v) { LIVE.address = LIVE.addresses[v].id; LIVE.result = null; liveSearch(); },
  lkind(v) { LIVE.kind = v; LIVE.result = null; liveSearch(); },
  lout() { fetch('/api/logout', { method: 'POST', headers: { 'X-Campus': '1' } }).catch(() => {}); Object.assign(LIVE, { signedIn: false, addresses: null, address: null, result: null, error: '', showText: false }); render(); },
  jump: v => jump(+v),
  reset() { S = fresh(); MCP.calls = []; MCP.onCall(); $('toast').classList.remove('show'); render(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.f === 'live') liveSearch(); if (e.target.dataset.f === 'plan') { findMeals($('q').value.trim()); render(); } });
document.addEventListener('input', e => { if (e.target.id === 'q') S.query = e.target.value; if (e.target.id === 'lq') LIVE.q = e.target.value; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.sheet) A.close(); });

/* ---------- clock: real seconds, plus other students taking slots ---------- */
let secs = 0;
setInterval(() => {
  const was = isOpen(), deals = dealsOpen(); S.clock = (S.clock + 1) % (7 * 86400); secs++;
  if (was && !isOpen()) closeWeek();
  if (was !== isOpen() || deals !== dealsOpen()) render();
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = { order: orderCloses, deals: dealsClose, clock: clockText }[e.dataset.t](); });
  if (isOpen() && secs % 7 === 0 && S.screen !== 'welcome') {
    const c = S.cafes[[3, 2, 0, 1][secs / 7 % 4]];
    if (slotsLeft(c) > 3) {
      c.slots--;
      document.querySelectorAll(`[data-s="${c.id}"]`).forEach(e => { e.innerHTML = slotText(c); });
      document.querySelectorAll(`[data-m="${c.id}"]`).forEach(e => { e.style.width = pct(slotsLeft(c), c.cap) + '%'; });
      if ([8, 6, 4].includes(slotsLeft(c)) && ['home', 'cafe'].includes(S.screen) && !S.sheet) toast(`${c.name} has only ${slotsLeft(c)} slots left for Friday.`);
    }
  }
}, 1000);

S = fresh(); MCP.onCall(); render();
LIVE.start().then(on => {
  if (!on) return;
  $('lognote').textContent = LIVE.test ? 'Calls marked Demo go to a stand-in server, not Swiggy. The rest are simulated.' : 'Each tap and the call it makes. Calls marked Live are real. The rest are simulated.';
  if (location.hash === '#live') { history.replaceState(null, '', location.pathname); go('live'); if (LIVE.signedIn) liveAddresses(); } else render();
});

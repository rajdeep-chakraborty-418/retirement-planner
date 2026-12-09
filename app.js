/* Retirement Planner — all data stays in the browser (localStorage). */
'use strict';

const STORE_KEY = 'rp_state_v1';

/* ---------- Asset types ---------- */
const TYPES = {
  interest: { label: 'Interest income (FD, bonds, POMIS)', payout: true, taxClass: 'slab', liquid: true },
  cash:     { label: 'Cash / savings',                      payout: true, taxClass: 'slab', liquid: true },
  debtmf:   { label: 'Debt / liquid fund',                  growth: true, gainClass: 'slab', liquid: true },
  hybrid:   { label: 'Hybrid / balanced fund',              growth: true, gainClass: 'eq', liquid: true },
  equity:   { label: 'Equity (MF, stocks, RSU)',            growth: true, gainClass: 'eq', liquid: true },
  gold:     { label: 'Gold',                                growth: true, gainClass: 'other', liquid: true },
  ppf:      { label: 'Tax-free (PPF)',                      growth: true, gainClass: 'none', liquid: true },
  epf:      { label: 'EPF (interest taxable after you quit)', accrueTaxable: true, gainClass: 'none', liquid: true },
  nps:      { label: 'NPS (locked till 60)',                growth: true, gainClass: 'none', liquid: true, lockedTill: 60 },
  other:    { label: 'Other investment',                    growth: true, gainClass: 'other', liquid: true },
  property: { label: 'Property (not used for spending)',    growth: true, liquid: false },
  home:     { label: 'Home you live in (excluded)',         growth: true, liquid: false, excluded: true },
};
const WITHDRAW_ORDER = ['cash', 'debtmf', 'hybrid', 'equity', 'gold', 'other', 'ppf', 'epf', 'interest', 'nps'];

/* ---------- Defaults (generic sample values, not anyone's real data) ---------- */
let uid = 0;
const nid = (p) => `${p}_${Date.now().toString(36)}_${(uid++).toString(36)}`;

function defaultState() {
  const c = (id, name, amount, ret, type, on = true) => ({ id, name, amount, ret, type, on });
  const e = (id, name, amount, med = false, on = true, inf = null) => ({ id, name, amount, med, on, inf });
  const i = (id, name, amount, target, on = true) => ({ id, name, amount, target, on });
  return {
    version: 1,
    basics: {
      retMonth: defaultRetMonth(), years: 30, age: 35,
      infGeneral: 6, infMedical: 10, invStepUp: 0, taxLimit: 1200000, swr: 4,
      surplusTarget: 'c_eqmf', priceBasis: 'today',
    },
    corpus: [
      c('c_fd', 'Fixed deposits', 8000000, 6.6, 'interest'),
      c('c_sav', 'Savings account / cash', 500000, 3, 'cash'),
      c('c_eqmf', 'Equity mutual funds', 5000000, 10, 'equity'),
      c('c_hyb', 'Hybrid / balanced advantage fund', 1000000, 8.5, 'hybrid'),
      c('c_liq', 'Liquid / arbitrage fund', 500000, 6.5, 'debtmf'),
      c('c_gold', 'Gold (SGB / ETF / physical)', 500000, 8, 'gold'),
      c('c_ppf', 'PPF', 1000000, 7.1, 'ppf'),
      c('c_epf', 'EPF / PF', 2000000, 8.25, 'epf'),
      c('c_nps', 'NPS', 1000000, 9, 'nps'),
      c('c_rsu', 'RSU / company stock', 0, 10, 'equity', false),
      c('c_stk', 'Direct stocks', 0, 10, 'equity', false),
      c('c_rbi', 'RBI Floating Rate Savings Bonds', 0, 8.05, 'interest', false),
      c('c_pomis', 'Post Office Monthly Income Scheme', 0, 7.4, 'interest', false),
      c('c_scss', 'Senior Citizen Savings Scheme (60+)', 0, 8.2, 'interest', false),
      c('c_bond', 'Corporate bonds / NCDs', 0, 8, 'interest', false),
      c('c_land', 'Land / plot', 0, 7, 'property', false),
      c('c_rent', 'Rental property', 0, 6, 'property', false),
      c('c_home', 'House you live in', 0, 6, 'home', false),
      c('c_crypto', 'Crypto', 0, 8, 'other', false),
      c('c_other', 'Other', 0, 6, 'other', false),
    ],
    expM: [
      e('m_food', 'Groceries & food', 15000),
      e('m_maid', 'Maid / domestic help', 4000),
      e('m_elec', 'Electricity & water', 3000),
      e('m_net', 'Internet & mobile', 1500),
      e('m_med', 'Medicines', 3000, true),
      e('m_fuel', 'Fuel & transport', 4000),
      e('m_house', 'Household supplies', 2000),
      e('m_fun', 'Eating out & entertainment', 3000),
      e('m_ott', 'Subscriptions (OTT, apps)', 500),
      e('m_misc', 'Miscellaneous', 3000),
      e('m_rent', 'Rent', 0, false, false),
      e('m_soc', 'Society maintenance', 0, false, false),
      e('m_par', "Parents' support", 0, false, false),
      e('m_edu', "Children's education", 0, false, false),
      e('m_emi', 'Loan EMI', 0, false, false, 0),
      e('m_driver', 'Driver / other staff', 0, false, false),
      e('m_pet', 'Pet care', 0, false, false),
      e('m_gym', 'Gym / fitness', 0, false, false),
    ],
    expY: [
      e('y_health', 'Health insurance premium (family)', 50000, true),
      e('y_term', 'Term life insurance premium', 15000, false, true, 0),
      e('y_travel', 'Travel / vacation', 60000),
      e('y_fest', 'Festivals & gifts', 30000),
      e('y_cloth', 'Clothing', 25000),
      e('y_repair', 'Home repairs & maintenance', 25000),
      e('y_check', 'Medical check-ups', 10000, true),
      e('y_veh', 'Vehicle insurance & service', 20000),
      e('y_ptax', 'Property tax', 5000),
      e('y_appl', 'Appliance / gadget replacement', 0, false, false),
      e('y_car', 'Vehicle replacement fund', 0, false, false),
      e('y_events', 'Family events / weddings', 0, false, false),
      e('y_donate', 'Donations', 0, false, false),
      e('y_club', 'Club / memberships', 0, false, false),
    ],
    strategy: defaultStrategy(),
    invM: [
      i('im_eq', 'Equity mutual fund SIP', 20000, 'c_eqmf'),
      i('im_debt', 'Debt fund SIP', 0, 'c_liq', false),
      i('im_gold', 'Gold SIP', 0, 'c_gold', false),
      i('im_ppf', 'PPF (monthly)', 0, 'c_ppf', false),
      i('im_nps', 'NPS contribution', 0, 'c_nps', false),
      i('im_rd', 'Recurring deposit', 0, 'c_fd', false),
    ],
    invY: [
      i('iy_ppf', 'PPF yearly deposit', 150000, 'c_ppf'),
      i('iy_nps', 'NPS lump sum', 0, 'c_nps', false),
      i('iy_top', 'Mutual fund top-up', 0, 'c_eqmf', false),
      i('iy_gold', 'Gold ETF / SGB', 0, 'c_gold', false),
    ],
  };
}
function defaultStrategy() {
  return { risk: '', maxEquity: '', maxDrawdown: '', targetIncome: '', emergencyMonths: '', planToAge: 90,
    goals: [], prefer: [], avoid: [], sideIncome: '', sideIncomeToAge: '', dependents: '', bigExpenses: '', notes: '' };
}
const GOALS = ['Steady monthly income', 'Beat inflation', 'Protect my capital', 'Stay within the tax-free limit',
  'Leave money for my family', 'Keep money easy to access', 'Never need to work again', 'Support my parents'];
const INSTRUMENTS = ['Bank FDs', 'Small finance bank FDs', 'RBI Floating Rate Bonds', 'Post Office MIS', 'SCSS (60+)', 'PPF', 'NPS',
  'Debt / liquid funds', 'Arbitrage funds', 'Balanced advantage / hybrid funds', 'Index funds', 'Active equity funds',
  'Direct stocks', 'Gold / SGB / Gold ETF', 'REITs / InvITs', 'Corporate bonds / NCDs', 'Real estate', 'Annuity', 'Crypto'];
const RISK_LABEL = { very_low: 'Very low: protect capital above all', low: 'Low: small, short dips are OK', moderate: 'Moderate: accept ups and downs for growth', high: 'High: growth first' };

function defaultRetMonth() {
  const d = new Date();
  return `${d.getFullYear() + 1}-12`;
}

/* ---------- State ---------- */
let state = load();
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 1 && s.basics && Array.isArray(s.corpus)) { s.basics.priceBasis ||= 'today'; s.strategy = { ...defaultStrategy(), ...(s.strategy || {}) }; return s; }
    }
  } catch (_) { /* storage blocked or corrupt */ }
  return defaultState();
}
let saveTimer = null;
function saveNow() {
  clearTimeout(saveTimer); saveTimer = null;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { /* ignore */ }
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 250);
}
// never lose the last few keystrokes when the tab is closed or reloaded
addEventListener('pagehide', () => { if (saveTimer) saveNow(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveTimer) saveNow(); });

/* ---------- Formatting ---------- */
const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr = (n) => (n < 0 ? '-₹' : '₹') + nf.format(Math.abs(Math.round(n || 0)));
function short(n) {
  const a = Math.abs(n || 0), s = n < 0 ? '-' : '';
  if (a >= 1e7) return `${s}₹${(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${s}₹${(a / 1e5).toFixed(2)} L`;
  if (a >= 1e3) return `${s}₹${(a / 1e3).toFixed(1)}K`;
  return `${s}₹${Math.round(a)}`;
}
const num = (v, d = 0) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel) => document.querySelector(sel);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Basics ---------- */
const BASIC_FIELDS = ['retMonth', 'years', 'age', 'infGeneral', 'infMedical', 'invStepUp', 'taxLimit', 'swr', 'priceBasis'];
const TEXT_FIELDS = ['retMonth', 'priceBasis'];
function bindBasics() {
  for (const f of BASIC_FIELDS) {
    const el = document.getElementById(f);
    el.value = state.basics[f];
    el.addEventListener('input', () => {
      state.basics[f] = TEXT_FIELDS.includes(f) ? el.value : num(el.value, state.basics[f]);
      save(); basicsHint();
      if (f === 'infGeneral' || f === 'infMedical') { renderExp('expM'); renderExp('expY'); }
    });
  }
  $('#surplusTarget').addEventListener('change', (ev) => { state.basics.surplusTarget = ev.target.value; save(); });
  basicsHint();
}
function timing(st = state) {
  const b = st.basics;
  const now = new Date();
  const [ry, rm] = (b.retMonth || defaultRetMonth()).split('-').map(Number);
  const monthsTo = (ry * 12 + (rm - 1)) - (now.getFullYear() * 12 + now.getMonth());
  const yearsToRet = Math.max(0, monthsTo / 12);
  const years = Math.min(60, Math.max(1, Math.round(num(b.years, 30))));
  return { ry, rm, yearsToRet, years, ageAtRet: num(b.age, 35) + yearsToRet };
}
function basicsHint() {
  const t = timing();
  const mon = new Date(t.ry, t.rm - 1, 1).toLocaleString('en-IN', { month: 'short', year: 'numeric' });
  $('#basicsHint').textContent = t.yearsToRet > 0
    ? `You retire in ${t.yearsToRet.toFixed(1)} years (${mon}) at about age ${Math.round(t.ageAtRet)}. The plan runs to ${t.ry + t.years} (age ${Math.round(t.ageAtRet + t.years)}).`
    : `Retirement month is now or past, so the plan starts today at age ${Math.round(t.ageAtRet)} and runs ${t.years} years.`;
}
function fillSurplusTarget() {
  const sel = $('#surplusTarget');
  const opts = state.corpus.filter((c) => c.on && TYPES[c.type]?.liquid);
  sel.innerHTML = opts.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')
    + `<option value="">Keep as cash (not invested)</option>`;
  sel.value = opts.some((c) => c.id === state.basics.surplusTarget) ? state.basics.surplusTarget : '';
}

/* ---------- Editable tables ---------- */
function rowControls(listKey, item) {
  return `<td><button class="icon-btn" title="Remove" data-remove="${esc(item.id)}" data-list="${listKey}">✕</button></td>`;
}
function amountCell(item, field = 'amount') {
  return `<td><input type="number" min="0" step="1000" data-f="${field}" data-id="${esc(item.id)}" value="${item[field]}"><span class="amt-words">${short(item[field])}</span></td>`;
}
function nameCell(item) {
  return `<td><input type="text" data-f="name" data-id="${esc(item.id)}" value="${esc(item.name)}"></td>`;
}

function renderCorpus() {
  const body = $('#tblCorpus tbody');
  body.innerHTML = state.corpus.filter((c) => c.on).map((c) => `<tr>
    ${nameCell(c)}${amountCell(c)}
    <td><input type="number" step="0.1" data-f="ret" data-id="${esc(c.id)}" value="${c.ret}"></td>
    <td><select data-f="type" data-id="${esc(c.id)}">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}" ${k === c.type ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></td>
    ${rowControls('corpus', c)}</tr>`).join('');
  renderReadd('corpus', '#readdCorpus');
  totals();
  fillSurplusTarget();
  renderInv('invM'); renderInv('invY');
}
function renderExp(key) {
  const tbl = key === 'expM' ? '#tblExpM' : '#tblExpY';
  const body = $(`${tbl} tbody`);
  body.innerHTML = state[key].filter((x) => x.on).map((x) => {
    const def = x.med ? state.basics.infMedical : state.basics.infGeneral;
    return `<tr>${nameCell(x)}${amountCell(x)}
      <td><input type="number" step="0.5" data-f="inf" data-id="${esc(x.id)}" value="${x.inf ?? ''}" placeholder="${def} (${x.med ? 'medical' : 'general'})"></td>
      ${rowControls(key, x)}</tr>`;
  }).join('');
  renderReadd(key, key === 'expM' ? '#readdExpM' : '#readdExpY');
  totals();
}
function renderInv(key) {
  const tbl = key === 'invM' ? '#tblInvM' : '#tblInvY';
  const body = $(`${tbl} tbody`);
  const targets = state.corpus.filter((c) => c.on && TYPES[c.type]?.liquid);
  body.innerHTML = state[key].filter((x) => x.on).map((x) => `<tr>${nameCell(x)}${amountCell(x)}
    <td><select data-f="target" data-id="${esc(x.id)}">${targets.map((c) => `<option value="${esc(c.id)}" ${c.id === x.target ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}${targets.some((c) => c.id === x.target) ? '' : '<option value="" selected>— choose —</option>'}</select></td>
    ${rowControls(key, x)}</tr>`).join('');
  renderReadd(key, key === 'invM' ? '#readdInvM' : '#readdInvY');
  totals();
}
function renderReadd(key, sel) {
  const off = state[key].filter((x) => !x.on);
  $(sel).innerHTML = (off.length ? '<span class="lbl">Add back:</span>' : '')
    + off.map((x) => `<button class="chip" data-readd="${esc(x.id)}" data-list="${key}">+ ${esc(x.name)}</button>`).join('')
    + `<button class="chip add" data-custom="${key}">+ Add your own</button>`;
}
function totals() {
  const sum = (arr) => arr.filter((x) => x.on).reduce((s, x) => s + num(x.amount), 0);
  const inv = state.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded).reduce((s, c) => s + num(c.amount), 0);
  $('#corpusTotal').textContent = `${inr(inv)}  (${short(inv)})`;
  $('#expMTotal').textContent = inr(sum(state.expM));
  $('#expYTotal').textContent = `${inr(sum(state.expY))}  (${inr(sum(state.expY) / 12)} / month)`;
  $('#invMTotal').textContent = inr(sum(state.invM));
  $('#invYTotal').textContent = inr(sum(state.invY));
}
function listOf(el) {
  const t = el.closest('table')?.id;
  return { tblCorpus: 'corpus', tblExpM: 'expM', tblExpY: 'expY', tblInvM: 'invM', tblInvY: 'invY' }[t];
}
function rerender(key) {
  if (key === 'corpus') renderCorpus();
  else if (key.startsWith('exp')) renderExp(key);
  else renderInv(key);
}
function bindTables() {
  document.addEventListener('input', (ev) => {
    const el = ev.target; const f = el.dataset.f; if (!f) return;
    const key = listOf(el); if (!key) return;
    const item = state[key].find((x) => x.id === el.dataset.id); if (!item) return;
    if (f === 'name') item.name = el.value;
    else if (f === 'inf') item.inf = el.value === '' ? null : num(el.value);
    else if (f === 'type' || f === 'target') item[f] = el.value;
    else {
      item[f] = num(el.value);
      const w = el.parentElement.querySelector('.amt-words'); if (w) w.textContent = short(item[f]);
    }
    save(); totals();
    if (key === 'corpus' && (f === 'type' || f === 'name')) { fillSurplusTarget(); renderInv('invM'); renderInv('invY'); }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target; if (el.tagName !== 'SELECT' || !el.dataset.f) return;
    const key = listOf(el); const item = key && state[key].find((x) => x.id === el.dataset.id);
    if (!item) return;
    item[el.dataset.f] = el.value; save();
    if (key === 'corpus') { fillSurplusTarget(); renderInv('invM'); renderInv('invY'); }
  });
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('button'); if (!el) return;
    if (el.dataset.remove) {
      const key = el.dataset.list; const item = state[key].find((x) => x.id === el.dataset.remove);
      if (item) { item.on = false; save(); rerender(key); toast(`Removed “${item.name}”. Add it back below any time.`); }
    } else if (el.dataset.readd) {
      const key = el.dataset.list; const item = state[key].find((x) => x.id === el.dataset.readd);
      if (item) { item.on = true; save(); rerender(key); }
    } else if (el.dataset.custom) {
      const key = el.dataset.custom;
      const name = prompt('Name of the new item:');
      if (!name || !name.trim()) return;
      let item;
      if (key === 'corpus') item = { id: nid('c'), name: name.trim(), amount: 0, ret: 7, type: 'other', on: true };
      else if (key.startsWith('exp')) item = { id: nid('e'), name: name.trim(), amount: 0, med: false, inf: null, on: true };
      else item = { id: nid('i'), name: name.trim(), amount: 0, target: state.basics.surplusTarget || '', on: true };
      state[key].push(item); save(); rerender(key);
    }
  });
}

/* ---------- Tax (India, new regime, approximate) ---------- */
function slabTax(income) {
  const slabs = [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [Infinity, 0.30]];
  let tax = 0, prev = 0;
  for (const [lim, r] of slabs) { if (income > prev) tax += (Math.min(income, lim) - prev) * r; prev = lim; }
  return tax;
}
function computeTax(slabIncome, eqGain, otherGain, limit) {
  const total = slabIncome + eqGain + otherGain;
  let st = slabTax(slabIncome);
  if (total <= limit) st = 0; // Section 87A rebate (new regime)
  const eq = Math.max(0, eqGain - 125000) * 0.125;
  const ot = Math.max(0, otherGain) * 0.125;
  return { tax: (st + eq + ot) * 1.04, total };
}

/* ---------- Projection engine ---------- */
function project(st = state) {
  const b = st.basics;
  const t = timing(st);
  const gInf = num(b.infGeneral) / 100, mInf = num(b.infMedical) / 100, step = num(b.invStepUp) / 100;
  const limit = num(b.taxLimit, 1200000);
  const priceShift = b.priceBasis === 'retirement' ? 0 : t.yearsToRet;
  const assets = st.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded)
    .map((c) => ({ ...c, value: num(c.amount), cost: num(c.amount), r: num(c.ret) / 100 }));
  const byId = Object.fromEntries(assets.map((a) => [a.id, a]));
  const expRate = (x) => (x.inf !== null && x.inf !== undefined && x.inf !== '' ? num(x.inf) / 100 : (x.med ? mInf : gInf));
  const rows = [];
  let depleted = null;

  const withdraw = (amount, age, acc) => {
    let need = amount;
    for (const type of WITHDRAW_ORDER) {
      for (const a of assets) {
        if (need <= 0.5) break;
        if (a.type !== type || a.value <= 0) continue;
        if (TYPES[type].lockedTill && age < TYPES[type].lockedTill) continue;
        const take = Math.min(a.value, need);
        const gFrac = a.value > 0 ? Math.max(0, 1 - a.cost / a.value) : 0;
        const gain = take * gFrac;
        a.cost = a.cost * (1 - take / a.value);
        a.value -= take; need -= take;
        const gc = TYPES[type].gainClass;
        if (gc === 'eq') acc.eq += gain; else if (gc === 'other') acc.other += gain; else if (gc === 'slab') acc.slab += gain;
      }
    }
    return amount - Math.max(0, need);
  };

  for (let y = 0; y < t.years; y++) {
    const age = t.ageAtRet + y;
    const p = priceShift + y; // years of price rise applied to entered amounts
    const expMonthly = st.expM.filter((x) => x.on).reduce((s, x) => s + num(x.amount) * 12 * Math.pow(1 + expRate(x), p), 0);
    const expYearly = st.expY.filter((x) => x.on).reduce((s, x) => s + num(x.amount) * Math.pow(1 + expRate(x), p), 0);
    const expenses = expMonthly + expYearly;
    const invItems = [...st.invM.filter((x) => x.on).map((x) => ({ ...x, yearly: num(x.amount) * 12 })),
      ...st.invY.filter((x) => x.on).map((x) => ({ ...x, yearly: num(x.amount) }))]
      .map((x) => ({ ...x, yearly: x.yearly * Math.pow(1 + step, y) }));
    const invPlanned = invItems.reduce((s, x) => s + x.yearly, 0);

    let income = 0; const acc = { slab: 0, eq: 0, other: 0 };
    for (const a of assets) {
      if (TYPES[a.type].payout) { const i = a.value * a.r; income += i; acc.slab += i; }
      // EPF keeps earning (taxable) after you leave, but only until age 58
      if (TYPES[a.type].accrueTaxable && age < 58) { const i = a.value * a.r; a.value += i; a.cost += i; acc.slab += i; }
    }
    const available = income - expenses;
    const invFunded = Math.min(Math.max(available, 0), invPlanned);
    let surplus = Math.max(0, available - invFunded);
    const shortfall = Math.max(0, -available);
    let swp = 0, unmet = 0;
    if (shortfall > 0) { const got = withdraw(shortfall, age, acc); swp += got; unmet += shortfall - got; }

    const { tax, total: taxable } = computeTax(acc.slab, acc.eq, acc.other, limit);
    let taxLeft = tax;
    const fromSurplus = Math.min(surplus, taxLeft); surplus -= fromSurplus; taxLeft -= fromSurplus;
    if (taxLeft > 0) { const got = withdraw(taxLeft, age, { slab: 0, eq: 0, other: 0 }); swp += got; unmet += taxLeft - got; }

    const scale = invPlanned > 0 ? invFunded / invPlanned : 0;
    for (const it of invItems) {
      const a = byId[it.target]; const amt = it.yearly * scale;
      if (a && amt > 0) { a.value += amt; a.cost += amt; }
    }
    if (surplus > 0) {
      const tgt = byId[b.surplusTarget];
      if (tgt) { tgt.value += surplus; tgt.cost += surplus; }
      else {
        let cash = assets.find((a) => a.type === 'cash');
        if (!cash) { cash = { id: '_cash', name: 'Cash', type: 'cash', value: 0, cost: 0, r: 0.03 }; assets.push(cash); byId._cash = cash; }
        cash.value += surplus; cash.cost += surplus;
      }
    }
    for (const a of assets) if (TYPES[a.type].growth) a.value *= 1 + a.r;

    if (unmet > 1 && depleted === null) depleted = y;
    const investable = assets.filter((a) => TYPES[a.type].liquid).reduce((s, a) => s + a.value, 0);
    const property = assets.filter((a) => !TYPES[a.type].liquid).reduce((s, a) => s + a.value, 0);
    const deflator = Math.pow(1 + gInf, t.yearsToRet + y + 1);
    rows.push({
      y, year: t.ry + y + (t.rm > 6 ? 1 : 0), age: Math.floor(age), expenses, expMonthly, expYearly, income,
      invPlanned, invFunded, surplus, toSip: invFunded + surplus, swp, tax, taxable, unmet, investable, property,
      real: investable / deflator,
    });
  }
  return { rows, depleted, timing: t, st, startAssets: st.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded) };
}

/* ---------- Recommended allocation (bucket plan) ---------- */
const MOVABLE = ['cash', 'debtmf', 'interest', 'equity', 'hybrid', 'epf'];
const isConcentrated = (c) => c.type === 'equity' && /rsu|company|stock|share/i.test(c.name);

function recommend(st = state) {
  const entered = project(st);
  const b = st.basics; const r0 = entered.rows[0];
  const on = st.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded);
  const sum = (types) => on.filter((c) => types.includes(c.type)).reduce((s, c) => s + num(c.amount), 0);
  const movable = sum(MOVABLE);
  const limit = num(b.taxLimit, 1200000);

  const intItems = on.filter((c) => c.type === 'interest');
  const intAmt = intItems.reduce((s, c) => s + num(c.amount), 0);
  const rate = intAmt > 0 ? intItems.reduce((s, c) => s + num(c.amount) * num(c.ret), 0) / intAmt / 100
    : (intItems[0] ? num(intItems[0].ret) / 100 : 0.066) || 0.066;

  const yearExp = r0.expenses; const yearInv = r0.invPlanned;
  const b1 = Math.min(movable, yearExp * 2);
  const b2Tax = (limit * 0.96) / rate;
  const b2Need = (yearExp + yearInv) / rate;
  const capped = b2Need > b2Tax ? 'tax' : 'need';

  const build = (g) => {
    const b2 = Math.max(0, Math.min(b2Tax, b2Need, movable - b1 - g * movable));
    const b3 = movable - b1 - b2;
    const rec = JSON.parse(JSON.stringify(st));
    for (const c of rec.corpus) if (c.on && MOVABLE.includes(c.type)) c.amount = 0;
    const pick = (pred, make) => {
      let c = rec.corpus.find((x) => x.on && pred(x));
      if (!c) { c = make(); rec.corpus.push(c); }
      return c;
    };
    const cB1 = pick((x) => x.type === 'debtmf', () => ({ id: 'rec_b1', name: 'Liquid / arbitrage fund', amount: 0, ret: 6.5, type: 'debtmf', on: true }));
    const cB2 = pick((x) => x.type === 'interest', () => ({ id: 'rec_b2', name: 'Fixed deposits / bonds', amount: 0, ret: 6.6, type: 'interest', on: true }));
    const cB3 = pick((x) => x.type === 'equity' && !isConcentrated(x), () => ({ id: 'rec_b3', name: 'Equity index / flexi-cap funds', amount: 0, ret: 10, type: 'equity', on: true }));
    cB1.amount += b1; cB2.amount += b2; cB2.ret = +(rate * 100).toFixed(2); cB3.amount += b3;
    return { g, b2, b3, rec, plan: project(rec), ids: { b1: cB1.id, b2: cB2.id, b3: cB3.id } };
  };
  // Lowest-risk split that works: try growth shares from 20% up and keep the first that lasts
  // the whole timeline with at least half its real value left; otherwise the one that lasts longest.
  const startReal = entered.rows[0].real || 1;
  const tries = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6].map(build);
  const lastsYrs = (x) => (x.plan.depleted === null ? Infinity : x.plan.depleted);
  const endReal = (x) => x.plan.rows[x.plan.rows.length - 1].real;
  let best = tries.find((x) => x.plan.depleted === null && endReal(x) >= 0.5 * startReal)
    || tries.filter((x) => x.plan.depleted === null).sort((x, y) => endReal(y) - endReal(x))[0]
    || tries.reduce((a, c) => (lastsYrs(c) > lastsYrs(a) ? c : a));
  const { rec, plan, ids, b2, b3, g } = best;

  return {
    entered, plan, rec, rate, limit, capped, growthShare: g,
    buckets: { b1, b2, b3, movable },
    now: {
      b1: sum(['cash', 'debtmf']), b2: sum(['interest']), b3: sum(['equity', 'hybrid']), epf: sum(['epf']),
      conc: on.filter(isConcentrated).reduce((s, c) => s + num(c.amount), 0),
    },
    keep: on.filter((c) => !MOVABLE.includes(c.type) && num(c.amount) > 0),
    ids,
  };
}

/* ---------- Watch-outs ---------- */
function analyse(res, R) {
  const st = res.st; const b = st.basics; const t = res.timing; const rows = res.rows; const r0 = rows[0];
  const tips = [];
  const add = (level, title, text) => tips.push({ level, title, text });
  const on = st.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded);
  const sumType = (...types) => on.filter((c) => types.includes(c.type)).reduce((s, c) => s + num(c.amount), 0);
  const liquid = on.filter((c) => TYPES[c.type].liquid).reduce((s, c) => s + num(c.amount), 0);
  const property = sumType('property');
  const limit = num(b.taxLimit, 1200000);
  const swr = num(b.swr, 4) / 100;

  if (res.depleted !== null) {
    const r = rows[res.depleted];
    add('bad', `Money runs short in ${r.year} (age ${r.age})`, 'From that year your liquid investments cannot cover expenses. Cut expenses, retire later, add part-time income, or keep more in growth funds early on.');
  } else {
    const last = rows[rows.length - 1];
    if (last.real < rows[0].real * 0.5) add('warn', 'Little margin at the end', `You finish with ${short(last.real)} in today's money, under half of what you start with. A few bad market years could hurt.`);
  }
  const yrs = Math.max(t.years, 30);
  const target = yrs >= 40 ? Math.min(swr, 0.035) : swr;
  const rate = liquid > 0 ? r0.expenses / liquid : 1;
  if (rate > target + 0.005) add('warn', `First-year spending is ${(rate * 100).toFixed(1)}% of your liquid corpus`, `About ${(target * 100).toFixed(1)}% is considered sustainable for ${yrs}+ years: year-1 expenses of about ${inr(liquid * target / 12)}/month, or a corpus of about ${short(r0.expenses / target)}.`);

  if (r0.taxable > limit) add('bad', `Year-1 taxable income ${short(r0.taxable)} is over the ${short(limit)} tax-free limit`, `Estimated tax ${inr(r0.tax)}. Crossing by even ₹1 removes the whole rebate. Keep less in interest-paying assets, or hold some FDs in parents' names.`);
  else if (limit - r0.taxable < 50000) add('warn', `Only ${inr(limit - r0.taxable)} below the tax-free limit`, 'Savings interest, dividends or an FD rate rise can push you over. Choose quarterly-payout FDs (not cumulative) and size them on booking day.');

  const emerg = sumType('cash', 'debtmf'); const m = r0.expenses / 12;
  if (m > 0 && emerg / m < 6) add('warn', `Emergency money covers only ${(emerg / m).toFixed(1)} months`, `Keep at least 6–12 months (${short(m * 6)}–${short(m * 12)}) in a sweep-in FD or liquid fund.`);

  const under = rows.find((r) => r.invPlanned > 0 && r.invFunded < r.invPlanned - 1);
  if (under) add('warn', `Planned SIP can't be fully paid from ${under.year}`, `Income after expenses is ${inr(under.invFunded / 12)}/month against ${inr(under.invPlanned / 12)}/month planned. The plan invests what's left rather than withdrawing to reinvest.`);

  const eqShare = liquid > 0 ? sumType('equity', 'hybrid') / liquid : 0;
  if (eqShare < 0.2) add('warn', `Only ${(eqShare * 100).toFixed(0)}% in equity`, 'FD income is fixed while prices rise. 25–50% in equity/hybrid funds is what keeps up with inflation over a long retirement.');
  else if (eqShare > 0.6) add('warn', `${(eqShare * 100).toFixed(0)}% in equity`, 'High for a low-risk retirement. Keep 2–3 years of expenses outside equity.');

  const conc = on.filter(isConcentrated).reduce((s, c) => s + num(c.amount), 0);
  if (liquid > 0 && conc / liquid > 0.1) add('warn', `${(conc / liquid * 100).toFixed(0)}% in RSU / individual stocks`, 'One company is a big single risk. Sell and diversify, ideally while still salaried.');

  if (!st.expY.some((x) => x.on && num(x.amount) > 0 && /health|mediclaim/i.test(x.name)) && !st.expM.some((x) => x.on && num(x.amount) > 0 && /health|mediclaim/i.test(x.name)))
    add('bad', 'No health insurance premium in your expenses', 'Medical costs are what break retirement plans. Get family cover (₹15–25 lakh plus a super top-up) before leaving your job.');
  if (!st.expY.some((x) => x.on && num(x.amount) > 0 && /term|life/i.test(x.name)))
    add('warn', 'No term life insurance listed', 'If anyone depends on you, buy a term plan while you still have salary slips.');
  const total = liquid + property;
  if (total > 0 && property / total > 0.5) add('warn', `${(property / total * 100).toFixed(0)}% of your wealth is property`, 'Property is not used for spending here. If you rent it out, add the rent as an interest-type item.');
  return tips;
}

/* ---------- Results rendering ---------- */
let charts = {};
let lastR = null;
const pct = (x) => `${(x * 100).toFixed(1)}%`;

function renderResults() {
  // The calculator still runs: its numbers feed the prompt and the folded projections.
  const R = recommend(); lastR = R;
  renderYearTable();
  renderMethod(R);
  if ($('#calcFold').open) drawCharts(R);
  renderReply();
}

function renderYearTable() {
  if (!lastR) return;
  const view = document.querySelector('input[name="yearView"]:checked')?.value || 'plan';
  const res = view === 'plan' ? lastR.plan : lastR.entered;
  const limit = lastR.limit;
  const head = ['Year', 'Age', 'Expenses /mo', 'Income /mo', 'To SIP /mo', 'SWP /yr', 'Tax /yr', 'Taxable income', 'Liquid corpus', "In today's money"];
  $('#tblYears').innerHTML = `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${res.rows.map((r) => `<tr>
    <td>${r.year}</td><td>${r.age}</td><td>${inr(r.expenses / 12)}</td><td>${inr(r.income / 12)}</td>
    <td>${inr(r.toSip / 12)}</td><td class="${r.swp > 1 ? 'neg' : ''}">${r.swp > 1 ? inr(r.swp) : '—'}</td>
    <td class="${r.tax > 100 ? 'taxed' : ''}">${r.tax > 100 ? inr(r.tax) : '—'}</td>
    <td class="${r.taxable > limit ? 'taxed' : ''}">${short(r.taxable)}</td>
    <td class="${r.unmet > 1 ? 'neg' : ''}">${short(r.investable)}</td><td>${short(r.real)}</td></tr>`).join('')}</tbody>`;
}

function renderMethod(R) {
  const b = state.basics; const t = R.plan.timing;
  const items = [
    `Timeline: retirement ${b.retMonth} (in ${t.yearsToRet.toFixed(1)} years, age ~${Math.floor(t.ageAtRet)}), projected for ${t.years} years.`,
    b.priceBasis === 'retirement' ? 'Expenses are taken as entered for the first year of retirement, then rise each year.' : `Expenses are in today's prices and rise for ${t.yearsToRet.toFixed(1)} years until retirement, then every year after.`,
    `Price rise: ${b.infGeneral}%/yr general, ${b.infMedical}%/yr medical, or the rate you set on each item. "Today's money" divides by ${b.infGeneral}% inflation.`,
    'Each year: FD/bond/savings interest is paid out as income → expenses are paid → planned investments get what is left (never more) → any extra is reinvested in your chosen asset.',
    'If income is short, the gap is withdrawn in this order: cash → debt funds → hybrid → equity → gold → other → PPF → EPF → FD principal; NPS only after 60.',
    'Growth assets compound at their expected return. FD principal stays flat (interest is paid out). EPF interest is taxable after leaving the job and stops at 58.',
    `Tax (new regime, estimate): slabs 0/5/10/15/20/25/30%, full rebate if total income ≤ ${short(R.limit)}, equity LTCG 12.5% above ₹1.25 lakh, gold/other gains 12.5%, debt-fund gains at slab, plus 4% cess. No marginal relief.`,
    `Recommended plan: bucket 1 = 2 years of year-1 expenses; bucket 2 = enough FDs to cover year-1 expenses and SIP, capped so interest stays under ${short(R.limit * 0.96)}; bucket 3 = the rest. The growth share starts at 20% and is raised in 5% steps (up to 60%) only if needed for the money to last with at least half its real value left — the lowest-risk split that works. If no split leaves that margin, the one that ends with the most is used. PPF, NPS, gold, property and other items are kept as they are.`,
  ];
  $('#method').innerHTML = `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
}

function drawCharts(R) {
  const boxes = ['#chCorpus', '#chFlow', '#chMix', '#chTax'];
  if (typeof Chart === 'undefined') {
    for (const id of boxes) { const c = $(id); if (c) c.parentElement.innerHTML = '<div class="chart-fallback">Charts need an internet connection (Chart.js). The tables above have the same numbers.</div>'; }
    return;
  }
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  Chart.defaults.color = dark ? '#9aa3b5' : '#5d6677';
  Chart.defaults.borderColor = dark ? '#2b3240' : '#e3e6ec';
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  const rows = R.plan.rows; const labels = rows.map((r) => r.year);
  const C = { teal: '#1f9e82', blue: '#3b74c4', amber: '#d98a1f', red: '#d0473d', purple: '#7a5cc4', gray: '#8a93a5', gold: '#c9a227' };
  const money = { callback: (v) => short(v) };
  const tt = { callbacks: { label: (c) => `${c.dataset.label}: ${short(c.parsed.y ?? c.parsed)}` } };
  for (const ch of Object.values(charts)) ch.destroy();
  charts = {};
  charts.corpus = new Chart($('#chCorpus'), {
    type: 'line',
    data: { labels, datasets: [
      { label: 'Suggested split', data: rows.map((r) => r.investable), borderColor: C.teal, backgroundColor: C.teal + '22', fill: true, tension: .2, pointRadius: 0 },
      { label: "Suggested split, today's money", data: rows.map((r) => r.real), borderColor: C.blue, borderDash: [5, 4], tension: .2, pointRadius: 0 },
      { label: 'As entered', data: R.entered.rows.map((r) => r.investable), borderColor: C.gray, tension: .2, pointRadius: 0 },
    ] },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
  charts.flow = new Chart($('#chFlow'), {
    type: 'bar',
    data: { labels, datasets: [
      { label: 'Expenses', data: rows.map((r) => r.expenses), backgroundColor: C.amber },
      { label: 'FD/bond income', data: rows.map((r) => r.income), backgroundColor: C.teal },
      { label: 'SWP withdrawn', data: rows.map((r) => r.swp), backgroundColor: C.red },
    ] },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
  const mix = [['1 · Spending', R.buckets.b1], ['2 · Income', R.buckets.b2], ['3 · Growth', R.buckets.b3], ...R.keep.map((c) => [c.name, num(c.amount)])].filter(([, v]) => v > 0);
  charts.mix = new Chart($('#chMix'), {
    type: 'doughnut',
    data: { labels: mix.map(([g]) => g), datasets: [{ data: mix.map(([, v]) => v), backgroundColor: [C.blue, C.teal, C.purple, C.gold, C.gray, C.amber, C.red, '#4fb3c8', '#a06b3b', '#6e8b3d'] }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: 'right' }, tooltip: { callbacks: { label: (c) => `${c.label}: ${short(c.parsed)}` } } } },
  });
  const limit = R.limit;
  charts.tax = new Chart($('#chTax'), {
    type: 'bar',
    data: { labels, datasets: [
      { label: 'Taxable income', data: rows.map((r) => r.taxable), backgroundColor: rows.map((r) => (r.taxable > limit ? C.red : C.teal)) },
      { label: 'Tax-free limit', type: 'line', data: rows.map(() => limit), borderColor: C.gray, borderDash: [6, 4], pointRadius: 0 },
    ] },
    options: { maintainAspectRatio: false, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
}

/* ---------- Claude (copy prompt → paste reply) ---------- */
const SYSTEM = 'You are a careful Indian personal-finance planning assistant. You are not a licensed adviser; say so once in the disclaimer field. Base every number on the data provided, state assumptions, and flag rules (tax, interest rates) that may have changed and should be verified. Be direct and practical.';

const REPLY_SCHEMA = `{
  "verdict": {
    "status": "safe | at_risk | unsafe",
    "headline": "one sentence answer",
    "summary": "2-4 sentences: why, and the single most important thing to change",
    "lasts_to_age": 0
  },
  "key_numbers": [ { "label": "", "value": "e.g. ₹73,200/month", "note": "how it was worked out" } ],
  "weak_points": [ { "severity": "high | medium | low", "title": "", "detail": "" } ],
  "allocation": [ { "bucket": "1 Spending | 2 Income | 3 Growth | Keep", "instrument": "", "amount_inr": 0, "expected_return_pct": 0, "purpose": "" } ],
  "cash_flow_year1": {
    "year": 0,
    "items": [ { "label": "", "type": "income | expense | savings | investment", "monthly_inr": 0 } ],
    "note": ""
  },
  "scenarios": [ { "change": "", "result": "e.g. money lasts to age 83" } ],
  "yearly_rules": [ "" ],
  "tax": [ { "title": "", "detail": "", "yearly_saving_inr": 0 } ],
  "expense_review": {
    "adjustments": [ { "item": "", "current": "", "suggested": "", "reason": "" } ],
    "missing": [ { "item": "", "suggested_monthly_inr": 0, "reason": "" } ]
  },
  "insurance": [ { "type": "", "status": "ok | action", "recommendation": "" } ],
  "checklist": [ { "when": "e.g. Before Dec 2027", "action": "" } ],
  "extra_sections": [ { "title": "", "text": "", "table": { "headers": [ "" ], "rows": [ [ "" ] ] } } ],
  "verify_with_professional": [ "" ],
  "disclaimer": ""
}`;

function inputsHash() {
  const src = JSON.stringify({ b: state.basics, c: state.corpus, m: state.expM, y: state.expY, i: state.invM, j: state.invY, s: state.strategy, p: state.planStyle || '' });
  let h = 5381; for (let i = 0; i < src.length; i++) h = ((h << 5) + h + src.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function buildPrompt() {
  const R = lastR || recommend();
  const P = R.plan, E = R.entered; const t = P.timing; const b = state.basics;
  const lines = (arr, f) => arr.filter((x) => x.on && num(x.amount) > 0).map(f).join('\n') || '(none)';
  const infOf = (x) => x.inf ?? (x.med ? b.infMedical : b.infGeneral);
  const corpus = lines(state.corpus, (c) => `- ${c.name}: ${inr(c.amount)} | expected ${c.ret}%/yr | ${TYPES[c.type].label}`);
  const expM = lines(state.expM, (x) => `- ${x.name}: ${inr(x.amount)}/month (price rise ${infOf(x)}%)`);
  const expY = lines(state.expY, (x) => `- ${x.name}: ${inr(x.amount)}/year (price rise ${infOf(x)}%)`);
  const tname = (id) => state.corpus.find((c) => c.id === id)?.name || 'unassigned';
  const invM = lines(state.invM, (x) => `- ${x.name}: ${inr(x.amount)}/month → ${tname(x.target)}`);
  const invY = lines(state.invY, (x) => `- ${x.name}: ${inr(x.amount)}/year → ${tname(x.target)}`);
  const tbl = (res) => ['Year | Age | Expenses/mo | Interest income/mo | To SIP/mo | SWP/yr | Tax/yr | Taxable income | Liquid corpus | Real (today ₹)',
    ...res.rows.filter((r, i) => i < 5 || i % 5 === 4 || i === res.rows.length - 1)
      .map((r) => `${r.year} | ${r.age} | ${inr(r.expenses / 12)} | ${inr(r.income / 12)} | ${inr(r.toSip / 12)} | ${inr(r.swp)} | ${inr(r.tax)} | ${inr(r.taxable)} | ${inr(r.investable)} | ${inr(r.real)}`)].join('\n');
  const tips = analyse(P, R).map((x) => `- [${x.level}] ${x.title}: ${x.text}`).join('\n') || '(none)';
  return `${SYSTEM}

Please build me a complete, practical retirement financial plan (India).

## About me
- Age today: ${b.age}; planned retirement: ${b.retMonth} (in ${t.yearsToRet.toFixed(1)} years, at about age ${Math.floor(t.ageAtRet)})
- Projection timeline: ${t.years} years
- Assumptions: general inflation ${b.infGeneral}%, medical inflation ${b.infMedical}%, investment step-up ${b.invStepUp}%/yr, safe withdrawal rate ${b.swr}%
- Expense amounts are in ${b.priceBasis === 'retirement' ? 'retirement-year prices' : "today's prices"}.
- Tax: new regime; I want to stay within the ${inr(b.taxLimit)} tax-free income limit where sensible.

## My investment strategy & expectations (follow these)
${strategyText()}

## Corpus expected at retirement
${corpus}

## Monthly expenses
${expM}

## Yearly expenses
${expY}

## Planned monthly investments after retirement
${invM}

## Planned yearly investments after retirement
${invY}

## My calculator's recommended bucket plan
- Bucket 1 (spending, 2 years of expenses): ${inr(R.buckets.b1)} (now ${inr(R.now.b1)})
- Bucket 2 (income: FDs, RBI bonds, POMIS at ~${pct(R.rate)}): ${inr(R.buckets.b2)} (now ${inr(R.now.b2)})
- Bucket 3 (growth: index/flexi-cap/BAF): ${inr(R.buckets.b3)} (now ${inr(R.now.b3)})
${R.now.epf > 0 ? `- EPF ${inr(R.now.epf)} to be withdrawn into the buckets\n` : ''}${R.keep.length ? `- Kept as is: ${R.keep.map((c) => `${c.name} ${inr(c.amount)}`).join(', ')}\n` : ''}
Method: interest-paying assets pay out income; expenses and planned investments are paid from that income; any shortfall is withdrawn from cash → debt funds → hybrid → equity → gold → PPF → EPF → FD principal (NPS only after 60). Surplus is reinvested.

### Projection with the recommended plan (selected years)
${tbl(P)}

### Projection with my corpus as entered (selected years)
${tbl(E)}

## Calculator's watch-outs
${tips}

## What I want from you
1. Verdict: is this safe? Judge it to at least age ${Math.max(90, num((state.strategy || {}).planToAge, 90))}, even if my timeline is shorter. Weak points. Do you agree with the bucket split?
   Build the plan around my strategy & expectations above: respect my risk limits, preferred and avoided instruments, income target and goals. Where they conflict with my numbers (for example, the income I want isn't achievable at my risk level), say so plainly in weak_points and show the trade-off in scenarios.
2. Exact allocation per instrument (amounts), keeping taxable income under the limit where sensible.
3. Year-1 monthly cash flow, and the rules to follow every year (expense step-up, SIP, when to start SWP, rebalancing).
4. What-if scenarios that change the outcome (costs, returns, part-time income, insurance).
5. Tax optimisation for India (FD interest vs SWP, EPF, RSU, LTCG harvesting, parents' names), with caveats.
6. A realistic check of my expense categories and price-rise rates, and anything missing.
7. Insurance and emergency-fund checks.
8. An action checklist with dates.

${(state.planStyle || '').trim() ? `## How I want the plan to look (apply this inside the JSON format below)
${state.planStyle.trim()}
Apply these wishes to the wording, level of detail, language and emphasis of every field. If I ask for something that has no field of its own (an extra table, a comparison, a timeline), add it to "extra_sections"; use "table" only when a table helps, otherwise leave headers and rows empty.

` : ''}## Reply format (important — a website reads your reply)
Reply with ONLY one JSON object inside a single \`\`\`json code block. No text before or after it.
Follow this structure exactly. Amounts ending in "_inr" are plain numbers in rupees (no commas, no ₹). Percentages are plain numbers. Text fields are plain sentences (you may write ₹ lakh / crore inside text). Use [] where nothing applies. Fill every section except "extra_sections", which is only for anything extra I asked for (otherwise []).
\`\`\`json
${REPLY_SCHEMA}
\`\`\``;
}

/* ---------- Parse and render Claude's reply ---------- */
function parseReply(text) {
  return parseReplyDetailed(text).data;
}
// Copying from a chat window can add invisible characters (non-breaking spaces,
// zero-width spaces), curly quotes, trailing commas or raw line breaks inside
// strings. Try progressively stronger clean-ups before giving up.
function parseReplyDetailed(text) {
  if (!text) return { data: null, error: 'empty' };
  let src = String(text).replace(/^﻿/, '');
  const fence = src.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fence && fence[1].includes('{')) src = fence[1];
  const a = src.indexOf('{'), z = src.lastIndexOf('}');
  if (a < 0 || z <= a) return { data: null, error: 'No { … } block found in the reply.' };
  src = src.slice(a, z + 1);
  const steps = [
    (s) => s,
    (s) => s.replace(/[   　]/g, ' ').replace(/[​-‍⁠﻿]/g, ''),
    (s) => s.replace(/[“”„‟″«»]/g, '"'),
    (s) => s.replace(/,\s*([}\]])/g, '$1'),
    (s) => fixRawNewlines(s),
  ];
  let cur = src, lastErr = '';
  for (const f of steps) {
    cur = f(cur);
    try {
      const o = JSON.parse(cur);
      if (o && typeof o === 'object' && (o.verdict || o.allocation)) return { data: o, error: null };
      lastErr = 'The JSON has no "verdict" or "allocation" section.';
    } catch (e) { lastErr = e.message; }
  }
  return { data: null, error: lastErr };
}
// Escape real line breaks and tabs that appear inside JSON strings.
function fixRawNewlines(s) {
  let out = '', inStr = false, esc = false;
  for (const ch of s) {
    if (inStr) {
      if (esc) { esc = false; out += ch; continue; }
      if (ch === '\\') { esc = true; out += ch; continue; }
      if (ch === '"') { inStr = false; out += ch; continue; }
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') continue;
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
    } else { if (ch === '"') inStr = true; out += ch; }
  }
  return out;
}
const arr = (x) => (Array.isArray(x) ? x : []);
const txt = (x) => esc(x == null ? '' : String(x));
const money = (x) => (Number.isFinite(+x) && x !== '' && x !== null ? inr(+x) : txt(x));

function renderReply() {
  const out = $('#aiOut');
  const c = state.claude;
  $('#claudeCardTitle').textContent = c && c.reply ? 'Update your plan from Claude' : 'Get your plan from Claude';
  if (!c || !c.reply) {
    out.innerHTML = '<div class="ai-empty"><b>Your plan will appear here.</b> Follow the 3 steps below: copy the prompt, ask Claude on claude.ai, and paste the reply back.</div>';
    return;
  }
  const when = c.savedAt ? new Date(c.savedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const stale = c.hash && c.hash !== inputsHash()
    ? '<div class="stale">Your inputs have changed since this plan was made. Copy the prompt again for an up-to-date plan.</div>' : '';
  const parsed = parseReplyDetailed(c.reply);
  const o = parsed.data;
  if (!o) {
    const html = typeof marked !== 'undefined' ? marked.parse(c.reply) : `<pre>${esc(c.reply)}</pre>`;
    out.innerHTML = `<article class="ai-plan">${stale}<header><h3>Claude's plan</h3><span class="meta">${when}</span></header>
      <p class="err">This reply couldn't be read as the structured format, so it's shown as plain text.</p>
      <p class="hint">Tip: in claude.ai, use the <b>Copy</b> button under Claude's reply (not selecting the text), then paste here. If it still fails, ask Claude: “Reply again using only the JSON format from my prompt”.<br>Details: ${esc(parsed.error || '')}</p>
      <div class="ai-md">${typeof DOMPurify !== 'undefined' ? DOMPurify.sanitize(html) : `<pre>${esc(c.reply)}</pre>`}</div></article>`;
    return;
  }
  const v = o.verdict || {};
  const st = { safe: ['', 'Safe'], at_risk: ['warn', 'At risk'], unsafe: ['bad', 'Not safe'] }[v.status] || ['warn', v.status || 'Verdict'];
  const sec = (title, body) => (body ? `<section><h4>${title}</h4>${body}</section>` : '');
  const table = (head, rows) => (rows.length ? `<div class="table-wrap"><table class="plan-table"><thead><tr>${head.map((h, i) => `<th class="${i ? '' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : '');

  const kn = arr(o.key_numbers);
  const keyHtml = kn.length ? `<div class="kpis">${kn.map((k) => `<div class="kpi"><div class="k">${txt(k.label)}</div><div class="v">${txt(k.value)}</div><div class="s">${txt(k.note)}</div></div>`).join('')}</div>` : '';

  const weak = arr(o.weak_points);
  const weakHtml = weak.length ? `<ul class="tips">${weak.map((w) => { const s = (w.severity || '').toLowerCase(); return `<li class="${s === 'high' ? 'bad' : s === 'medium' ? 'warn' : ''}"><b><span class="sev ${esc(s)}">${txt(s)}</span>${txt(w.title)}</b>${txt(w.detail)}</li>`; }).join('')}</ul>` : '';

  const alloc = arr(o.allocation);
  const allocTotal = alloc.reduce((s, a) => s + (+a.amount_inr || 0), 0);
  const allocHtml = table(['Bucket', 'Instrument', 'Amount', 'Return', 'Purpose'],
    alloc.map((a) => `<tr><td><b>${txt(a.bucket)}</b></td><td class="left">${txt(a.instrument)}</td><td><b>${money(a.amount_inr)}</b><span class="sub">${+a.amount_inr ? short(+a.amount_inr) : ''}</span></td><td>${a.expected_return_pct != null && a.expected_return_pct !== '' ? `${txt(a.expected_return_pct)}%` : '—'}</td><td class="left">${txt(a.purpose)}</td></tr>`)
      .concat(alloc.length ? [`<tr class="total"><td>Total</td><td></td><td>${inr(allocTotal)}<span class="sub">${short(allocTotal)}</span></td><td></td><td></td></tr>`] : []));

  const cf = o.cash_flow_year1 || {};
  const cfItems = arr(cf.items);
  const sign = (tp) => (/income/i.test(tp) ? 1 : -1);
  const net = cfItems.reduce((s, i) => s + sign(i.type) * (+i.monthly_inr || 0), 0);
  const cfHtml = cfItems.length ? table(['', 'Per month'],
    cfItems.map((i) => `<tr class="${sign(i.type) > 0 ? 'in' : 'out'}"><td>${txt(i.label)}<span class="sub">${txt(i.type)}</span></td><td>${money(i.monthly_inr)}</td></tr>`)
      .concat([`<tr class="total"><td>${net >= 0 ? 'Left over' : 'Shortfall'}</td><td class="${net >= 0 ? '' : 'down'}">${inr(Math.abs(net))}</td></tr>`])) + (cf.note ? `<p class="hint">${txt(cf.note)}</p>` : '') : '';

  const scen = arr(o.scenarios);
  const scenHtml = table(['If…', 'Then'], scen.map((x) => `<tr><td>${txt(x.change)}</td><td class="left"><b>${txt(x.result)}</b></td></tr>`));

  const rules = arr(o.yearly_rules).filter(Boolean);
  const rulesHtml = rules.length ? `<ol class="plain">${rules.map((r) => `<li>${txt(r)}</li>`).join('')}</ol>` : '';

  const tax = arr(o.tax);
  const taxHtml = table(['Idea', 'Details', 'Saves / year'], tax.map((x) => `<tr><td><b>${txt(x.title)}</b></td><td class="left">${txt(x.detail)}</td><td>${+x.yearly_saving_inr ? inr(+x.yearly_saving_inr) : '—'}</td></tr>`));

  const er = o.expense_review || {};
  const adjHtml = table(['Item', 'Now', 'Suggested', 'Why'], arr(er.adjustments).map((x) => `<tr><td>${txt(x.item)}</td><td>${txt(x.current)}</td><td><b>${txt(x.suggested)}</b></td><td class="left">${txt(x.reason)}</td></tr>`));
  const missHtml = table(['Missing item', 'Add per month', 'Why'], arr(er.missing).map((x) => `<tr><td>${txt(x.item)}</td><td>${money(x.suggested_monthly_inr)}</td><td class="left">${txt(x.reason)}</td></tr>`));

  const ins = arr(o.insurance);
  const insHtml = table(['Cover', 'Status', 'What to do'], ins.map((x) => { const ok = /ok/i.test(x.status || ''); return `<tr><td><b>${txt(x.type)}</b></td><td><span class="badge ${ok ? '' : 'warn'}">${ok ? 'OK' : 'Action'}</span></td><td class="left">${txt(x.recommendation)}</td></tr>`; }));

  const ck = arr(o.checklist);
  const ckHtml = table(['When', 'Do'], ck.map((x) => `<tr><td><b>${txt(x.when)}</b></td><td class="left">${txt(x.action)}</td></tr>`));

  const extra = arr(o.extra_sections).filter((x) => x && (x.title || x.text || arr(x.table?.rows).length));
  const extraHtml = extra.map((x) => {
    const heads = arr(x.table?.headers).filter((h) => h !== '');
    const rows = arr(x.table?.rows).filter((r) => Array.isArray(r) && r.some((c) => c !== '' && c != null));
    const tbl = heads.length && rows.length ? table(heads.map(txt), rows.map((r) => `<tr>${r.map((c) => `<td class="left">${txt(c)}</td>`).join('')}</tr>`)) : '';
    return sec(txt(x.title || 'More'), `${x.text ? `<p>${txt(x.text)}</p>` : ''}${tbl}`);
  }).join('');
  const ver = arr(o.verify_with_professional).filter(Boolean);
  const verHtml = ver.length ? `<ul class="plain">${ver.map((r) => `<li>${txt(r)}</li>`).join('')}</ul>` : '';

  out.innerHTML = `<article class="ai-plan">${stale}
    <header><h3>Claude's plan</h3><span class="meta">${when ? `Pasted ${when}` : ''}</span></header>
    <p><span class="badge ${st[0]}">${txt(st[1])}</span> ${v.lasts_to_age ? `<span class="meta">Money lasts to about age ${txt(v.lasts_to_age)}</span>` : ''}</p>
    <p class="headline"><b>${txt(v.headline)}</b></p>
    <p>${txt(v.summary)}</p>
    ${keyHtml}
    ${sec('Weak points', weakHtml)}
    ${sec('Where to put your money', allocHtml)}
    ${sec(`Monthly cash flow${cf.year ? ` in ${txt(cf.year)}` : ''}`, cfHtml)}
    ${sec('What changes the outcome', scenHtml)}
    ${sec('Rules for every year', rulesHtml)}
    ${sec('Tax', taxHtml)}
    ${sec('Expense check', adjHtml + missHtml)}
    ${sec('Insurance & emergency fund', insHtml)}
    ${sec('Action checklist', ckHtml)}
    ${extraHtml}
    ${sec('Confirm with a CA / adviser', verHtml)}
    ${o.disclaimer ? `<p class="disclaimer">${txt(o.disclaimer)}</p>` : ''}
  </article>`;
}

/* ---------- Strategy & expectations ---------- */
function renderStrategy() {
  const st = state.strategy || (state.strategy = defaultStrategy());
  document.querySelectorAll('[data-s]').forEach((el) => { el.value = st[el.dataset.s] ?? ''; });
  const chips = (id, key, list) => {
    $(id).innerHTML = list.map((g) => `<button type="button" class="chip toggle ${st[key].includes(g) ? 'on' : ''}" data-chip="${key}" data-val="${esc(g)}">${esc(g)}</button>`).join('');
  };
  chips('#goalChips', 'goals', GOALS);
  chips('#preferChips', 'prefer', INSTRUMENTS);
  chips('#avoidChips', 'avoid', INSTRUMENTS);
}
function bindStrategy() {
  document.addEventListener('input', (ev) => {
    const k = ev.target.dataset?.s; if (!k) return;
    state.strategy[k] = ev.target.value; save();
  });
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-chip]'); if (!b) return;
    const key = b.dataset.chip, val = b.dataset.val, list = state.strategy[key];
    const i = list.indexOf(val);
    if (i >= 0) list.splice(i, 1); else {
      list.push(val);
      // an instrument can't be both preferred and avoided
      const other = key === 'prefer' ? 'avoid' : key === 'avoid' ? 'prefer' : null;
      if (other) { const j = state.strategy[other].indexOf(val); if (j >= 0) state.strategy[other].splice(j, 1); }
    }
    save(); renderStrategy();
  });
}
function strategyText() {
  const s = state.strategy || defaultStrategy();
  const L = [];
  const add = (label, v, suffix = '') => { if (v !== '' && v != null && !(Array.isArray(v) && !v.length)) L.push(`- ${label}: ${Array.isArray(v) ? v.join(', ') : v}${suffix}`); };
  add('Risk appetite', RISK_LABEL[s.risk] || '');
  add('Most equity I am comfortable with', s.maxEquity, '% of corpus');
  add('Biggest fall I can accept in a bad year', s.maxDrawdown, '%');
  add('Monthly income I want', s.targetIncome ? `${inr(num(s.targetIncome))} (today's prices)` : '');
  add('Emergency money to keep', s.emergencyMonths, ' months of expenses');
  add('Plan until age', s.planToAge);
  add('My goals', s.goals);
  add('Instruments I prefer', s.prefer);
  add('Instruments I want to avoid', s.avoid);
  if (num(s.sideIncome) > 0) add('Part-time / other income', `${inr(num(s.sideIncome))}/month${s.sideIncomeToAge ? ` until age ${s.sideIncomeToAge}` : ''}`);
  add('People who depend on me', s.dependents);
  add('Big future expenses', s.bigExpenses);
  if (s.notes && s.notes.trim()) L.push(`- In my own words: ${s.notes.trim()}`);
  return L.length ? L.join('\n') : '(not filled in — use sensible defaults for a low-risk Indian retiree and say what you assumed)';
}

/* ---------- Steps, import/export ---------- */
function go(step) {
  document.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== String(step)));
  document.querySelectorAll('.step').forEach((s) => s.classList.toggle('active', s.dataset.step === String(step)));
  if (String(step) === '5') renderResults();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function bindChrome() {
  document.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => go(b.dataset.goto)));
  document.querySelectorAll('.step').forEach((b) => b.addEventListener('click', () => go(b.dataset.step)));
  $('#btnExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `retirement-plan-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#fileImport').addEventListener('change', async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (!s || s.version !== 1 || !s.basics || !Array.isArray(s.corpus)) throw new Error('Not a Retirement Planner backup');
      s.basics.priceBasis ||= 'today'; s.strategy = { ...defaultStrategy(), ...(s.strategy || {}) }; state = s; save(); init(); toast('Backup loaded');
    } catch (e) { alert(`Could not import: ${e.message}`); }
    ev.target.value = '';
  });
  $('#btnReset').addEventListener('click', () => {
    if (!confirm('Clear everything you entered and load sample values?')) return;
    state = defaultState(); save(); init(); toast('Reset to sample values');
  });
  document.querySelectorAll('input[name="yearView"]').forEach((r) => r.addEventListener('change', renderYearTable));
  $('#calcFold').addEventListener('toggle', () => { if ($('#calcFold').open && lastR) drawCharts(lastR); });
  $('#planStyle').addEventListener('input', (ev) => { state.planStyle = ev.target.value; save(); });
  $('#btnCopyPrompt').addEventListener('click', async () => {
    const p = buildPrompt();
    state.claude = { ...(state.claude || {}), copiedHash: inputsHash() }; save();
    $('#promptFallback').innerHTML = '';
    try { await navigator.clipboard.writeText(p); toast('Prompt copied. Paste it into a new chat on claude.ai'); }
    catch (_) {
      $('#promptFallback').innerHTML = `<p class="hint">Your browser blocked copying. Select all the text below and copy it:</p><textarea rows="10" readonly>${esc(p)}</textarea>`;
      $('#promptFallback textarea').select();
    }
  });
  $('#btnShowReply').addEventListener('click', () => {
    const reply = $('#aiReply').value.trim();
    if (!reply) { toast('Paste Claude\'s reply first'); return; }
    state.claude = { reply, savedAt: new Date().toISOString(), hash: state.claude?.copiedHash || inputsHash() };
    save(); renderReply();
    if (!parseReply(reply)) toast('Shown as plain text — see the note');
    else { toast('Plan ready'); $('#aiReply').value = ''; }
    $('#aiOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#btnClearReply').addEventListener('click', () => {
    if (!state.claude?.reply && !$('#aiReply').value) return;
    if (!confirm('Remove Claude\'s plan from this page?')) return;
    state.claude = null; $('#aiReply').value = ''; save(); renderReply();
  });
  try { localStorage.removeItem('rp_api_key'); } catch (_) { /* old versions stored an API key */ }
}
function init() {
  for (const f of BASIC_FIELDS) { const el = document.getElementById(f); if (el) el.value = state.basics[f]; }
  basicsHint();
  renderCorpus(); renderExp('expM'); renderExp('expY');
  const active = document.querySelector('.step.active')?.dataset.step || '0';
  renderStrategy();
  $('#planStyle').value = state.planStyle || '';
  if (active === '5') renderResults();
}

document.addEventListener('DOMContentLoaded', () => {
  bindBasics(); bindTables(); bindStrategy(); bindChrome(); init();
});

// expose for tests
window.__rp = { project, analyse, recommend, computeTax, parseReply, parseReplyDetailed, buildPrompt, defaultState, get state() { return state; }, set state(s) { state = s; } };

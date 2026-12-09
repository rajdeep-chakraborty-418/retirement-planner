/* Retirement Planner — all data stays in the browser (localStorage). */
'use strict';

const STORE_KEY = 'rp_state_v1';
const KEY_STORE = 'rp_api_key';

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
      surplusTarget: 'c_eqmf',
    },
    corpus: [
      c('c_fd', 'Fixed deposits', 5000000, 6.6, 'interest'),
      c('c_sav', 'Savings account / cash', 500000, 3, 'cash'),
      c('c_eqmf', 'Equity mutual funds', 3000000, 11, 'equity'),
      c('c_hyb', 'Hybrid / balanced advantage fund', 1000000, 9, 'hybrid'),
      c('c_liq', 'Liquid / arbitrage fund', 500000, 6.5, 'debtmf'),
      c('c_gold', 'Gold (SGB / ETF / physical)', 500000, 8, 'gold'),
      c('c_ppf', 'PPF', 1000000, 7.1, 'ppf'),
      c('c_epf', 'EPF / PF', 2000000, 8.25, 'epf'),
      c('c_nps', 'NPS', 1000000, 9, 'nps'),
      c('c_rsu', 'RSU / company stock', 0, 11, 'equity', false),
      c('c_stk', 'Direct stocks', 0, 11, 'equity', false),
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
      if (s && s.version === 1 && s.basics && Array.isArray(s.corpus)) return s;
    }
  } catch (_) { /* storage blocked or corrupt */ }
  return defaultState();
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { /* ignore */ }
  }, 250);
}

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
const BASIC_FIELDS = ['retMonth', 'years', 'age', 'infGeneral', 'infMedical', 'invStepUp', 'taxLimit', 'swr'];
function bindBasics() {
  for (const f of BASIC_FIELDS) {
    const el = document.getElementById(f);
    el.value = state.basics[f];
    el.addEventListener('input', () => {
      state.basics[f] = f === 'retMonth' ? el.value : num(el.value, state.basics[f]);
      save(); basicsHint();
      if (f === 'infGeneral' || f === 'infMedical') { renderExp('expM'); renderExp('expY'); }
    });
  }
  $('#surplusTarget').addEventListener('change', (ev) => { state.basics.surplusTarget = ev.target.value; save(); });
  basicsHint();
}
function timing() {
  const b = state.basics;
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
function project() {
  const b = state.basics;
  const t = timing();
  const gInf = num(b.infGeneral) / 100, mInf = num(b.infMedical) / 100, step = num(b.invStepUp) / 100;
  const limit = num(b.taxLimit, 1200000);
  const assets = state.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded)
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
    return amount - Math.max(0, need); // amount actually withdrawn
  };

  for (let y = 0; y < t.years; y++) {
    const age = t.ageAtRet + y;
    const yrsFromNow = t.yearsToRet + y;
    const expenses = state.expM.filter((x) => x.on).reduce((s, x) => s + num(x.amount) * 12 * Math.pow(1 + expRate(x), yrsFromNow), 0)
      + state.expY.filter((x) => x.on).reduce((s, x) => s + num(x.amount) * Math.pow(1 + expRate(x), yrsFromNow), 0);
    const invItems = [...state.invM.filter((x) => x.on).map((x) => ({ ...x, yearly: num(x.amount) * 12 })),
      ...state.invY.filter((x) => x.on).map((x) => ({ ...x, yearly: num(x.amount) }))]
      .map((x) => ({ ...x, yearly: x.yearly * Math.pow(1 + step, y) }));
    const invPlanned = invItems.reduce((s, x) => s + x.yearly, 0);

    // income from interest-paying assets; EPF accrues (taxable after leaving job)
    let income = 0; const acc = { slab: 0, eq: 0, other: 0 };
    for (const a of assets) {
      if (TYPES[a.type].payout) { const i = a.value * a.r; income += i; acc.slab += i; }
      if (TYPES[a.type].accrueTaxable) { const i = a.value * a.r; a.value += i; a.cost += i; acc.slab += i; }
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

    // planned investments (scaled if income could not fund them all)
    const scale = invPlanned > 0 ? invFunded / invPlanned : 0;
    for (const it of invItems) {
      const a = byId[it.target]; const amt = it.yearly * scale;
      if (a && amt > 0) { a.value += amt; a.cost += amt; }
    }
    // surplus income
    if (surplus > 0) {
      const tgt = byId[b.surplusTarget];
      if (tgt) { tgt.value += surplus; tgt.cost += surplus; }
      else {
        let cash = assets.find((a) => a.type === 'cash');
        if (!cash) { cash = { id: '_cash', name: 'Cash', type: 'cash', value: 0, cost: 0, r: 0.03 }; assets.push(cash); byId._cash = cash; }
        cash.value += surplus; cash.cost += surplus;
      }
    }
    // growth over the year
    for (const a of assets) if (TYPES[a.type].growth) a.value *= 1 + a.r;

    if (unmet > 1 && depleted === null) depleted = y;
    const investable = assets.filter((a) => TYPES[a.type].liquid).reduce((s, a) => s + a.value, 0);
    const property = assets.filter((a) => !TYPES[a.type].liquid).reduce((s, a) => s + a.value, 0);
    const deflator = Math.pow(1 + gInf, yrsFromNow + 1);
    rows.push({
      y, year: t.ry + y + (t.rm > 6 ? 1 : 0), age: Math.round(age), expenses, income, invPlanned, invFunded,
      toSip: invFunded + surplus, swp, tax, taxable, unmet, investable, property, real: investable / deflator,
      equityGain: acc.eq,
    });
  }
  return { rows, depleted, timing: t, startAssets: state.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded) };
}

/* ---------- Recommendations ---------- */
function analyse(res) {
  const b = state.basics; const t = res.timing; const rows = res.rows; const r0 = rows[0];
  const tips = [];
  const add = (level, title, text) => tips.push({ level, title, text });
  const on = state.corpus.filter((c) => c.on && !TYPES[c.type]?.excluded);
  const sumType = (...types) => on.filter((c) => types.includes(c.type)).reduce((s, c) => s + num(c.amount), 0);
  const liquid = on.filter((c) => TYPES[c.type].liquid).reduce((s, c) => s + num(c.amount), 0);
  const property = sumType('property');
  const interestAssets = on.filter((c) => TYPES[c.type].payout);
  const interestAmt = interestAssets.reduce((s, c) => s + num(c.amount), 0);
  const avgRate = interestAmt > 0 ? interestAssets.reduce((s, c) => s + num(c.amount) * num(c.ret), 0) / interestAmt / 100 : 0.066;
  const limit = num(b.taxLimit, 1200000);
  const monthlyExp1 = r0.expenses / 12;
  const swr = num(b.swr, 4) / 100;

  // 1. Will the money last?
  if (res.depleted !== null) {
    const r = rows[res.depleted];
    add('bad', `Money runs short in ${r.year} (age ${r.age})`, `From that year, your liquid investments cannot cover expenses. Cut expenses, delay retirement, add part-time income, or move more money into growth assets early on.`);
  } else {
    const last = rows[rows.length - 1];
    const lvl = last.real >= rows[0].real * 0.5 ? 'good' : 'warn';
    add(lvl, `Your money lasts all ${t.years} years`, `At the end you'd have about ${short(last.investable)} (${short(last.real)} in today's money)${lvl === 'warn' ? ', less than half of today\'s real value — little room for surprises.' : '.'}`);
  }

  // 2. Spending rate
  const rate = liquid > 0 ? r0.expenses / liquid : 1;
  const yrs = Math.max(t.years, 30);
  const target = yrs >= 40 ? Math.min(swr, 0.035) : swr;
  if (rate > target + 0.005) add('warn', `First-year spending is ${(rate * 100).toFixed(1)}% of your liquid corpus`, `For a ${yrs}+ year retirement, about ${(target * 100).toFixed(1)}% is considered sustainable. That would mean year-1 expenses of about ${inr(liquid * target / 12)}/month, or a liquid corpus of about ${short(r0.expenses / target)}.`);
  else add('good', `Spending rate ${(rate * 100).toFixed(1)}% of liquid corpus`, `Within the ~${(target * 100).toFixed(1)}% range usually considered safe for a ${yrs}-year horizon.`);

  // 3. Tax limit
  if (r0.taxable > limit) {
    const excess = r0.taxable - limit * 0.96;
    const move = avgRate > 0 ? excess / avgRate : 0;
    add('bad', `Year-1 taxable income ${short(r0.taxable)} crosses the ${short(limit)} tax-free limit`, `Estimated tax ${inr(r0.tax)}. Crossing the limit by even ₹1 removes the whole rebate. Move about ${short(move)} from FDs/interest assets into mutual funds (taxed only on gains when you withdraw), or hold some FDs in parents' names (60+ get higher rates and their own limit).`);
  } else {
    const room = limit - r0.taxable;
    add(room < 50000 ? 'warn' : 'good', `Year-1 taxable income ${short(r0.taxable)} — under the ${short(limit)} limit`, room < 50000
      ? `Only ${inr(room)} of headroom. Savings interest, dividends or an FD rate rise could push you over. Keep FD interest near ${short(limit * 0.96)}; choose quarterly payout, not cumulative FDs.`
      : `${inr(room)} of headroom. FD capacity at ${(avgRate * 100).toFixed(1)}%: about ${short(limit * 0.96 / avgRate)} while staying tax-free.`);
  }
  const taxedYears = rows.filter((r) => r.tax > 100);
  if (taxedYears.length) add('warn', `Tax is due in ${taxedYears.length} of ${rows.length} years (first: ${taxedYears[0].year})`, `Mostly from FD/EPF interest and fund gains as withdrawals grow. A small tax later is usually better than shrinking investments to avoid it.`);

  // 4. Emergency fund
  const emerg = sumType('cash', 'debtmf');
  const months = monthlyExp1 > 0 ? emerg / monthlyExp1 : 0;
  if (months < 6) add('warn', `Emergency money covers only ${months.toFixed(1)} months`, `Keep at least 6–12 months of expenses (${short(monthlyExp1 * 6)}–${short(monthlyExp1 * 12)}) in a sweep-in FD or liquid/arbitrage fund so you never break an FD or sell equity in a crash.`);
  else add('good', `Emergency money covers ${months.toFixed(0)} months`, `Kept in cash and liquid/debt funds.`);

  // 5. Income vs expenses → SWP start
  const swpStart = rows.find((r) => r.swp > 1);
  if (swpStart) add('warn', `Withdrawals (SWP) start in ${swpStart.year} (age ${swpStart.age})`, `From then, interest no longer covers expenses. Keep each year's SWP under ~4% of the fund's value; if it needs more, trim spending that year.`);
  const underfunded = rows.find((r) => r.invPlanned > 0 && r.invFunded < r.invPlanned - 1);
  if (underfunded) add('warn', `Planned investments can't be fully funded from ${underfunded.year}`, `Rising expenses eat into the money left for SIPs. The plan automatically reduces them rather than withdrawing to reinvest.`);

  // 6. Equity share / inflation protection
  const eqShare = liquid > 0 ? sumType('equity', 'hybrid') / liquid : 0;
  const lo = 0.25, hi = 0.6;
  if (eqShare < lo) add('warn', `Only ${(eqShare * 100).toFixed(0)}% in equity`, `FD income is fixed while prices rise. With a long retirement, 25–50% in equity/hybrid funds is what keeps up with inflation.`);
  else if (eqShare > hi) add('warn', `${(eqShare * 100).toFixed(0)}% in equity`, `High for a low-risk retirement. Keep 2–3 years of expenses outside equity so a crash never forces you to sell.`);
  else add('good', `${(eqShare * 100).toFixed(0)}% in equity/hybrid`, `A balanced mix: FDs give stable income, equity fights inflation.`);

  // 7. Concentration (RSU / single stock)
  const conc = on.filter((c) => /rsu|company|stock|share/i.test(c.name) && c.type === 'equity');
  const concAmt = conc.reduce((s, c) => s + num(c.amount), 0);
  if (liquid > 0 && concAmt / liquid > 0.1) add('warn', `${(concAmt / liquid * 100).toFixed(0)}% sits in RSU / individual stocks`, `Sell and diversify into index or flexi-cap funds — ideally while still salaried so the gains fall in a year you pay tax anyway. Move lump sums in via STP over 6–12 months.`);

  // 8. EPF
  const epf = sumType('epf');
  if (epf > 0) add('warn', `EPF of ${short(epf)}: interest after leaving your job is taxable`, `It keeps earning until 58, but that interest counts toward your ${short(limit)} limit. With 5+ years of continuous service, withdrawal is tax-free — withdraw after 2 months of unemployment and reinvest. With 10+ years of service, keep the EPS scheme certificate for your pension from 58.`);

  // 9. NPS lock
  if (sumType('nps') > 0 && t.ageAtRet < 60) add('good', 'NPS is treated as locked until 60', 'It grows untouched and is only used after age 60 in this projection.');

  // 10. Insurance checks
  const hasHealth = state.expY.some((x) => x.on && num(x.amount) > 0 && /health|mediclaim/i.test(x.name));
  if (!hasHealth) add('bad', 'No health insurance premium in your yearly expenses', 'Medical costs are what break retirement plans. Buy family cover (₹15–25 lakh plus a super top-up) before you leave your job.');
  const hasTerm = state.expY.some((x) => x.on && num(x.amount) > 0 && /term|life/i.test(x.name));
  if (!hasTerm) add('warn', 'No term life insurance listed', 'If anyone depends on you, buy a term plan while you still have salary slips.');

  // 11. Property
  const total = liquid + property;
  if (total > 0 && property / total > 0.5) add('warn', `${(property / total * 100).toFixed(0)}% of your wealth is property`, 'Property is excluded from spending money here. If you plan to sell or rent it, add the rent as an interest-type item.');

  // 12. Bucket structure
  const b1 = r0.expenses * 2;
  const b2 = Math.max(0, Math.min(limit * 0.96 / (avgRate || 0.066), liquid - b1));
  const b3 = Math.max(0, liquid - b1 - b2);
  add('good', 'Suggested 3-bucket structure', `Bucket 1 (2 yrs of expenses, cash/liquid fund): ${short(b1)} · Bucket 2 (FDs/bonds for tax-free income): ${short(b2)} · Bucket 3 (equity/hybrid for growth): ${short(b3)}. Refill Bucket 1 from 2 and 3 every year or two, never during a market crash.`);
  add('good', 'Every April', `Raise the expense budget by ~${b.infGeneral}%, re-check taxable income vs ${short(limit)}, rebalance buckets, and from age 50 shift some equity to safer funds each year.`);
  return tips;
}

/* ---------- Results rendering ---------- */
let charts = {};
let lastResult = null;
function renderResults() {
  const res = project(); lastResult = res;
  const rows = res.rows; const r0 = rows[0]; const last = rows[rows.length - 1];
  const liquid0 = res.startAssets.filter((c) => TYPES[c.type].liquid).reduce((s, c) => s + num(c.amount), 0);
  const k = (label, value, sub, cls = '') => `<div class="kpi ${cls}"><div class="k">${label}</div><div class="v">${value}</div><div class="s">${sub}</div></div>`;
  $('#kpis').innerHTML = [
    k('Liquid corpus at retirement', short(liquid0), `${inr(liquid0)}`),
    k('Expenses, first year', `${short(r0.expenses / 12)}/mo`, `${inr(r0.expenses)} a year at ${r0.year} prices`),
    k('Interest income, first year', `${short(r0.income / 12)}/mo`, `To SIP: ${short(r0.toSip / 12)}/mo`, r0.income >= r0.expenses ? 'good' : 'warn'),
    k('Money lasts', res.depleted === null ? `All ${rows.length} yrs` : `${rows[res.depleted].year}`, res.depleted === null ? `to age ${last.age}` : `runs short at age ${rows[res.depleted].age}`, res.depleted === null ? 'good' : 'bad'),
    k(`Corpus in ${last.year}`, short(last.investable), `${short(last.real)} in today's money`),
    k('Tax, first year', inr(r0.tax), `Taxable income ${short(r0.taxable)}`, r0.tax > 100 ? 'warn' : 'good'),
  ].join('');

  $('#tips').innerHTML = analyse(res).map((t) => `<li class="${t.level === 'good' ? '' : t.level}"><b>${esc(t.title)}</b>${esc(t.text)}</li>`).join('');

  const head = ['Year', 'Age', 'Expenses /mo', 'Income /mo', 'To SIP /mo', 'SWP /yr', 'Tax /yr', 'Taxable income', 'Liquid corpus', "In today's money"];
  const limit = num(state.basics.taxLimit, 1200000);
  $('#tblYears').innerHTML = `<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>
    <td>${r.year}</td><td>${r.age}</td><td>${inr(r.expenses / 12)}</td><td>${inr(r.income / 12)}</td>
    <td>${inr(r.toSip / 12)}</td><td class="${r.swp > 1 ? 'neg' : ''}">${r.swp > 1 ? inr(r.swp) : '—'}</td>
    <td class="${r.tax > 100 ? 'taxed' : ''}">${r.tax > 100 ? inr(r.tax) : '—'}</td>
    <td class="${r.taxable > limit ? 'taxed' : ''}">${short(r.taxable)}</td>
    <td class="${r.unmet > 1 ? 'neg' : ''}">${short(r.investable)}</td><td>${short(r.real)}</td></tr>`).join('')}</tbody>`;

  drawCharts(res);
}
function drawCharts(res) {
  if (typeof Chart === 'undefined') return;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  Chart.defaults.color = dark ? '#9aa3b5' : '#5d6677';
  Chart.defaults.borderColor = dark ? '#2b3240' : '#e3e6ec';
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  const rows = res.rows; const labels = rows.map((r) => r.year);
  const C = { teal: '#1f9e82', blue: '#3b74c4', amber: '#d98a1f', red: '#d0473d', purple: '#7a5cc4', gray: '#8a93a5', gold: '#c9a227' };
  const money = { callback: (v) => short(v) };
  const tt = { callbacks: { label: (c) => `${c.dataset.label}: ${short(c.parsed.y ?? c.parsed)}` } };
  for (const ch of Object.values(charts)) ch.destroy();
  charts = {};
  charts.corpus = new Chart($('#chCorpus'), {
    type: 'line',
    data: { labels, datasets: [
      { label: 'Liquid corpus', data: rows.map((r) => r.investable), borderColor: C.teal, backgroundColor: C.teal + '22', fill: true, tension: .2, pointRadius: 0 },
      { label: "In today's money", data: rows.map((r) => r.real), borderColor: C.blue, borderDash: [5, 4], tension: .2, pointRadius: 0 },
      ...(rows.some((r) => r.property > 0) ? [{ label: 'Property', data: rows.map((r) => r.property), borderColor: C.gray, tension: .2, pointRadius: 0 }] : []),
    ] },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
  charts.flow = new Chart($('#chFlow'), {
    type: 'bar',
    data: { labels, datasets: [
      { label: 'Expenses', data: rows.map((r) => r.expenses), backgroundColor: C.amber },
      { label: 'Interest income', data: rows.map((r) => r.income), backgroundColor: C.teal },
      { label: 'SWP withdrawn', data: rows.map((r) => r.swp), backgroundColor: C.red },
    ] },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
  const groups = {};
  for (const c of res.startAssets) { const g = TYPES[c.type].label.split(' (')[0]; groups[g] = (groups[g] || 0) + num(c.amount); }
  const gEntries = Object.entries(groups).filter(([, v]) => v > 0);
  charts.mix = new Chart($('#chMix'), {
    type: 'doughnut',
    data: { labels: gEntries.map(([g]) => g), datasets: [{ data: gEntries.map(([, v]) => v), backgroundColor: [C.teal, C.blue, C.amber, C.purple, C.gold, C.gray, C.red, '#4fb3c8', '#a06b3b', '#6e8b3d', '#b05c9a'] }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: 'right' }, tooltip: { callbacks: { label: (c) => `${c.label}: ${short(c.parsed)}` } } } },
  });
  const limit = num(state.basics.taxLimit, 1200000);
  charts.tax = new Chart($('#chTax'), {
    type: 'bar',
    data: { labels, datasets: [
      { label: 'Taxable income', data: rows.map((r) => r.taxable), backgroundColor: rows.map((r) => (r.taxable > limit ? C.red : C.teal)) },
      { label: 'Tax-free limit', type: 'line', data: rows.map(() => limit), borderColor: C.gray, borderDash: [6, 4], pointRadius: 0 },
    ] },
    options: { maintainAspectRatio: false, scales: { y: { ticks: money } }, plugins: { tooltip: tt } },
  });
}

/* ---------- Claude ---------- */
function buildPrompt() {
  const res = lastResult || project();
  const t = res.timing; const b = state.basics;
  const lines = (arr, f) => arr.filter((x) => x.on && num(x.amount) > 0).map(f).join('\n') || '(none)';
  const corpus = lines(state.corpus, (c) => `- ${c.name}: ${inr(c.amount)} | expected ${c.ret}%/yr | ${TYPES[c.type].label}`);
  const expM = lines(state.expM, (x) => `- ${x.name}: ${inr(x.amount)}/month (price rise ${x.inf ?? (x.med ? b.infMedical : b.infGeneral)}%)`);
  const expY = lines(state.expY, (x) => `- ${x.name}: ${inr(x.amount)}/year (price rise ${x.inf ?? (x.med ? b.infMedical : b.infGeneral)}%)`);
  const tname = (id) => state.corpus.find((c) => c.id === id)?.name || 'unassigned';
  const invM = lines(state.invM, (x) => `- ${x.name}: ${inr(x.amount)}/month → ${tname(x.target)}`);
  const invY = lines(state.invY, (x) => `- ${x.name}: ${inr(x.amount)}/year → ${tname(x.target)}`);
  const pick = res.rows.filter((r, i) => i < 5 || i % 5 === 4 || i === res.rows.length - 1);
  const table = ['Year | Age | Expenses/mo | Interest income/mo | To SIP/mo | SWP/yr | Tax/yr | Taxable income | Liquid corpus | Real (today ₹)',
    ...pick.map((r) => `${r.year} | ${r.age} | ${inr(r.expenses / 12)} | ${inr(r.income / 12)} | ${inr(r.toSip / 12)} | ${inr(r.swp)} | ${inr(r.tax)} | ${inr(r.taxable)} | ${inr(r.investable)} | ${inr(r.real)}`)].join('\n');
  const tips = analyse(res).map((x) => `- [${x.level}] ${x.title}: ${x.text}`).join('\n');
  const notes = $('#aiNotes').value.trim();
  return `Please build me a complete, practical retirement financial plan (India).

## About me
- Age today: ${b.age}; planned retirement: ${b.retMonth} (in ${t.yearsToRet.toFixed(1)} years, at about age ${Math.round(t.ageAtRet)})
- Projection timeline: ${t.years} years
- Assumptions: general inflation ${b.infGeneral}%, medical inflation ${b.infMedical}%, investment step-up ${b.invStepUp}%/yr, safe withdrawal rate ${b.swr}%
- Tax: new regime; I want to stay within the ${inr(b.taxLimit)} tax-free income limit where sensible.
${notes ? `- My notes: ${notes}\n` : ''}
## Corpus expected at retirement
${corpus}

## Monthly expenses (today's prices)
${expM}

## Yearly expenses (today's prices)
${expY}

## Planned monthly investments after retirement
${invM}

## Planned yearly investments after retirement
${invY}

## Projection from my calculator (selected years)
Method: interest-paying assets pay out income; expenses and planned investments are paid from that income; any shortfall is withdrawn from cash → debt funds → hybrid → equity → gold → PPF → EPF → FD principal (NPS only after 60). Surplus is reinvested.
${table}

## Calculator's rule-based findings
${tips}

## What I want from you
1. A verdict: is this plan safe for the full timeline? Where are the weak points?
2. Exact allocation of my corpus (amounts per instrument) using a bucket strategy, keeping taxable income under the limit where possible.
3. A monthly cash-flow plan for year 1, and the yearly rules I should follow (expense step-up, SIP, when to start SWP, rebalancing).
4. Tax optimisation for India (FD interest vs SWP, EPF, RSU, LTCG harvesting, holding assets in parents' names), with caveats.
5. Inflation protection and a realistic check on my expense categories (anything missing).
6. Insurance and emergency-fund checks.
7. A short action checklist with dates (before retirement, first year, every April).
Use tables where helpful, show numbers in ₹ lakh/crore, and keep it practical. Note where I should confirm with a CA or SEBI-registered adviser.`;
}
const SYSTEM = 'You are a careful Indian personal-finance planning assistant. You are not a licensed adviser; say so once briefly. Base every number on the data provided, show your arithmetic for key figures, state assumptions, and flag rules (tax, interest rates) that may have changed and should be verified. Be direct and practical.';

async function askClaude() {
  const key = $('#apiKey').value.trim();
  const out = $('#aiOut');
  if (!key) { out.innerHTML = '<p class="err">Enter your Anthropic API key first (from console.anthropic.com). Or use “Copy prompt” and paste it into claude.ai.</p>'; return; }
  if ($('#rememberKey').checked) { try { localStorage.setItem(KEY_STORE, key); } catch (_) { /* ignore */ } } else { try { localStorage.removeItem(KEY_STORE); } catch (_) { /* ignore */ } }
  const btn = $('#btnAsk'); btn.disabled = true; btn.textContent = 'Claude is working…';
  out.innerHTML = '<p class="hint">Sending your plan to Claude…</p>';
  let text = '';
  const render = () => {
    const html = typeof marked !== 'undefined' ? marked.parse(text) : `<pre>${esc(text)}</pre>`;
    out.innerHTML = typeof DOMPurify !== 'undefined' ? DOMPurify.sanitize(html) : esc(text);
  };
  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model: $('#model').value, max_tokens: 8000, system: SYSTEM, stream: true, messages: [{ role: 'user', content: buildPrompt() }] }),
    });
    if (!resp.ok) {
      let msg = `${resp.status} ${resp.statusText}`;
      try { const j = await resp.json(); msg = j.error?.message || msg; } catch (_) { /* ignore */ }
      throw new Error(msg);
    }
    const reader = resp.body.getReader(); const dec = new TextDecoder(); let buf = ''; let last = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, idx); buf = buf.slice(idx + 2);
        const dataLine = chunk.split('\n').find((l) => l.startsWith('data:'));
        if (!dataLine) continue;
        let ev; try { ev = JSON.parse(dataLine.slice(5)); } catch (_) { continue; }
        if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') text += ev.delta.text;
        if (ev.type === 'error') throw new Error(ev.error?.message || 'Stream error');
      }
      if (Date.now() - last > 300) { render(); last = Date.now(); }
    }
    render();
    if (!text) out.innerHTML = '<p class="err">Claude returned no text. Try again or pick another model.</p>';
  } catch (err) {
    out.innerHTML = `<p class="err">Could not get a reply: ${esc(err.message)}</p><p class="hint">Check the key and model, or use “Copy prompt” and paste it into claude.ai.</p>`;
  } finally {
    btn.disabled = false; btn.textContent = "Get Claude's plan";
  }
}

/* ---------- Steps, import/export ---------- */
function go(step) {
  document.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== String(step)));
  document.querySelectorAll('.step').forEach((s) => s.classList.toggle('active', s.dataset.step === String(step)));
  if (String(step) === '4') renderResults();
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
      state = s; save(); init(); toast('Backup loaded');
    } catch (e) { alert(`Could not import: ${e.message}`); }
    ev.target.value = '';
  });
  $('#btnReset').addEventListener('click', () => {
    if (!confirm('Clear everything you entered and load sample values?')) return;
    state = defaultState(); save(); init(); toast('Reset to sample values');
  });
  $('#btnAsk').addEventListener('click', askClaude);
  $('#btnCopyPrompt').addEventListener('click', async () => {
    const p = `${SYSTEM}\n\n${buildPrompt()}`;
    try { await navigator.clipboard.writeText(p); toast('Prompt copied — paste it into claude.ai'); }
    catch (_) { $('#aiOut').innerHTML = `<textarea rows="12" readonly>${esc(p)}</textarea>`; }
  });
  try { const k = localStorage.getItem(KEY_STORE); if (k) { $('#apiKey').value = k; $('#rememberKey').checked = true; } } catch (_) { /* ignore */ }
}
function init() {
  for (const f of BASIC_FIELDS) { const el = document.getElementById(f); if (el) el.value = state.basics[f]; }
  basicsHint();
  renderCorpus(); renderExp('expM'); renderExp('expY');
  const active = document.querySelector('.step.active')?.dataset.step || '0';
  if (active === '4') renderResults();
}

document.addEventListener('DOMContentLoaded', () => {
  bindBasics(); bindTables(); bindChrome(); init();
});

// expose for tests
window.__rp = { project, analyse, computeTax, defaultState, get state() { return state; }, set state(s) { state = s; } };

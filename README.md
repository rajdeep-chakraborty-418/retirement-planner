# Retirement Planner

A single-page retirement planning tool for India. Open it and work through six steps:

1. **Basics**: planned retirement month, projection timeline, your age, and the assumptions (inflation, step-up, tax-free limit, safe withdrawal rate).
2. **Corpus**: what you expect to have at retirement, split into FD, cash, mutual funds, gold, PPF, EPF, NPS, RSU/stocks, bonds, POMIS, SCSS, property and more. You can edit, remove and add back any item, or add your own.
3. **Expenses**: monthly and yearly expenses in today's prices. Each item has its own rate of price rise (medical items default to medical inflation).
4. **Investments**: planned monthly and yearly investments after retirement, each assigned to a corpus item.
5. **Strategy**: your risk appetite, equity limit, income target, goals, instruments you prefer or avoid, other income, dependents, big future expenses, and your expectations in your own words. All of it goes into the prompt for Claude.
6. **Your plan**:
   - a year-by-year projection
   - charts
   - an Indian tax check (new regime, the ₹12 lakh rebate limit, LTCG)
   - rule-based recommendations
   - **Claude's full plan**: copy a ready-made prompt, paste it into claude.ai, then paste Claude's reply back. The site shows it as a structured plan: verdict, allocation, cash flow, scenarios, tax, expense check, insurance and checklist.

## Privacy

- Everything you enter, and Claude's pasted reply, is saved only in your browser (`localStorage`). Nothing is uploaded. No API key is needed or stored.
- Use **Export** to download a backup file and **Import** to restore it, for example on another device.

## How the projection works

- Expenses are inflated from today up to each year of retirement.
- Interest-paying assets (FDs, bonds, POMIS, SCSS, savings) pay out income.
- Expenses are paid from that income first. Planned investments are funded from what is left; if there isn't enough, they are reduced.
- Any surplus is reinvested in the asset you choose.
- Any shortfall is withdrawn from your investments in this order: cash → debt funds → hybrid → equity → gold → other → PPF → EPF → FD principal. NPS is used only after age 60.
- Growth assets compound at their expected return. EPF interest after leaving your job is counted as taxable.
- Tax is a new-regime estimate:
  - income-tax slabs, with the 87A rebate up to the limit
  - LTCG on equity at 12.5% above ₹1.25 lakh
  - 12.5% on gold and other gains
  - debt fund gains taxed at slab rates
  - 4% cess
  - marginal relief is not modelled

These are estimates, not financial, tax or legal advice. Confirm with a CA or a SEBI-registered adviser.

## Run locally

Open `index.html` in a browser. No build step is needed. The charts and Markdown rendering load from jsDelivr.

# LoanSaathi — Design Notes

## References inspected (web, 9 Dec 2026) — ≥5 across ≥3 sources
1. **Float / RAM Design Studio** (via godly.website lineage) — https://zenbin.org/p/float-app
   Tabular-editorial finance: warm cream paper, cobalt/indigo trust colour, amber accent, large thin numerals. *Adapted:* cream field + indigo ink + marigold accent, mono numerals. *Not copied:* layout, copy, assets.
2. **Land-book finance gallery** — https://land-book.com/?color=EFFBFC&colorSensitiveness=4.5&industry=finance
   Finance landings (Student Loan Hero, Driva, Happy Money listed): product-first first screen, one clear calculator action. *Adapted:* calculator + verdict on first screen, no marketing detour.
3. **Global Scholar education-loan calculator** — https://globalscholar.co/tools/education-loan-emi-calculator
   Moratorium interest capitalised, year-by-year principal/interest/balance table, prepayment saving, salary-share rule of thumb (≤20% comfortable, 20–35% tight, >35% risky), honest sanction-letter caveats. *Adapted:* same maths model + thresholds, rewritten in Hindi/English mix. *Not copied:* lender comparison, tax, currency features.
4. **AdmitVerse EMI calculator** — https://www.admitverse.com/tools/emi-calculator
   EMI + moratorium + affordability % in one view. *Adapted:* affordability as a verdict with reasons, not just a %.
5. **Indigo Ledger design system (Visily)** — https://www.visily.ai/design-systems/indigo-ledger
   Indigo on near-white, mono for balances, hairline separators, crisp indigo focus ring. *Adapted:* focus rings, tabular mono, restrained depth.
6. **"Extreme UI/UX — Through the Lens of a Calculator" (DEV)** — https://dev.to/padillar210/extreme-uiux-through-the-lens-of-a-calculator-5389
   Warning: cream + serif alone reads as café menu; a calculator needs a product-specific metaphor. *Adapted:* the "balance ka pahaad" (repayment mountain) is the signature — the loan itself, shrinking.

## Background study
Float/Grove-style warm cream editorial fields (soft radial glow, paper grain) rebuilt from LoanSaathi's own palette: cream gradient + marigold glow top-right + indigo wash left + dotted grain. No reference asset used. Contrast kept: indigo text on cream, cream text on indigo verdict/mountain panels.

## Palette (distinct from sibling MVPs)
- Warm cream `#FFF6E8 / #F7EAD2`, paper `#FFFDF7`
- Deep indigo `#23205A`, darkest `#17143F`, soft `#3A3675`
- Marigold `#F2A900 / #FFB81C`
- Semantic only: green `#1D7A4F`, amber `#A86A00`, red `#B23A2E`

## Type & layout fingerprint
Fraunces (display serif) + Inter (UI) + JetBrains Mono (all money). Asymmetric hero: oversized serif question + indigo verdict card + stat grid left; sticky calculator panel with indigo 3D mountain right. Layered: hero → 3 explainers → year table → honest limits → indigo footer. Hindi/English mix labels, calm tone.

## 3D (meaningful, data-bound)
Three.js (CDN 0.160) bars = loan balance at EMI start (marigold) + each year-end (indigo, final green), heights ∝ balance, rebuilt live on every input. Canvas buffer sized from the canvas element itself (`clientWidth/Height` × capped DPR). Pauses off-screen (IntersectionObserver) and on tab hide; `prefers-reduced-motion` → static settled frame, no rotation. Fallback text + full table if Three.js fails to load.

## Motion
Purposeful only: bar height lerp on input change, gentle scene sway that stops when settled, hover states. No decorative animation.

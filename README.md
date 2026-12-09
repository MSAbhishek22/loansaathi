# LoanSaathi — Fix My Itch MVP 2

STEM students ke liye education-loan clarity: loan ka asli kharcha, bina lender ke daave ke.

**Problem (Razorpay Fix My Itch Top-10):** STEM students face education-loan anxiety from unclear costs.

## Kya karta hai
Inputs (sample preloaded): loan amount, interest rate, tenure (saal), moratorium months, expected starting salary, optional monthly prepayment.

Outputs, sab live:
- Har mahine EMI (moratorium interest capitalise karke)
- Moratorium me juda byaaj + EMI shuru hote waqt ka loan
- Kul byaaj (total interest) aur asli kul keemat (true total cost)
- Prepayment se bachat + kitne mahine pehle khatm
- Salary-to-EMI safety verdict reasons ke saath (≤20% safer, 20–35% tight, 35–50% risky, >50% bahut bhaari)
- Saal-dar-saal balance table (principal / byaaj / kul / bacha balance)
- Three.js 3D "balance ka pahaad" — year-by-year bars shrinking live

## Maths model (illustrative)
Moratorium me simple interest, EMI shuru hone par capitalised; reducing-balance EMI; prepayment par EMI same, tenure chhota. Rates lender/course/co-applicant par badalte hain, floating rate badal sakta hai, fees shamil nahi — final numbers sanction letter se milao. Ye loan offer nahi hai.

## Chalao
```bash
cd loansaathi && python3 -m http.server 8000   # phir http://localhost:8000
node --test tests/logic.test.js                              # logic tests
```
Files: `index.html`, `styles.css`, `app.js` (UI + Three.js), `logic.js` (pure maths, browser + Node), `tests/logic.test.js`, `DESIGN_NOTES.md`.

/*
 * Laskee palkansaajan veroprosentit vuodelle 2027 ja kirjoittaa ne tiedostoon
 * src/income-tax.ts. Käyttö: node calculate-tax-brackets.js
 *
 * Oletukset: keskimääräinen kunnallisvero, ei kirkollisveroa, 18-64-vuotias, ei lapsia.
 * Prosentti sisältää verot, sairaanhoitomaksun ja Yle-veron, mutta ei TyEL-,
 * työttömyysvakuutus- eikä päivärahamaksua (ne vain vähennetään tulosta).
 *
 * Lähteet:
 * - Verohallinnon päätös VH/4933/00.01.00/2026 (ennakonpidätysprosenttien laskentaperusteet 2027)
 * - Tuloveroasteikko 2027, laki 1298/2026 (HE 174/2026)
 * - Keskimääräinen kunnallisvero 7,59 %: Veronmaksajain Keskusliitto
 */
const fs = require("fs")
const path = require("path")

const TAX_YEAR = 2027

const STATE_TAX_SCALE = [
  [0, 0.1264],
  [22700, 0.19],
  [33600, 0.3025],
  [41400, 0.3325],
  [53800, 0.375],
]
const MUNICIPAL_TAX = 0.0759
const HEALTH_CARE = 0.0111
const PENSION = 0.073
const UNEMPLOYMENT = 0.0074
const DAILY_ALLOWANCE = 0.0082
const DAILY_ALLOWANCE_LIMIT = 17870

function calculate(salary, churchTax = 0) {
  const pureIncome = Math.max(0, salary - 750) // tulonhankkimisvähennys
  const dailyAllowance =
    salary >= DAILY_ALLOWANCE_LIMIT ? salary * DAILY_ALLOWANCE : 0
  const contributions = salary * (PENSION + UNEMPLOYMENT) + dailyAllowance

  const beforeBasic = Math.max(0, pureIncome - contributions)
  const basicDeduction = Math.min(
    beforeBasic,
    Math.max(0, 4400 - 0.18 * Math.max(0, beforeBasic - 4400))
  )
  const taxable = beforeBasic - basicDeduction

  const stateTax = STATE_TAX_SCALE.reduce((sum, [limit, rate], i) => {
    const next = STATE_TAX_SCALE[i + 1]
    const upper = next ? Math.min(taxable, next[0]) : taxable
    return sum + Math.max(0, upper - limit) * rate
  }, 0)

  // Työtulovähennys
  const workDeduction =
    Math.min(3660, 0.18 * salary) -
    0.02 * Math.max(0, Math.min(pureIncome, 58250) - 38000)

  const tax = Math.max(
    0,
    stateTax +
      taxable * (MUNICIPAL_TAX + HEALTH_CARE + churchTax) -
      workDeduction
  )
  const yle = Math.min(160, 0.025 * Math.max(0, pureIncome - 15150))

  return { tax: tax + yle, contributions }
}

// Verohallinto pyöristää prosentin ylöspäin puolen prosenttiyksikön tarkkuuteen
const percentage = (salary) =>
  salary === 0
    ? 0
    : Math.ceil((calculate(salary).tax / salary) * 200 - 1e-9) / 2

module.exports = { calculate, percentage }

if (require.main === module) {
  const rows = Array.from({ length: 201 }, (_, i) => i * 1000).map(
    (income) =>
      `  { income: ${income}, percentage: ${percentage(income).toFixed(1)} },`
  )
  const now = new Date()
  const updated = [now.getDate(), now.getMonth() + 1, now.getFullYear()].join(
    "."
  )
  fs.writeFileSync(
    path.join(__dirname, "src/income-tax.ts"),
    `export interface ITaxBracket {
  income: number
  percentage: number
}

// Generoitu: node calculate-tax-brackets.js
export const TAX_YEAR = ${TAX_YEAR}
export const TAX_DATA_UPDATED = "${updated}"

export const INCOME_TAX: ITaxBracket[] = [
${rows.join("\n")}
]
`
  )
}

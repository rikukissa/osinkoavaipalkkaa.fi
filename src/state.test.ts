import { getScenarios } from "./scenarios"
import { isValidState } from "./state"

const hasScenarioWithIncome = (
  companyProfitEstimate: number,
  companyNetWorth: number
) =>
  getScenarios(companyProfitEstimate, companyNetWorth).some(
    ({ netIncome }) => netIncome !== 0
  )

test("living expenses do not make a too small company valid (#53)", () => {
  // https://osinkoavaipalkkaa.fi/?l=1999&n=1&p=2
  expect(
    isValidState({
      livingExpenses: 1999,
      companyNetWorth: 1,
      companyProfitEstimate: 2,
    })
  ).toBe(false)
  expect(
    isValidState({
      livingExpenses: 800,
      companyNetWorth: 1300,
      companyProfitEstimate: 0,
    })
  ).toBe(false)
})

test("incomplete state is not valid", () => {
  expect(
    isValidState({ companyNetWorth: 5000, companyProfitEstimate: 5000 })
  ).toBe(false)
})

test("every valid state has at least one scenario with income", () => {
  // Walk the boundary area, where rounding to 1000 € matters most
  for (let total = 2001; total <= 3001; total += 100) {
    for (
      let companyNetWorth = 0;
      companyNetWorth <= total;
      companyNetWorth += 100
    ) {
      const companyProfitEstimate = total - companyNetWorth
      const state = {
        livingExpenses: 1000000,
        companyNetWorth,
        companyProfitEstimate,
      }
      expect(isValidState(state)).toBe(true)
      expect(
        hasScenarioWithIncome(companyProfitEstimate, companyNetWorth)
      ).toBe(true)
    }
  }
}, 30000)

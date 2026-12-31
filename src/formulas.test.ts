import {
  companyTaxesFromDividents,
  getCapitalGainsTaxEuroAmount,
  getCorporateTax,
  getIncomeTaxBracket,
} from "./formulas"

test("Capital gains ", () => {
  expect(getCapitalGainsTaxEuroAmount(12_000)).toEqual(900)
  expect(getCapitalGainsTaxEuroAmount(200000)).toEqual(26000)
  expect(getCapitalGainsTaxEuroAmount(9000)).toEqual(675)
  expect(getCapitalGainsTaxEuroAmount(131000)).toEqual(9935)
})

test("Corporate tax 2027", () => {
  expect(getCorporateTax(100000)).toBeCloseTo(18000)
  expect(getCorporateTax(-1000)).toEqual(0)
  expect(companyTaxesFromDividents(82000)).toBeCloseTo(18000)
})

test("Income tax brackets 2027", () => {
  expect(getIncomeTaxBracket(0).percentage).toEqual(0)
  expect(getIncomeTaxBracket(50000).percentage).toEqual(18.5)
  expect(getIncomeTaxBracket(100000).percentage).toEqual(30)
  expect(getIncomeTaxBracket(500000).percentage).toEqual(36.5)
})

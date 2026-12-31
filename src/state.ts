export const initialState = {
  livingExpenses: 0,
  companyNetWorth: 0,
  companyProfitEstimate: 0,
}

export type State = typeof initialState

/*
 * Scenarios pay out salary and dividends in steps of 1000 € taken from the
 * company's net worth and profit. Living expenses are not money that can be
 * paid out, so they must not count here: with too little money in the company
 * every scenario has zero net income and there is no cheapest option to show.
 * Any combination of net worth and profit above 2000 € always yields at least
 * one scenario with income.
 */
export function isValidState(state: Partial<State>): state is State {
  if (
    !(
      typeof state.companyNetWorth === "number" &&
      typeof state.companyProfitEstimate === "number" &&
      typeof state.livingExpenses === "number"
    )
  ) {
    return false
  }
  const enoughAssetsToGenerateScenarios =
    state.companyNetWorth + state.companyProfitEstimate > 2000
  return enoughAssetsToGenerateScenarios
}

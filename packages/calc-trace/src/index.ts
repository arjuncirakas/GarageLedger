export const PACKAGE_NAME = '@garageledger/calc-trace';

/** Every computed figure must return { value, trace } — never a bare number. */
export type CalcTrace = {
  figureRef: string;
  formulaText: string;
  expr: string;
  inputs: Array<{ name: string; value: string; sourceRef: string }>;
  ruleSetId: string;
  ruleVersion: string;
  legalRef: string;
  rounding: string;
  result: string;
  explanation: string;
};

export type TracedValue<T = string> = {
  value: T;
  trace: CalcTrace;
};

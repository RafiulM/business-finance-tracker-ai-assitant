import * as auth from "./auth";
import * as business from "./business";
import * as expenses from "./expenses";
import * as incomes from "./incomes";
import * as assets from "./assets";

export const schema = {
  ...auth,
  ...business,
  ...expenses,
  ...incomes,
  ...assets,
};

export * from "./auth";
export * from "./business";
export * from "./expenses";
export * from "./incomes";
export * from "./assets";

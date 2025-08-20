import Decimal from "decimal.js";

export interface ValidationError {
  errorCode: number;
  errorMessage: string;
  errorType: string;
  prevent_Edit: boolean;
  prevent_Delete: boolean;
}

export interface CreateOrUpdateResponse {
  id: number;
  validationErrors: ValidationError[];
  message?: string;
  alerts: ValidationError[];
}

export interface IDropdownOptions {
  id: number;
  name: string;
}

export interface IDropdownWithHSNOptions {
  id: number;
  name: string;
  hsnid: number;
  hsnCode: string;
}

export interface IAddDed {
  slNo: number;
  addDedName: string;
  accLedgerID?: number;
  isPercentage: boolean;
  calcMethod?: string;
  flg: string;
  value: number;
  amount: number;
  roundingMethod?: string;
  voucherClassDtlID?: number;
}

export interface VoucherClass {
  voucherClassID: number;
  voucherClassName: string;
  stockTypeName: string;
  defStockTypeID: number;
  active: boolean;
  voucherClassDtl: VoucherClassDtl[];
}

export interface VoucherClassDtl {
  voucherClassDtlID: number;
  accLedgerID: number;
  accLedgerName: string;
  accLedgerGroupID: number;
  seqNo: number;
  calcMethod: string;
  defaultValue: number;
  roundingMethod: string;
  removeZero: boolean;
  isPercentage: boolean;
}

export interface VoucherSetup {
  numbering: string;
}
export interface VoucherSetupType {
  voucherSetupTypeID: number;
  voucherTypeRowNo: number;
  voucherSetupID: number;
  compID: number;
  applicableFrom: string;
  startNo: number;
  periodicity: string;
  prefix: string;
  suffix: string;
}
export interface VoucherSetupTax {
  voucherSetupTaxID: number;
  voucherClassRowNo: number;
  voucherSetupID: number;
  voucherClassID: number;
  voucherClassName: string;
}

export interface TransNoModel {
  finalTransNo: string;
  transNo: number;
  transDate: string;
}

export interface ItemDetail {
  stockTypeID: number;
  stockTypeName: string;
  hsnID: number;
  hsnCode: string;
  uomName: string;
  uomID: number;
  noOfDec: number;
  baseUomName: string;
  baseUomID: number;
  baseNoOfDec: number;
  taxPerc: number;
  netRateApp: string;
  itemDiscPerc: number;
  rate: number;
  stockQty: number;
}

export function Round(value: number, decimals: number = 0): number {
  return new Decimal(value)
    .toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP)
    .toNumber();
}

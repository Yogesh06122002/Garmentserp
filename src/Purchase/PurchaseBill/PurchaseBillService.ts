import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IAddDed,
  ValidationError,
} from "../../shared/shared.models";

export interface IPurchaseBillList {
  brid: number;
  brNo: string;
  brDate: string;
  billNo: string;
  billDate: string;
  partyID: number;
  partyName: string;
  deptID: number;
  deptName: string;
  totalQty: number;
  netAmount: number;
  remarks: string;
}

export interface IPurBillHeader {
  brid: number;
  brNo: string;
  brDate: string;
  partyID: number;
  partyName: string;
  stockTypeID: number;
  stockTypeName: string;
  billNo: string;
  billDate: string;
  panNo: string;
  gstNo: string;
  sacCode: string;
  remarks: string;
  voucherSetupID: number;
  voucherClassID: number;
  totalBillQty: number;
  balanceQty: number;
  grossAmount: number;
  assessableValue: number;
  roundOff: number;
  netAmount: number;
  isOptional: boolean;
  billYarnDtl: IBillYarnDtl[];
  billFabricDtl: IBillFabricDtl[];
  billAccDtl: IBillAccDtl[];
  purBillTax: IAddDed[];
  alerts: ValidationError[];
}

export interface IBillYarnDtl {
  brDtlID: number;
  slNo: number;
  grnNo: string;
  grnid: number;
  partyDCNo: string;
  countID: number;
  countName: string;
  brandID: number;
  brandname: string;
  colourID: number;
  colourName: string;
  sizeID: number;
  sizeName: string;
  hsnid: number;
  hsnCode: string;
  qty: number;
  rate: number;
  grossAmount: number;
  itemDiscPerc: number;
  itemDiscAmt: number;
  expensePerc: number;
  expenseAmount: number;
  assessableValue: number;
  igstPerc: number;
  igstAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  netAmount: number;
  godownID: number;
  godownName: string;
  voucherClassDtlID: number;
}

export interface IBillFabricDtl {
  brDtlID: number;
  slNo: number;
  grnNo: string;
  partyDCNo: string;
  lotNo: number;
  diaName: string;
  fabDesc: string;
  colourName: string;
  sizeID: number;
  sizeName: string;
  hsnCode: string;
  qty: number;
  rate: number;
  grossAmount: number;
  itemDiscPerc: number;
  itemDiscAmt: number;
  expensePerc: number;
  expenseAmount: number;
  assessableValue: number;
  igstPerc: number;
  igstAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  netAmount: number;
  godownID: number;
  godownName: string;
  voucherClassDtlID: number;
}

export interface IBillAccDtl {
  brDtlID: number;
  slNo: number;
  grnNo: string;
  partyDCNo: string;
  accType: string;
  brandName: string;
  accDesc: string;
  colourName: string;
  sizeName: string;
  hsnCode: string;
  qty: number;
  rate: number;
  grossAmount: number;
  itemDiscPerc: number;
  itemDiscAmt: number;
  expensePerc: number;
  expenseAmount: number;
  assessableValue: number;
  igstPerc: number;
  igstAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  netAmount: number;
  godownID: number;
  godownName: string;
  voucherClassDtlID: number;
}

export const PurchaseBillService = {
  getList: (fromDate: string, toDate: string, voucherSetupID: number) => {
    return apiClient.get<IPurchaseBillList[]>(`PurBill/getList`, {
      params: { fromDate, toDate, voucherSetupID },
    });
  },
  createPurchaseBill: (model: IPurBillHeader) =>
    apiClient.post<CreateOrUpdateResponse>(`PurBill`, model),

  updatePurchaseBill: (model: IPurBillHeader, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`PurBill`, model, {
      params: {
        reason,
      },
    }),

  deletePurBill: (brID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(
      `PurBill/${brID}?reason=${reason}`
    ),

  getByID: (Id: number) => apiClient.get(`PurBill/${Id}`),

  getFirstID: (voucherSetupID: number) =>
    apiClient.get<number>(`PurBill/GetFirstID`, {
      params: { voucherSetupID },
    }),

  getLastID: (voucherSetupID: number) =>
    apiClient.get<number>(`PurBill/GetLastID`, {
      params: { voucherSetupID },
    }),

  getPrevoiusID: (brID: number, voucherSetupID: number) =>
    apiClient.get<number>(`PurBill/GetPreviousID`, {
      params: { brID, voucherSetupID },
    }),

  getNextID: (brID: number, voucherSetupID: number) =>
    apiClient.get<number>(`PurBill/GetNextID`, {
      params: { brID, voucherSetupID },
    }),

  downloadBill: async (printBRId: number) =>
    await apiClient.get(`PurBill/DownloadBill?brid=${printBRId}`, {
      responseType: "blob",
    }),
};

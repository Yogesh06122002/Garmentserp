import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  ValidationError,
} from "../../shared/shared.models";

export interface IGRNList {
  grnNo: string;
  grnDate: string;
  partyName: string;
  deliveryAt: string;
  ourRefNo: string;
  remarks: string;
  grnID: number;
}

export interface IGRNHeader {
  grnID: number;
  grnNo: string;
  grnDate: string;
  grnType: string;
  deptID: number;
  deptName: string;
  ledgerID: number;
  ledgerName: string;
  refNo: number;
  poNo: number;
  lotNo: number;
  location: string;
  deliveryAt: string;
  remarks: string;
  alerts: ValidationError[];
  yarnDtl: IYarnDtl[];
  fabricDtl: IFabricDtl[];
  accDtl: IAccDtl[];
}

export interface IYarnDtl {
  grnYarnID: number;
  colourName: string;
  colourID: number;
  countName: string;
  countID: number;
  balBags: number;
  balQty: number;
  recBags: number;
  recQty: number;
  bags?: number;
  qty?: number;
  uomID: number;
  uomName: string;
  rate: number;
}

export interface IFabricDtl {
  grnFabricID: number;
  brandID: number;
  brandName: string;
  styleID: number;
  styleName: string;
  fabricTypeID: number;
  fabricTypeName: string;
  colourName: string;
  colourID: number;
  countName: string;
  countID: number;
  gsm: number;
  gauge: number;
  ll: number;
  diaID: number;
  diaName: string;
  qty: number;
  RQty: number;
  recRolls?: number;
  recQty?: number;
  uomID: number;
  uomName: string;
  rate: number;
}

export interface IAccDtl {
  grnAccID: number;
  accTypeID: number;
  accTypeName: string;
  brandID: number;
  brandName: string;
  accDescID: number;
  accDescName: string;
  colourID: number;
  colourName: string;
  sizeID: number;
  sizeName: string;
  balQty: number;
  recQty: number;
  uomID: number;
  uomName: string;
  rate: number;
}

export interface IGRNBalanceBillSummary {
  selected: boolean;
  grnNo: string;
  grnDate: Date;
  partyDCNo: number;
  orderJobNo: number;
  recdRlsBags: number;
  recdKgs: number;
  mtrsPcs: number;
  grnid: number;
}

export interface IGRNBalanceBillDetail {
  grnNo: string;
  partyDCNo: string;
  stockItemName: string;
  stockItemID: number;
  stockTypeName: string;
  stockTypeID: number;
  hsnCode: string;
  hsnid: number;
  taxPerc: number;
  colourName: string;
  colourID: number;
  godownName: string;
  godownID: number;
  baseQty: number;
  grnQty: number;
  balanceToBillQty: number;
  uomName: string;
  noOfDec: number;
  convFact: number;
  uomID: number;
  baseUomName: string;
  baseNoOfDec: number;
  baseUomID: number;
  grnPrice: number;
  grnid: number;
  grnDtlID: number;
}

export const GRNService = {
  getList: (fromDate: string, toDate: string, voucherSetupID: number) => {
    return apiClient.get<IGRNList[]>(`Grn/GetList`, {
      params: { fromDate, toDate, voucherSetupID },
    });
  },

  createGRN: (model: IGRNHeader) =>
    apiClient.post<CreateOrUpdateResponse>(`Grn`, model),

  updateGRN: (model: IGRNHeader, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`Grn?reason=${reason}`, model),

  deleteGRN: (grnID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Grn/${grnID}?reason=${reason}`),

  getByID: (id: number) => apiClient.get(`Grn/${id}`),

  getFirstID: () => apiClient.get<number>(`Grn/GetFirstID`),

  getLastID: () => apiClient.get<number>(`Grn/GetLastID`),

  getPreviousID: (grnID: number) =>
    apiClient.get<number>(`Grn/GetPreviousID`, {
      params: { grnID },
    }),

  getNextID: (grnID: number) =>
    apiClient.get<number>(`Grn/GetNextID`, {
      params: { grnID },
    }),

  getGRNBalanceSummary: (
    grnDate: string,
    partyID: number,
    excludeBRID: number = 0,
    grnID: number = 0
  ) =>
    apiClient.get<IGRNBalanceBillSummary[]>("GRN/Get_GRNBalanceSummary", {
      params: { grnDate, grnID, partyID, excludeBRID },
    }),

  getGRNBalanceDetail: (
    grnDate: string,
    grnIDs: string,
    excludeBRID: number = 0
  ) =>
    apiClient.get<IGRNBalanceBillDetail[]>("GRN/Get_GRNBalanceDetail", {
      params: { grnDate, grnIDs, excludeBRID },
    }),
};

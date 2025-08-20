import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  ValidationError,
} from "../../shared/shared.models";

export interface IPOList {
  poid: number;
  pono: string;
  poDate: string;
  stockType: string;
  ledgerName: string;
  deliveryAt: string;
  delDueDate: string;
  totalPoQty: number;
  grossAmt: number;
  netAmt: number;
}

export interface IPOList {
  poNo: string;
  poDate: string;
  partyName: string;
  deleveryAt: string;
  delDueDate: string;
  ourRefNo: string;
  remarks: string;
  totalQty: number;
  netAmount: number;
  poID: number;
}

export interface IPOHeader {
  poid: number;
  pono: string;
  poDate: string;
  transNo: number;
  finID: number;
  voucherConfigID: number;
  stockTypeID: number;
  stockType: string;
  ledgerID: number;
  ledgerName: string;
  totalPoQty: number;
  grossAmount: number;
  assessableValue: number;
  roundOff: number;
  netAmount: number;
  isOptional: boolean;
  delDueDate: string;
  deleveryAt: string;
  remarks: string;
  yarnDtl: IYarnDtl[];
  fabricDtl: IFabricDtl[];
  accDtl: IAccDtl[];
  alerts: ValidationError[];
}

export interface IYarnDtl {
  poid: number;
  poYarnID: number;
  colourID: number;
  colourName: string;
  countID: number;
  countName: string;
  hsnid: number;
  hsnCode: string;
  uomId: number;
  uom: string;
  bagWt: number;
  bagCount: number;
  qty: number;
  rate: number;
  grossAmount: number;
  igstPerc: number;
  igstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  netAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
}

export interface IFabricDtl {
  poFabricID: number;
  poid: number;
  brandID: number;
  brandName: string;
  styleID: number;
  styleName: string;
  fabricTypeID: number;
  fabricType: string;
  colourName: string;
  colourID: number;
  countName: string;
  countID: number;
  gsm: number;
  gaugeID: number;
  gaugeName: string;
  uomId: number;
  uom: string;
  ll: number;
  diaID: number;
  diaName: string;
  hsnid: number;
  hsnCode: string;
  qty: number;
  rate: number;
  grossAmount: number;
  igstPerc: number;
  igstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  netAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
}

export interface IAccDtl {
  poAccID: number;
  poid: number;
  accTypeID: number;
  accTypeName: string;
  brandID: number;
  brandName: string;
  accDescID: number;
  accDesc: string;
  colourID: number;
  colourName: string;
  sizeID: number;
  sizeName: string;
  hsnid: number;
  hsnCode: string;
  uomId: number;
  uom: string;
  qty: number;
  rate: number;
  grossAmount: number;
  igstPerc: number;
  igstAmount: number;
  incomePerc: number;
  incomeAmount: number;
  cgstPerc: number;
  cgstAmount: number;
  sgstPerc: number;
  sgstAmount: number;
}

export const POService = {
  getList: (fromDate: string, toDate: string) => {
    return apiClient.get<IPOList[]>(
      `PurchaseOrder/GetList/${fromDate}/${toDate}`
    );
  },

  createOrUpdatePO: (
    model: IPOHeader,
    POID: number,
    reason: string = "Create"
  ) =>
    apiClient.post<CreateOrUpdateResponse>(`PurchaseOrder`, model, {
      params: {
        POID,
        reason,
      },
    }),

  deletePO: (poID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(
      `PurchaseOrder/${poID}?reason=${reason}`
    ),

  getByID: (Id: number) => apiClient.get(`PurchaseOrder/GetByID/${Id}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`PurchaseOrder/Get_FirstPOID`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`PurchaseOrder/Get_LastPOID`),

  getPrevoiusID: (PoID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `PurchaseOrder/Get_PreviousPOID/${PoID}`
    ),

  getNextID: (PoID: number) =>
    apiClient.get<CreateOrUpdateResponse>(`PurchaseOrder/Get_NextPOID/${PoID}`),

  getPONo: () => apiClient.get<string>(`PurchaseOrder/Get_PONO`),
};

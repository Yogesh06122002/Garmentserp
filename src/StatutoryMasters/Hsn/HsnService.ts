import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  ValidationError,
} from "../../shared/shared.models";

export interface IHsnList {
  hsnid: number;
  hsnCode: string;
  hsnDescr: string;
  hsnType: string;
  effectFrom: string;
  gstPerc: number;
}

export interface IHSN {
  hsnCode: string;
  hsnDescr: string;
  hsnType: string;
  hsnid: number;
  hsnTax: IHSNTax[];
  alerts?: ValidationError[];
}

export interface IHSNTax {
  effectFrom: string;
  gstPerc: number;
}

export interface IHSNDropdown {
  hsnCode: string;
  gstPerc: number;
  hsnId: number;
}

export const HSNService = {
  getList: () => apiClient.get<IHsnList[]>(`HSN`),

  createHSN: (model: IHSN) =>
    apiClient.post<CreateOrUpdateResponse>(`HSN`, model),

  updateHSN: (model: IHSN, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`HSN?reason=${reason}`, model),

  deleteHSN: (HSNID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`HSN/${HSNID}`, {
      params: { reason },
    }),

  getByID: (HSNID: number) => apiClient.get(`HSN/${HSNID}`),

  getFirstID: () => apiClient.get<CreateOrUpdateResponse>(`HSN/Get_FirstHSNID`),

  getLastID: () => apiClient.get<CreateOrUpdateResponse>(`HSN/Get_LastHSNID`),

  getPrevID: (HSNID: number) =>
    apiClient.get<CreateOrUpdateResponse>(`HSN/Get_PreviousHSNID`, {
      params: { HSNID },
    }),

  getNextID: (HSNID: number) =>
    apiClient.get<CreateOrUpdateResponse>(`HSN/Get_NextHSNID`, {
      params: { HSNID },
    }),

  getDropdown: (EffectFrom: string) =>
    apiClient.get<IHSNDropdown[]>(`HSN/HSN_Dropdown`, {
      params: { EffectFrom },
    }),
};

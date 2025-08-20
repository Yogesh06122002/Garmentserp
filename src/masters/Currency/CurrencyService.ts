import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ICurrency {
  currencyID: number;
  currency: string;
  symbol: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const CurrencyService = {
  getList: () => apiClient.get<ICurrency[]>(`Currency`),

  createOrUpdateCurrency: (model: ICurrency, reason: string = "") =>
    apiClient.post<CreateOrUpdateResponse>(`Currency`, model, {
      params: {
        reason,
      },
    }),

  deleteCurrency: (CurrencyID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Currency/${CurrencyID}`, {
      params: { reason },
    }),

  getByID: (CurrencyID: number) =>
    apiClient.get(`Currency/${CurrencyID}`, {
      params: { CurrencyID },
    }),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Currency/Get_FirstCurrencyId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Currency/Get_LastCurrencyId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Currency/Get_PreviousCurrencyId/${id}`
    ),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Currency/Get_NextCurrencyId/${id}`),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Currency/Currency_Dropdown?IncludeID=${IncludeID}`
      : "Currency/Currency_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

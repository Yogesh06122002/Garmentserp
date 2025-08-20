import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IPriceListList {
  priceListID: number;
  priceListName: string;
  isActive: boolean;
}

export interface IPriceList {
  priceListName: string;
  defaultPrice: boolean;
  priceListID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const PriceListService = {
  getList: () => apiClient.get<IPriceListList[]>(`PriceList`),

  createPriceList: (model: IPriceList) =>
    apiClient.post<CreateOrUpdateResponse>(`PriceList`, model),

  updatePriceList: (model: IPriceList, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`PriceList?reason=${reason}`, model),

  deletePriceList: (PriceListID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`PriceList/${PriceListID}`, {
      params: { reason },
    }),

  getByID: (PriceListID: number) => apiClient.get(`PriceList/${PriceListID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`PriceList/Get_FirstPriceListId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`PriceList/Get_LastPriceListId`),

  getPrevID: (PriceListID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `PriceList/Get_PreviousPriceListId/${PriceListID}`
    ),

  getNextID: (PriceListID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `PriceList/Get_NextPriceListId/${PriceListID}`
    ),

  getPriceListDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `PriceList/PriceList_Dropdown?IncludeID=${IncludeID}`
      : "PriceList/PriceList_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IGodownList {
  godownID: number;
  locationID: number;
  locationName: string;
  godownName: string;
  alias: string;
  godownType: string;
  address: string;
  ledgerName: string;
  isActive: boolean;
  isDefault: boolean;
}

export interface IGodown {
  godownID: number;
  locationID: number;
  godownName: string;
  alias: string;
  godownType: string;
  address: string;
  ledgerID: number;
  isActive: boolean;
  alerts?: ValidationError[];
  isDefault: boolean;
}

export const GodownService = {
  getList: () => apiClient.get<IGodownList[]>(`Godown`),

  createGodown: (model: IGodown) =>
    apiClient.post<CreateOrUpdateResponse>(`Godown`, model),

  updateGodown: (model: IGodown, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`Godown?reason=${reason}`, model),

  deleteGodown: (GodownID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Godown/${GodownID}`, {
      params: { reason },
    }),

  getByID: (GodownID: number) =>
    apiClient.get(`Godown/${GodownID}`, {
      params: { GodownID },
    }),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Godown/Get_FirstGodownId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Godown/Get_LastGodownId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Godown/Get_PreviousGodownId/${id}`),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Godown/Get_NextGodownId/${id}`),

  getGodownDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Godown/Godown_Dropdown?IncludeID=${IncludeID}`
      : "Godown/Godown_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

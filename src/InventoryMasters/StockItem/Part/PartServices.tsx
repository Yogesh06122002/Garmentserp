import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IPart {
  partName: string;
  partID: number;
  isActive: boolean;
  isFoldingPart: boolean;
  alerts?: ValidationError[];
}

export const PartService = {
  getPart: () => {
    return api.get<IPart[]>("Part");
  },

  getByID: (id: number) => {
    return api.get<IPart>(`Part/${id}`);
  },

  createOrUpdatePart: (data: IPart, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(`Part?reason=${reason}`, data);
  },

  deletePart: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Part/${id}?reason=${reason}`);
  },

  getDropdownData: (includeID?: number) => {
    const url = includeID
      ? `Part/Part_Dropdown?includeID=${includeID}`
      : "Part/Part_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Part/Get_FirstPartID`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Part/Get_LastPartID`),

  getPrevID: (PartID: number) =>
    api.get<CreateOrUpdateResponse>(`Part/Get_PreviousPartID/${PartID}`),

  getNextID: (PartID: number) =>
    api.get<CreateOrUpdateResponse>(`Part/Get_NextPartID/${PartID}`),
};

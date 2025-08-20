import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IUomList {
  uomID: number;
  uom: string;
  uomDescr: string;
  noOfDec: number;
  isActive: boolean;
}

export interface IUom {
  uom: string;
  uomDescr: string;
  uomID: number;
  isActive: boolean;
  noOfDec: number;
  alerts?: ValidationError[];
}

export const UomService = {
  getList: () => apiClient.get<IUomList[]>(`Uom`),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Uom/Uom_Dropdown?IncludeID=${IncludeID}`
      : "Uom/Uom_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },

  createUom: (model: IUom) =>
    apiClient.post<CreateOrUpdateResponse>(`Uom`, model),

  updateUom: (model: IUom, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`Uom?reason=${reason}`, model),

  deleteUom: (id: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Uom`, {
      params: { id, reason },
    }),

  getByID: (UomID: number) => apiClient.get(`Uom/${UomID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Uom/Get_FirstUomId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Uom/Get_LastUomId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Uom/Get_PreviousUomId/${id}`),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Uom/Get_NextUomId/${id}`),
};

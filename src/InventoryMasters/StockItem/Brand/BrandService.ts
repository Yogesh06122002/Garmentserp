import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IBrand {
  brandID: number;
  brandName: string;
  shortName: string;
  fabricDescr: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const BrandService = {
  addBrand: (data: IBrand) => {
    return api.post<CreateOrUpdateResponse>("Brand", data);
  },

  getBrand: () => {
    return api.get<IBrand[]>("Brand");
  },

  getByID: (id: number) => {
    return api.get<IBrand>(`Brand/${id}`);
  },

  updateBrand: (data: IBrand, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Brand?reason=${reason}`, data);
  },

  deleteBrand: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Brand/${id}?reason=${reason}`);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Brand/Get_FirstBrandId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Brand/Get_LastBrandId`),

  getPrevID: (BrandID: number) =>
    api.get<CreateOrUpdateResponse>(`Brand/Get_PreviousBrandId/${BrandID}`),

  getNextID: (BrandID: number) =>
    api.get<CreateOrUpdateResponse>(`Brand/Get_NextBrandId/${BrandID}`),

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Brand/Brand_Dropdown?IncludeID=${IncludeID}`
      : "Brand/Brand_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },
};

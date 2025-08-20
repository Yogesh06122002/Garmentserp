import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IBrandGroup {
  brandGroupID: number;
  brandGroupName: string;
  isActive: boolean;
  alerts?: ValidationError[];
  brandGroupDtl: IBrandGroupDtl[];
}

export interface IBrandGroupList {
  brandGroupID: number;
  brandGroupName: string;
}

export interface IBrandGroupDtl {
  brandStyle: string;
  selected: boolean;
}

export const BrandGroupService = {
  addBrandGroup: (data: IBrandGroup) => {
    return api.post<CreateOrUpdateResponse>("BrandGroup", data);
  },

  getBrandGroup:  () => {
    return api.get<IBrandGroupList[]>("BrandGroup");
  },

  getByID:  (id: number) => {
    return api.get<IBrandGroup>(`BrandGroup/${id}`);
  },

  updateBrandGroup:  (data: IBrandGroup, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`BrandGroup?reason=${reason}`, data);
  },

  deleteBrandGroup:  (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `BrandGroup/${id}?reason=${reason}`
    );
  },

  getFirstID: (id: number) =>
    api.get<CreateOrUpdateResponse>(`BrandGroup/Get_FirstBrandGroupId/${id}`),

  getLastID: (id: number) =>
    api.get<CreateOrUpdateResponse>(`BrandGroup/Get_LastBrandGroupId/${id}`),

  getPrevID: (id: number) =>
    api.get<CreateOrUpdateResponse>(
      `BrandGroup/Get_PreviousBrandGroupId/${id}`
    ),

  getNextID: (id: number) =>
    api.get<CreateOrUpdateResponse>(`BrandGroup/Get_NextBrandGroupId/${id}`),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `BrandGroup/BrandGroup_Dropdown?IncludeID=${IncludeID}`
      : "BrandGroup/BrandGroup_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getDetail: () => api.get<IBrandGroupDtl[]>(`BrandGroup/Get_BrandGroupDtl`),
};

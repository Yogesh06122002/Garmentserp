import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IDistrictList {
  districtID: number;
  districtName: string;
  shortName: string;
  stateName: string;
  isActive: boolean;
}

export interface IDistrict {
  districtName: string;
  shortName: string;
  stateName: string;
  stateID: number;
  districtID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const districtService = {
  addDistrict: (data: IDistrict) => {
    return api.post<CreateOrUpdateResponse>("District", data);
  },
  getDistricts: () => {
    return api.get<IDistrictList[]>("District");
  },
  getDistrictById: (id: number) => {
    return api.get<IDistrict>(`District/${id}`);
  },
  updateDistrict: (data: IDistrict, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`District?reason=${reason}`, data);
  },
  deleteDistrict: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `District/${id}?reason=${reason}`
    );
  },
  getFirstDistrict: () => {
    return api.get<CreateOrUpdateResponse>(`District/Get_FirstDistrictId`);
  },
  getLastDistrict: () => {
    return api.get<CreateOrUpdateResponse>(`District/Get_LastDistrictId`);
  },
  getPrevDistrict: (id: number) => {
    return api.get<CreateOrUpdateResponse>(
      `District/Get_PreviousDistrictId/${id}`
    );
  },
  getNextDistrict: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`District/Get_NextDistrictId/${id}`);
  },
  getDropdownData: (stateID?: number) => {
    const url = stateID
      ? `District/District_Dropdown?stateID=${stateID}`
      : `District/District_Dropdown`;
    return api.get<IDropdownOptions[]>(url);
  },
};

import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ISizeGroupList {
  sizeGrpId: number;
  sizeGrpName: string;
  isActive: boolean;
}

export interface ISizeGroup {
  sizeGrpID: number;
  sizeGrpName: string;
  isActive: boolean;
  sizeDetails: ISizeGrpDtl[];
  alerts: ValidationError[];
}

export interface ISizeGrpDtl {
  sizeGrpDtlID: number;
  sizeID: number;
  sizeName: string;
}

export const SizeGroupService = {
  getList: () => apiClient.get<ISizeGroupList[]>(`SizeGroup`),

  createOrUpdateSizeGroup: (model: ISizeGroup, reason: string = "test") =>
    apiClient.post<CreateOrUpdateResponse>(`SizeGroup?reason=${reason}`, model),

  deleteSizeGroup: (SizeGroupID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`SizeGroup/${SizeGroupID}`, {
      params: { reason },
    }),

  getByID: (SizeGroupID: number) => apiClient.get(`SizeGroup/${SizeGroupID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`SizeGroup/Get_FirstSizeGroupId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`SizeGroup/Get_LastSizeGroupId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `SizeGroup/Get_PreviousSizeGroupId/${id}`
    ),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `SizeGroup/Get_NextSizeGroupId/${id}`
    ),

  getDropdownData: (IncludeID?: number, SelectedID: string = '0') => {
    return apiClient.get<IDropdownOptions[]>(`SizeGroup/SizeGroup_Dropdown`, {
      params: {
        IncludeID,
        SelectedID,
      },
    });
  },
};

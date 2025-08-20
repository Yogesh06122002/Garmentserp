import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownWithHSNOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IFabricType {
  fabricTypeName: string;
  fabricTypeID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const FabricTypeService = {
  addFabricType: (data: IFabricType) => {
    return api.post<CreateOrUpdateResponse>("FabricType", data);
  },

  getFabricType: () => {
    return api.get<IFabricType[]>("FabricType");
  },

  getByID: (id: number) => {
    return api.get<IFabricType>(`FabricType/${id}`);
  },

  updateFabricType: (data: IFabricType, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`FabricType?reason=${reason}`, data);
  },

  deleteFabricType: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `FabricType/${id}?reason=${reason}`
    );
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `FabricType/FabricType_Dropdown?IncludeID=${IncludeID}`
      : "FabricType/FabricType_Dropdown";
    return api.get<IDropdownWithHSNOptions[]>(url);
  },

  getFirstID: () =>
    api.get<CreateOrUpdateResponse>(`FabricType/Get_FirstFabricTypeId`),

  getLastID: () =>
    api.get<CreateOrUpdateResponse>(`FabricType/Get_LastFabricTypeId`),

  getPrevID: (FabricTypeID: number) =>
    api.get<CreateOrUpdateResponse>(
      `FabricType/Get_PreviousFabricTypeId/${FabricTypeID}`
    ),

  getNextID: (FabricTypeID: number) =>
    api.get<CreateOrUpdateResponse>(
      `FabricType/Get_NextFabricTypeId/${FabricTypeID}`
    ),
};

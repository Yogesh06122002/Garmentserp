import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IAccDesc {
  descID: number;
  accDescName: string;
  acctypeDescList: IDescDtl[];
  alerts?: ValidationError[];
}

export interface IDescDtl {
  accDescID: number;
  accDescName: string;
  accTypeID: number;
  accTypeName: string;
  selected: boolean;
}

export interface IAccDescList {
  accDescID: number;
  accDescName: string;
}

export const AccDescService = {
  getDescription: () => {
    return api.get<IAccDescList[]>("AccTypeDesc");
  },

  getByID: (id: number) => {
    return api.get<IAccDesc>(`AccTypeDesc/${id}`);
  },

  createOrUpdateDescription: (data: IAccDesc, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(
      `AccTypeDesc?reason=${reason}`,
      data
    );
  },

  deleteDescription: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `AccTypeDesc/${id}?reason=${reason}`
    );
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `AccTypeDesc/AccessoryTypeDesc_Dropdown?IncludeID=${IncludeID}`
      : "AccTypeDesc/AccessoryTypeDesc_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () =>
    api.get<CreateOrUpdateResponse>(`AccTypeDesc/Get_FirstAccTypeDescID`),

  getLastID: () =>
    api.get<CreateOrUpdateResponse>(`AccTypeDesc/Get_LastAccTypeDescID`),

  getPrevID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(
      `AccTypeDesc/Get_PreviousAccTypeDescID/${CountID}`
    ),

  getNextID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(
      `AccTypeDesc/Get_NextAccTypeDescID/${CountID}`
    ),
};

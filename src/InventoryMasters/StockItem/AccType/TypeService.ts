import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IAccType {
  accessoryTypeID: number;
  accessoryTypeName: string;
  uomID: number;
  uomName: string;
  sizeWiseReqd: boolean;
  brandWiseReqd: boolean;
  colorwiseReqd: boolean;
  consumables: boolean;
  invoiceDesc: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export interface ITypeList {
  accessoryTypeID: number;
  accessoryTypeName: string;
  uomName: string;
  invoiceDesc: string;
  isActive: boolean;
}

export const AccTypeService = {
  getType: () => {
    return api.get<IAccType[]>("AccessortyType");
  },

  getByID: (id: number) => {
    return api.get<IAccType>(`AccessortyType/${id}`);
  },

  createOrUpdateType: (data: IAccType, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(
      `AccessortyType?reason=${reason}`,
      data
    );
  },

  deleteType: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `AccessortyType/${id}?reason=${reason}`
    );
  },

  getDropdownData: (includedID?: number) => {
    const url = includedID
      ? `AccessortyType/AccessorydropDown?includedID =${includedID}`
      : "AccessortyType/AccessorydropDown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () =>
    api.get<CreateOrUpdateResponse>(`AccessortyType/First_AccessoryTypeID`),

  getLastID: () =>
    api.get<CreateOrUpdateResponse>(`AccessortyType/Last_AccessoryTypeID`),

  getPrevID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(
      `AccessortyType/Get_PreviousAccessoryTypeID/${CountID}`
    ),

  getNextID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(
      `AccessortyType/Get_NextAccessoryTypeID/${CountID}`
    ),
};

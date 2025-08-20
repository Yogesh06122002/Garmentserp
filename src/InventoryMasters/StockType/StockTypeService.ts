import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IStockTypeList {
  stockTypeID: number;
  stockType: string;
  uomID: number;
  uom: string;
  under: string;
  isActive: boolean;
}

export interface IStockType {
  stockTypeID: number;
  stockType: string;
  uomID: number;
  under: string;
  isActive: boolean;
  stockTypeParamAdd: IStockTypeParamsAdd[];
  alerts?: ValidationError[];
}

export interface IStockTypeParamsAdd {
  stockTypeID: number;
  paramID: number;
  defParamID: number;
  defParamName: string;
  seqNo: number;
  isRequired: boolean;
  isSelected: boolean;
}

export const StockTypeService = {
  getList: () => apiClient.get<IStockTypeList[]>(`StockType`),

  createStockType: (model: IStockType) =>
    apiClient.post<CreateOrUpdateResponse>(`StockType`, model),

  UpdateStockType: (model: IStockType, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`StockType?reason=${reason}`, model),

  deleteStockType: (stockTypeID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`StockType/${stockTypeID}`, {
      params: { reason },
    }),

  getByID: (stockTypeID: number) => apiClient.get(`StockType/${stockTypeID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`StockType/Get_FirstStockTypeId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`StockType/Get_LastStockTypeId`),

  getPrevID: (stockTypeID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `StockType/Get_PreviousStockTypeId/${stockTypeID}`
    ),

  getNextID: (stockTypeID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `StockType/Get_NextStockTypeId/${stockTypeID}`
    ),

  getStockTypeDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `StockType/StockType_Dropdown?IncludeID=${IncludeID}`
      : "StockType/StockType_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },

  getParams: () =>
    apiClient.get<IDropdownOptions[]>(`StockType/Get_DefStockTypeParamList`),

  getUnderParams: (under: string = "Yarn") =>
    apiClient.get<IStockTypeParamsAdd[]>(`StockType/Get_Under?Under=${under}`),

  getStockTypeDtlByID: (StockTypeID: number) =>
    apiClient.get<IStockTypeList>(
      `StockType/Get_StockTypeDtlByID/${StockTypeID}`
    ),
};

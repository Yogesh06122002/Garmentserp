import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IPriceListDetailList {
  priceListHeaderID: number;
  applicableFrom: string;
  priceListName: string;
}

export interface IPriceListDetail {
  priceListSizeGrpDtlID: number;
  priceListID: number;
  applicableFrom: string;
  isActive: boolean;
  alerts?: ValidationError[];
  priceListDetailDtl: IPriceListDetailDtl[];
}

export interface IPriceListDetailDtl {
  brandName: string;
  styleName: string;
  sizeGroup: string;
  sizeName: string;
  colourName: string;
  designName: string;
  rate: number;
  lastRate: number;
  lastDate: string;
}

export const PriceListDetailService = {
  getPriceListDetail: async () => {
    return api.get<IPriceListDetailList[]>("PriceListDetail");
  },

  getByID: async (id: number) => {
    return api.get<IPriceListDetail>(`PriceListDetail/${id}`);
  },

  CreateOrUpdatePriceListDetail: async (
    data: IPriceListDetail,
    reason: string
  ) => {
    return api.put<CreateOrUpdateResponse>(
      `PriceListDetail?reason=${reason}`,
      data
    );
  },

  deletePriceListDetail: async (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `PriceListDetail/${id}?reason=${reason}`
    );
  },

  getFirstID: (id: number) =>
    api.get<CreateOrUpdateResponse>(
      `PriceListDetail/Get_FirstPriceListSizeGrpDtlID/${id}`
    ),

  getLastID: (id: number) =>
    api.get<CreateOrUpdateResponse>(
      `PriceListDetail/Get_LastPriceListSizeGrpDtlID/${id}`
    ),

  getPrevID: (id: number) =>
    api.get<CreateOrUpdateResponse>(
      `PriceListDetail/Get_PreviousPriceListSizeGrpDtlID/${id}`
    ),

  getNextID: (id: number) =>
    api.get<CreateOrUpdateResponse>(
      `PriceListDetail/Get_NextPriceListSizeGrpDtlID/${id}`
    ),

  getDropdownData: async () => {
    return api.get<IDropdownOptions[]>(
      "PriceListDetail/PriceListDetail_Dropdown"
    );
  },

  getDetail: (applicableFrom: string, PriceListID: number) =>
    api.get<IPriceListDetailDtl[]>(`PriceListDetail/Get_PriceListDetailDtl`, {
      params: {
        PriceListID,
        applicableFrom,
      },
    }),
};

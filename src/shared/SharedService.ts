import apiClient from "../apiClient";
import { TransNoModel, ItemDetail, VoucherClass } from "./shared.models";

export const SharedService = {
  getTransNo: (voucherSetupID: number, date: string) =>
    apiClient.get<TransNoModel>(
      `Shared/Get_TransNo?voucherSetupID=${voucherSetupID}&date=${date}`
    ),

  getVoucherClassById: (id: number) =>
    apiClient.get<VoucherClass>(`Shared/Get_VoucherClass?voucherClassID=${id}`),

  getItemDetail: (
    compID: number,
    stockItemID: number,
    priceListID: number,
    date: string,
    partyID: number = 0
  ) =>
    apiClient.get<ItemDetail>(`Shared/Get_ItemDetail`, {
      params: { compID, stockItemID, priceListID, date, partyID },
    }),
};

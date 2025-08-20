import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  ValidationError,
} from "../../shared/shared.models";

export interface IBuyerGroup {
  id: number;
  buyerGrpID: number;
  buyerGrpName: string;
  ledgerID: number;
  ledgerName: string;
  alerts: ValidationError[];
}

export const BuyerGroupService = {
  getByID: (BuyerGroupID: number) =>
    apiClient.get<IBuyerGroup[]>(`BuyerGroup/${BuyerGroupID}`),

  createOrUpdateBuyerGroup: (model: IBuyerGroup[]) =>
    apiClient.post<CreateOrUpdateResponse>(`BuyerGroup`, model),

  deleteBuyerGroup: (BuyerGroupID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(
      `BuyerGroup/delete-by-groupid/${BuyerGroupID}`,
      {
        params: { reason },
      }
    ),

  deleteBuyerGrpRow: (id: number) =>
    apiClient.delete<CreateOrUpdateResponse>(`BuyerGroup/By-group-Id/${id}`),
};

import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IAccLedgerList {
  accLedgerID: number;
  accLedgerName: string;
  taxType: string;
  grpCompID: number;
  isActive: boolean;
}

export interface IAccLedger {
  accLedgerID: number;
  accLedgerName: string;
  taxType: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const AccLedgerService = {
  getList: () => apiClient.get<IAccLedgerList[]>(`AccLedger`),

  getAccLedgerDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `AccLedger/Get_DropdownList?IncludeID=${IncludeID}`
      : "AccLedger/Get_DropdownList";
    return apiClient.get<IDropdownOptions[]>(url);
  },
  createOrUpdateAccLedger: (model: IAccLedger, reason: string = "") =>
    apiClient.post<CreateOrUpdateResponse>(`AccLedger?reason=${reason}`, model),

  deleteAccLedger: (AccLedgerID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`AccLedger/${AccLedgerID}`, {
      params: { reason },
    }),

  getByID: (AccLedgerID: number) => apiClient.get(`AccLedger/${AccLedgerID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`AccLedger/Get_FirstAccLedgerID`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`AccLedger/Get_LastAccLedgerID`),

  getPrevID: (AccLedgerID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `AccLedger/Get_PreviousAccLedgerID/${AccLedgerID}`
    ),

  getNextID: (AccLedgerID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `AccLedger/Get_NextAccLedgerID/${AccLedgerID}`
    ),
};

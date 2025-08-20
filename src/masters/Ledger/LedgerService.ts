import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ILedgerList {
  ledgerID: number;
  ledgerName: string;
  agentID: number;
  agentName: string;
  alias: string;
  ledgerType: string;
  address: string;
  countryName: string;
  stateName: string;
  districtName: string;
  cityName: string;
  mobileNo: string;
  isActive: boolean;
}
export interface ILedger {
  ledgerID: number;
  ledgerName: string;
  alias: string;
  ledgerType: string;
  address: string;
  countryID: number;
  stateID: number;
  districtID: number;
  cityName: string;
  pincode: string;
  mobileNo: string;
  contactNo: string;
  contactPerson: string;
  email: string;
  gstNo: string;
  panNo: string;
  compLinkID: number;
  isActive: boolean;
  alerts?: ValidationError[];
  agentID: number;
  ledgerProcess: ILedgerProcess[];
  ledgerTransport: ILedgerTransport[];
}

export interface ILedgerProcess {
  ledgerProcessID: number;
  processID: number;
  processName: string;
  ledgerID: number;
  selected: boolean;
  billable: boolean;
  alerts: ValidationError[];
}

export interface ILedgerTransport {
  ledgerTransportID: number;
  transportID: number;
  transportName: string;
  companyName: string;
  compID: number;
  ledgerID: number;
  alerts: ValidationError[];
}

export const LedgerService = {
  getList: (CompID?: number) => {
    return apiClient.get<ILedgerList[]>(`Ledger?CompID=${CompID}`);
  },

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Ledger/Ledger_Dropdown?IncludeID=${IncludeID}`
      : `Ledger/Ledger_Dropdown`;
    return apiClient.get<IDropdownOptions[]>(url);
  },

  getByID: (ledgerID: number) => apiClient.get<ILedger>(`Ledger/${ledgerID}`),

  createLedger: (model: ILedger) =>
    apiClient.post<CreateOrUpdateResponse>(`Ledger`, model),

  updateLedger: (model: ILedger, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`Ledger?reason=${reason}`, model),

  deleteLedger: (LedgerID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Ledger/${LedgerID}`, {
      params: { reason },
    }),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Ledger/Get_FirstLedgerId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Ledger/Get_LastLedgerId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Ledger/Get_PreviousLedgerId/${id}`),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Ledger/Get_NextLedgerId/${id}`),
};

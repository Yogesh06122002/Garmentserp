import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IProcessList {
  processID: number;
  processName: string;
  shortName: string;
  receiptStockType: string;
  issueStockType: string;
  rateFor: string;
  billFor: string;
  sacCode: number;
  isActive: true;
}

export interface IProcess {
  processID: number;
  processName: string;
  shortName: string;
  issueStockTypeID: number;
  receiptStockTypeID: number;
  inHouseProcess: boolean;
  foldingDelevery: boolean;
  rateFor: string;
  finishedProcess: boolean;
  accessableDelevery: boolean;
  sacCodeId: number;
  billFor: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const ProcessService = {
  getList: () => apiClient.get<IProcessList[]>(`Process`),

  CreateOrUpdateProcess: (model: IProcess, reason: string = "") =>
    apiClient.post<CreateOrUpdateResponse>(`Process?reason=${reason}`, model),

  deleteProcess: (ProcessID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Process/${ProcessID}`, {
      params: { reason },
    }),

  getByID: (ProcessID: number) => apiClient.get(`Process/${ProcessID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Process/Get_FirstProcessId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Process/Get_LastProcessId`),

  getPrevID: (ProcessID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Process/Get_PreviousProcessId/${ProcessID}`
    ),

  getNextID: (ProcessID: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Process/Get_NextProcessId/${ProcessID}`
    ),

  getProcessDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Process/Process_Dropdown?IncludeID=${IncludeID}`
      : "Process/Process_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

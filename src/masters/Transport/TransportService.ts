import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ITransportList {
  transportID: number;
  transportName: string;
  gstNo: string;
  isActive: boolean;
}

export interface ITransport {
  transportID: number;
  transportName: string;
  gstNo: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const TransportService = {
  getList: () => apiClient.get<ITransportList[]>(`Transport`),

  createOrUpdateTransport: (model: ITransport, reason: string = "") =>
    apiClient.post<CreateOrUpdateResponse>(`Transport?reason=${reason}`, model),

  deleteTransport: (TransportID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Transport/${TransportID}`, {
      params: { reason },
    }),

  getByID: (TransportID: number) =>
    apiClient.get(`Transport/${TransportID}`, {
      params: { TransportID },
    }),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Transport/Get_FirstTransportID`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Transport/Get_LastTransportID`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Transport/Get_PreviousTransportID/${id}`
    ),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Transport/Get_NextTransportID/${id}`
    ),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Transport/Transport_Dropdown?IncludeID=${IncludeID}`
      : "Transport/Transport_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

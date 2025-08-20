import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IAgentList {
  agentID: number;
  agentName: string;
  contactNo: string;
  panNo: string;
  countryName: string;
  stateName: string;
  districtName: string;
  isActive: boolean;
}

export interface IAgent {
  agentID: number;
  agentName: string;
  isActive: boolean;
  address: string;
  contactNo: string;
  panNo: string;
  email: string;
  comissionPerc: number;
  countryID: number;
  stateID: number;
  districtID: number;
  city: string;
  incentiveApplicable: boolean;
  alerts?: ValidationError[];
}

export const AgentService = {
  getList: () => {
    return apiClient.get<IAgentList[]>(`Agent`);
  },

  createOrUpdateAgent: (model: IAgent, reason: string = "") =>
    apiClient.post<CreateOrUpdateResponse>(`Agent?reason=${reason}`, model),

  deleteAgent: (AgentID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Agent/${AgentID}`, {
      params: { reason },
    }),

  getByID: (AgentID: number) => apiClient.get(`Agent/${AgentID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Agent/Get_FirstAgentID`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Agent/Get_LastAgentID`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Agent/Get_PreviousAgentID/${id}`),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Agent/Get_NextAgentID/${id}`),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `Agent/Agent_Dropdown?IncludeID=${IncludeID}`
      : "Agent/Agent_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

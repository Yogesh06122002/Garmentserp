import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IStateList {
  stateID: number;
  stateName: string;
  shortName: string;
  stateCode: number;
  countryName: string;
  isActive: boolean;
}

export interface IState {
  stateID: number;
  stateName: string;
  shortName: string;
  stateCode: number;
  countryID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const stateService = {
  addState: (data: IState) => {
    return api.post<CreateOrUpdateResponse>("State", data);
  },

  getStates: () => {
    return api.get<IStateList[]>("State");
  },

  getStateById: (id: number) => {
    return api.get<IState>(`State/${id}`);
  },

  updateState: (data: IState, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`State?reason=${reason}`, data);
  },
  deleteState: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`State/${id}?reason=${reason}`);
  },
  getFirstState: () => {
    return api.get<CreateOrUpdateResponse>(`State/Get_FirstStateId`);
  },
  getLastState: () => {
    return api.get<CreateOrUpdateResponse>(`State/Get_LastStateId`);
  },
  getPrevState: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`State/Get_PreviousStateId/${id}`);
  },
  getNextState: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`State/Get_NextStateId/${id}`);
  },
  getDropdownData: (countryID?: number) => {
    const url = countryID
      ? `State/State_Dropdown?countryId=${countryID}`
      : "State/State_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },
};

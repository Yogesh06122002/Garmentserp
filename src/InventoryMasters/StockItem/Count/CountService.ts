import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownWithHSNOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface ICount {
  countID: number;
  countName: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const CountService = {
  getList: () => api.get<ICount[]>("Count"),
  addCount: (data: ICount) => {
    return api.post<CreateOrUpdateResponse>("Count", data);
  },

  getCount: () => {
    return api.get<ICount[]>("Count");
  },

  getByID: (id: number) => {
    return api.get<ICount>(`Count/${id}`);
  },

  updateCount: (data: ICount, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Count?reason=${reason}`, data);
  },

  deleteCount: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Count/${id}?reason=${reason}`);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Count/Get_FirstCountId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Count/Get_LastCountId`),

  getPrevID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(`Count/Get_PreviousCountId/${CountID}`),

  getNextID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(`Count/Get_NextCountId/${CountID}`),

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Count/Count_Dropdown?IncludeID=${IncludeID}`
      : "Count/Count_Dropdown";
    return api.get<IDropdownWithHSNOptions[]>(url);
  },
};

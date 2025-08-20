import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IDia {
  diaName: string;
  diaID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const DiaService = {
  addDia: (data: IDia) => {
    return api.post<CreateOrUpdateResponse>("Dia", data);
  },

  getDia: () => {
    return api.get<IDia[]>("Dia");
  },

  getByID: (id: number) => {
    return api.get<IDia>(`Dia/${id}`);
  },

  updateDia: (data: IDia, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Dia?reason=${reason}`, data);
  },

  deleteDia: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Dia/${id}?reason=${reason}`);
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Dia/Dia_Dropdown?IncludeID=${IncludeID}`
      : "Dia/Dia_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Dia/Get_FirstDiaId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Dia/Get_LastDiaId`),

  getPrevID: (DiaID: number) =>
    api.get<CreateOrUpdateResponse>(`Dia/Get_PreviousDiaId/${DiaID}`),

  getNextID: (DiaID: number) =>
    api.get<CreateOrUpdateResponse>(`Dia/Get_NextDiaId/${DiaID}`),
};

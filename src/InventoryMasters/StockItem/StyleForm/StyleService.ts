import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IStyle {
  styleID: number;
  styleName: string;
  styleDescr: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const StyleService = {
  addStyle: (data: IStyle) => {
    return api.post<CreateOrUpdateResponse>("Style", data);
  },

  getStyle: async () => {
    return api.get<IStyle[]>("Style");
  },

  getByID: async (id: number) => {
    return api.get<IStyle>(`Style/${id}`);
  },

  updateStyle: async (data: IStyle, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Style?reason=${reason}`, data);
  },

  deleteStyle: async (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Style/${id}?reason=${reason}`);
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Style/Style_Dropdown?IncludeID=${IncludeID}`
      : "Style/Style_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Style/Get_FirstStyleId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Style/Get_LastStyleId`),

  getPrevID: (StyleID: number) =>
    api.get<CreateOrUpdateResponse>(`Style/Get_PreviousStyleId/${StyleID}`),

  getNextID: (StyleID: number) =>
    api.get<CreateOrUpdateResponse>(`Style/Get_NextStyleId/${StyleID}`),
};

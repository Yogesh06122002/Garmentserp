import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IDesign {
  designName: string;
  designID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const DesignService = {
  addDesign: (data: IDesign) => {
    return api.post<CreateOrUpdateResponse>("Design", data);
  },

  getDesign: async () => {
    return api.get<IDesign[]>("Design");
  },

  getByID: async (id: number) => {
    return api.get<IDesign>(`Design/${id}`);
  },

  updateDesign: async (data: IDesign, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Design?reason=${reason}`, data);
  },

  deleteDesign: async (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Design/${id}?reason=${reason}`);
  },

  getDropdownData: async () => {
    return api.get<IDropdownOptions[]>("Design/Design_Dropdown");
  },
};

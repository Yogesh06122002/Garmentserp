import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IColour {
  colourID: number;
  colourName: string;
  category: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const ColourService = {
  addColour: (data: IColour) => {
    return api.post<CreateOrUpdateResponse>("Colour", data);
  },

  getColour: () => {
    return api.get<IColour[]>("Colour");
  },

  getByID: (id: number) => {
    return api.get<IColour>(`Colour/${id}`);
  },

  updateColour: (data: IColour, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Colour?reason=${reason}`, data);
  },

  deleteColour: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Colour/${id}?reason=${reason}`);
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Colour/Colour_Dropdown?IncludeID=${IncludeID}`
      : "Colour/Colour_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Colour/Get_FirstColourId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Colour/Get_LastColourId`),

  getPrevID: (ColourID: number) =>
    api.get<CreateOrUpdateResponse>(`Colour/Get_PreviousColourId/${ColourID}`),

  getNextID: (ColourID: number) =>
    api.get<CreateOrUpdateResponse>(`Colour/Get_NextColourId/${ColourID}`),
};

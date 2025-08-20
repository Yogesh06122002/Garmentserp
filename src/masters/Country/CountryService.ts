import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ICountry {
  countryID: number;
  countryName: string;
  shortName: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const countryService = {
  addCountry: (data: ICountry) => {
    return api.post<CreateOrUpdateResponse>("Country", data);
  },

  getCountries: () => {
    return api.get<ICountry[]>("Country");
  },

  getCountryById: (id: number) => {
    return api.get<ICountry>(`Country/${id}`);
  },

  updateCountry: (data: ICountry, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Country?reason=${reason}`, data);
  },

  deleteCountry: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Country/${id}?reason=${reason}`);
  },

  getFirstCountry: () => {
    return api.get<CreateOrUpdateResponse>(`Country/Get_FirstCountryId`);
  },

  getLastCountry: () => {
    return api.get<CreateOrUpdateResponse>(`Country/Get_LastCountryId`);
  },

  getPrevCountry: (id: number) => {
    return api.get<CreateOrUpdateResponse>(
      `Country/Get_PreviousCountryId/${id}`
    );
  },

  getNextCountry: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`Country/Get_NextCountryId/${id}`);
  },

  getDropdownData: (IncludeID?: number) => {
    return api.get<IDropdownOptions[]>("Country/Country_Dropdown", {
      params: {
        IncludeID,
      },
    });
  },
};

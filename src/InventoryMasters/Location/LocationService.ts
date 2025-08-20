import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ILocationList {
  locationID: number;
  compID: number;
  locationName: string;
  isActive: boolean;
}

export interface ILocation {
  locationID: number;
  locationName: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const LocationService = {
  getList: (CompID?: number) =>
    apiClient.get<ILocationList[]>(`Location?CompID=${CompID}`),

  createLocation: (model: ILocation) =>
    apiClient.post<CreateOrUpdateResponse>(`Location`, model),

  updateLocation: (model: ILocation, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(`Location?reason=${reason}`, model),

  deleteLocation: (LocationID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Location/${LocationID}`, {
      params: { reason },
    }),

  getByID: (LocationID: number) => apiClient.get(`Location/${LocationID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Location/Get_FirstLocationId`),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(`Location/Get_LastLocationId`),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `Location/Get_PreviousLocationId/${id}`
    ),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(`Location/Get_NextLocationId/${id}`),

  getDropdown: (includeID?: number) => {
    const url = includeID
      ? `Location/Location_Dropdown?IncludeID=${includeID}`
      : `Location/Location_Dropdown`;
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

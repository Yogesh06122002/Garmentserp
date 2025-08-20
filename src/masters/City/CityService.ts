import apiClient from "../../apiClient";
import { IDropdownOptions } from "../../shared/shared.models";

export interface ICityList {
  cityID: number;
  cityName: string;
  districtID: number;
  districtName: string;
  active: string;
}

export const CityService = {
  getDropdown: (includeID?: number) => {
    const url = includeID
      ? `City/City_Dropdown?includeID=${includeID}`
      : "City/City_Dropdown";
    return apiClient.get<IDropdownOptions[]>(url);
  },
};

import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface ICompany {
  parentID: number;
  compID: number;
  companyName: string;
  compCode: string;
  mailingName: string;
  companyType: string;
  address: string;
  countryID: number;
  stateID: number;
  districtID: number;
  cityName: string;
  pincode: number;
  contactPerson: string;
  contactNo: string;
  email: string;
  website: string;
  finyear_Begins_From: string | null;
  books_Begins_From: string | null;
  companyLogo: string;
  isActive: boolean;
  alerts: ValidationError[];
}

export interface CompanyList {
  compID: number;
  parentCompany: string;
  companyName: string;
  compCode: string;
  mailingName: string;
  companyType: string;
  address: string;
  contactPerson: string;
  contactNo: string;
  email: string;
  website: string;
  isActive: boolean;
}

export interface IAuthCompany {
  companyName: string;
  lastLoginDate?: Date;
  compID: number;
}

export interface ISessionData {
  compID: number;
  companyName: string;
  compCode: string;
  address: string;
  pincode: number;
  stateCode?: number;
  stateID?: number;
  stateName?: string;
  finyearBeginsFrom?: string;
  booksBeginsFrom?: string;
  finyearDesc: string;
  finyear: number;
  startDate: Date;
  endDate: Date;
}

export const companyService = {
  addCompany: (data: ICompany) => {
    return api.post<CreateOrUpdateResponse>("Company", data);
  },
  getCompanies: () => {
    return api.get<CompanyList[]>("Company");
  },

  getCompanyById: (id: number) => {
    return api.get<ICompany>(`Company/${id}`);
  },

  updateCompany: (data: ICompany, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Company?reason=${reason}`, data);
  },

  deleteCompany: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Company/${id}?reason=${reason}`);
  },

  getFirstCompany: () => {
    return api.get<CreateOrUpdateResponse>(`Company/Get_FirstCompanyId`);
  },

  getLastCompany: () => {
    return api.get<CreateOrUpdateResponse>(`Company/Get_LastCompanyId`);
  },

  getPrevCompany: (id: number) => {
    return api.get<CreateOrUpdateResponse>(
      `Company/Get_PreviousCompanyId/${id}`
    );
  },

  getNextCompany: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`Company/Get_NextCompanyId/${id}`);
  },

  getAuthCompanyies: async () => {
    return api.get<IAuthCompany[]>(`Company/Get_AuthCompanyList`);
  },

  get_SessionDetail: () => {
    return api.get<ISessionData>(`Auth/Get_SessionDetail`);
  },

  getDropdownData: (ExcludeCompID?: number) => {
    const url = ExcludeCompID
      ? `Company/Company_Dropdown?ExcludeCompID=${ExcludeCompID}`
      : "Company/Company_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getGroupCompany: (ExcludeCompID?: number) => {
    const url = ExcludeCompID
      ? `Company/Group_Company_Dropdown?ExcludeCompID=${ExcludeCompID}`
      : "Company/Group_Company_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },
};

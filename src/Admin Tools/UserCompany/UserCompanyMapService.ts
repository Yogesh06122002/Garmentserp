import api from "../../apiClient";
import { CreateOrUpdateResponse } from "../../shared/shared.models";

export interface IUserCompany {
  compID: number;
  userDetail: { email: string; userID: number; selected: boolean }[];
}

export interface IUser{
  email:string;
  userID:number;
  selected:boolean;
}

export const userCompanyService = {
  addUserCompany: async (data:IUserCompany) => {
    return api.post<CreateOrUpdateResponse>("UserCompanyMap", data);
  },

  getUserCompanyById: async (id: number) => {
    return api.get<IUser[]>(`UserCompanyMap/${id}`);
  },
};

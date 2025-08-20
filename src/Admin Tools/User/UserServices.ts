import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IUser {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  password: string;
  mobileNo: string;
  img: string;
  fileName: string;
  userID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export interface IUserList {
  userID: number;
  userName: string;
  dateOfBirth: string;
  email: string;
  mobileNo: string;
  img: string;
  isActive: boolean;
  can_Edit: boolean;
  alerts: ValidationError[];
}

export const userService = {
  addUser: (data: IUser) => {
    return api.post<CreateOrUpdateResponse>("User", data);
  },

  getUsers: () => {
    return api.get<IUserList[]>("User");
  },

  getUserById: (id: number) => {
    return api.get<IUser>(`User/${id}`);
  },

  updateUser: (data: IUser, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`User?reason=${reason}`, data);
  },

  deleteUser: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`User/${id}?reason=${reason}`);
  },

  getFirstUser: () => {
    return api.get<CreateOrUpdateResponse>(`User/Get_FirstUserId`);
  },

  getLastUser: () => {
    return api.get<CreateOrUpdateResponse>(`User/Get_LastUserId`);
  },

  getPrevUser: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`User/Get_PreviousUserId/${id}`);
  },

  getNextUser: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`User/Get_NextUserId/${id}`);
  },

  getDropdownData: () => {
    return api.get<IDropdownOptions[]>("User/User_Dropdown");
  },
};

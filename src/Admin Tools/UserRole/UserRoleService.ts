import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IUserRole {
  userRole: string;
  underID: number;
  userRoleMenu: IMenuRights[];
  isActive: boolean;
  userRoleID: number;
  alerts?: ValidationError[];
}

export interface IUserRoleList {
  userRole: string;
  userRoleID: number;
  isActive: boolean;
  under: string;
  alerts: ValidationError[];
}

export interface IMenuRights {
  menuName: string;
  menuID: number;
  parentMenuID: number;
  can_Create: boolean;
  can_Edit: boolean;
  can_Delete: boolean;
  can_Print: boolean;
  can_View: boolean;
  can_Import: boolean;
}

export const userRoleService = {
  addUserRole: (data: IUserRole) => {
    return api.post<CreateOrUpdateResponse>("UserRole", data);
  },

  getUserRoles: () => {
    return api.get<IUserRoleList[]>("UserRole");
  },

  getUserRoleById: (id: number) => {
    return api.get<IUserRole>(`UserRole/${id}`);
  },

  updateUserRole: (data: IUserRole, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`UserRole?reason=${reason}`, data);
  },

  deleteUserRole: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `UserRole/${id}?reason=${reason}`
    );
  },

  getFirstUserRole: () => {
    return api.get<CreateOrUpdateResponse>(`UserRole/Get_FirstUserRoleId`);
  },

  getLastUserRole: () => {
    return api.get<CreateOrUpdateResponse>(`UserRole/Get_LastUserRoleId`);
  },

  getPrevUserRole: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`UserRole/Get_PreviousUserRoleId/${id}`);
  },

  getNextUserRole: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`UserRole/Get_NextUserRoleId/${id}`);
  },

  getDropdownData: () => {
    return api.get<IDropdownOptions[]>("UserRole/UserRole_Dropdown");
  },

  getMenuRights: (userRoleID: number) =>
    api.get<IMenuRights[]>(
      `UserRole/GetNewUserRoleMenuList?userRoleID=${userRoleID}`
    ),
};

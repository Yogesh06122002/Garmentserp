import api from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IMenu {
  menuName: string;
  parentMenuID: number;
  menuType: string;
  menuID: number;
  icon: string;
  path: string;
  dividerBefore: boolean;
  dividerAfter: boolean;
  subheader: string;
  isActive?: boolean;
  alerts?: ValidationError[];
}

export interface IMenuList {
  menuID: number;
  menuName: string;
  parentMenu: string;
  menuType: string;
  isActive: boolean;
}

export interface IMenuTree {
  menuID: number;
  menuName: string;
  children: IMenuTree[];
}

export const MenuService = {
  addMenu: (data: IMenu) => {
    return api.post<CreateOrUpdateResponse>("Menu", data);
  },

  getMenus: () => {
    return api.get<IMenuList[]>("Menu");
  },
  getMenuById: (id: number) => {
    return api.get<IMenu>(`Menu/${id}`);
  },
  updateMenu: (data: IMenu, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Menu?reason=${reason}`, data);
  },
  deleteMenu: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Menu/${id}?reason=${reason}`);
  },
  getFirstMenu: () => {
    return api.get<CreateOrUpdateResponse>(`Menu/Get_FirstMenuId`);
  },
  getLastMenu: () => {
    return api.get<CreateOrUpdateResponse>(`Menu/Get_LastMenuId`);
  },
  getPrevMenu: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`Menu/Get_PreviousMenuId/${id}`);
  },
  getNextMenu: (id: number) => {
    return api.get<CreateOrUpdateResponse>(`Menu/Get_NextMenuId/${id}`);
  },
  getDropdownData: (excludeID?: number) => {
    return api.get<IDropdownOptions[]>(
      `Menu/Menu_Dropdown?excludeID=${excludeID || 0}`
    );
  },

  getTree: (boolean: boolean) =>
    api.get<IMenuTree[]>(`Menu/GetMenuTree?parentMenuOnly=${boolean}`),

  promoteOrDemote: (menuID: number, type: string) =>
    api.put(`Menu/PromoteOrDemote_SeqNO/${menuID}/${type}`),
};

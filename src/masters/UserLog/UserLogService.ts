import apiClient from "../../apiClient";

export interface SessionDtl {
  userID: number;
  custID: number;
  compID: number;
  finID: number;
  grp_CompID: number;
}

export const UserLogService = {
  getSession: () => apiClient.get<SessionDtl>(`Auth/Get_SessionDetail`),
};

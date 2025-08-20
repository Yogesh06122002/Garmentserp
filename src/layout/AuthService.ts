import api from "../apiClient";

export interface ILoginRequest {
  email: string;
  password: string;
  lattitude: string;
  longtitude: string;
  device: string;
}

export interface ILoginResponse {
  userName: string;
  token: string;
  can_SelectCompany: boolean;
  can_CreateCompany: boolean;
  can_ChangePswd: boolean;
  can_ShowSettings: boolean;
}

export const login = async (data: ILoginRequest) => {
  return api.post<ILoginResponse>("Auth/login", data);
};
export const logout = async () => {
  return api.get("Auth/logout");
};

export const set_SessionCompany = async (compId: number) => {
  return api.get(`Auth/Set_SessionCompany/${compId}`);
};

import api from "../../apiClient";
import { CreateOrUpdateResponse } from "../../shared/shared.models";

export interface IPasswordPolicy {
  pswdPolicyID: number;
  actualPasswordPolicy: string;
  minimumPasswordLength: number ;
  passwordStrength: string;
  minimumAlphabeticChar?:  number ;
  minimumNumericChar?:  number ;
  minimumSpecialChar?:  number;
  passwordExpiryDays?: number;
  notifyPassword: string;
  notifyDays?:  number;
  restrictPassword:  string;
  restrictPasswordNos?: number;
  changePasswordFirstLogin:  string;
  allowUsersChangePassword:  string;
}

export const passwordPolicyService = {
  addPasswordPolicy: async (data: IPasswordPolicy) => {
    return api.post<CreateOrUpdateResponse>("PasswordPolicy", data);
  },

  getPasswordPolicy: async () => {
    return api.get<IPasswordPolicy>(`PasswordPolicy`);
  },
};

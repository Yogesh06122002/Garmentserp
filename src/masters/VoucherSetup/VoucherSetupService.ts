import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
  VoucherSetup,
} from "../../shared/shared.models";

export interface IVoucherSetupList {
  voucherConfigID: number;
  under: string;
  isDefault: boolean;
  showZeros: boolean;
  voucherName: string;
  isActive: boolean;
}

export interface IVoucherSetup {
  voucherConfigID: number;
  under: string;
  isDefault: boolean;
  voucherName: string;
  isActive: boolean;
  voucherClsAdd: IVoucherClassAdd[];
  voucherConfigTypeAdd: IVoucherConfigTypeAdd[];
  alerts?: ValidationError[];
}

export interface IVoucherClassAdd {
  voucherClsID: number;
  voucherClsName: string;
  voucherConfigID: number;
  voucherClsDtl: IVoucherClsDtl[];
}

export interface IVoucherClsDtl {
  voucherClsDtlID: number;
  voucherClsID: number;
  accLedgerID: number;
  accLedgerName: string;
  seqNo: number;
  calcMethod: string;
  defaultValue: number;
  isPerc: boolean;
  roundingMethod: string;
  removeZero: string;
}

export interface IVoucherConfigTypeAdd {
  voucherConfigID: number;
  applicableFrom: string;
  startNo: number;
  periodicity: string;
  prefix: string;
  suffix: string;
  showZeros: boolean;
  numbering: string;
  numberOfDigits: number;
}

export const VoucherSetupService = {
  getList: () => apiClient.get<IVoucherSetupList[]>(`VoucherConfig`),

  createVoucherSetup: (model: IVoucherSetup) =>
    apiClient.post<CreateOrUpdateResponse>(`VoucherConfig`, model),

  updateVoucherSetup: (model: IVoucherSetup, reason: string) =>
    apiClient.put<CreateOrUpdateResponse>(
      `VoucherConfig?reason=${reason}`,
      model
    ),

  deleteVoucherSetup: (id: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`VoucherConfig/${id}`, {
      params: { reason },
    }),

  getByID: (VoucherSetupID: number) =>
    apiClient.get(`VoucherConfig/${VoucherSetupID}`),

  getFirstID: () =>
    apiClient.get<CreateOrUpdateResponse>(
      `VoucherConfig/Get_FirstVoucherConfigId`
    ),

  getLastID: () =>
    apiClient.get<CreateOrUpdateResponse>(
      `VoucherConfig/Get_LastVoucherConfigId`
    ),

  getPrevID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `VoucherConfig/Get_PreviousVoucherConfigId/${id}`
    ),

  getNextID: (id: number) =>
    apiClient.get<CreateOrUpdateResponse>(
      `VoucherConfig/Get_NextVoucherConfigId/${id}`
    ),

  getDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `VoucherConfig/VoucherConfig_Dropdown?IncludeID=${IncludeID}`
      : `VoucherConfig/VoucherConfig_Dropdown`;
    return apiClient.get<IDropdownOptions[]>(url);
  },

  changeDropdown: (under: string, IncludeID?: number) => {
    return apiClient.get<IDropdownOptions[]>(
      `VoucherConfig/VoucherConfigID_Dropdown/${under}`,
      {
        params: {
          IncludeID,
        },
      }
    );
  },


  getVoucherConfigDtlByID: (VoucherConfigID: number) =>
    apiClient.get<VoucherSetup>(
      `VoucherConfig/Get_VoucherConfigTypeByID/${VoucherConfigID}`
    ),
};

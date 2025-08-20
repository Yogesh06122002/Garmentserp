import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownWithHSNOptions,
  ValidationError,
} from "../../shared/shared.models";

export interface IPieceHsnDtl {
  pieceHSNMapID: number;
  constStyleID: number;
  brandID: number;
  brandName: string;
  styleID: number;
  styleName: string;
  hsnid: number;
  hsnCode: string;
  alerts?: ValidationError[];
}

export interface IAccHsnDtl {
  brandID: number;
  brandName: string;
  accTypeID: number;
  accessoryTypeName: string;
  accDescID: number;
  accTypeDescName: string;
  hsnid: number;
  hsnCode: string;
  constAccID: number;
  accHSNMapID: number;
  alerts?: ValidationError[];
}

export interface IYarnHsnDtl {
  countID: number;
  countName: string;
  hsnid: number;
  hsnCode: string;
  alerts?: ValidationError[];
}

export interface IFabricHsnDtl {
  fabricTypeID: number;
  fabricTypeName: string;
  hsnid: number;
  hsnCode: string;
  alerts?: ValidationError[];
}

export const ItemHsnService = {
  createOrUpdateAcc: (model: IAccHsnDtl[]) =>
    apiClient.post<CreateOrUpdateResponse>(
      `HSNMap/CreateorUpdate_ACCHSNMap`,
      model
    ),
  createOrUpdatePiece: (model: IPieceHsnDtl[]) =>
    apiClient.post<CreateOrUpdateResponse>(
      `HSNMap/CreateOrUpdate_PieceHSNMap`,
      model
    ),
  createOrUpdateYarn: (model: IYarnHsnDtl[]) =>
    apiClient.post<CreateOrUpdateResponse>(`HSNMap/Update_YarnHSNMap`, model),
  createOrUpdateFabric: (model: IFabricHsnDtl[]) =>
    apiClient.post<CreateOrUpdateResponse>(`HSNMap/Update_FabricHSNMap`, model),
  getAccList: () => apiClient.get<IAccHsnDtl[]>(`HSNMap/Get_AccHsnMap`),
  getPieceList: () => apiClient.get<IPieceHsnDtl[]>(`HSNMap/Get_PieceHsnMap`),
  getFabricList: () =>
    apiClient.get<IFabricHsnDtl[]>(`HSNMap/Get_FabricHsnMap`),
  getYarnList: () => apiClient.get<IYarnHsnDtl[]>(`HSNMap/Get_YarnHsnMap`),
  accHSNMapDropdown: (IncludeID?: number) => {
    const url = IncludeID
      ? `HSNMap/AccHSNMap_Dropdown?IncludeID=${IncludeID}`
      : "HSNMap/AccHSNMap_Dropdown";
    return apiClient.get<IDropdownWithHSNOptions[]>(url);
  },
};

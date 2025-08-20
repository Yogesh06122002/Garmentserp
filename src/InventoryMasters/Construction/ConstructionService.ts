import apiClient from "../../apiClient";
import {
  CreateOrUpdateResponse,
  ValidationError,
} from "../../shared/shared.models";

export interface IConstruction {
  constID: number;
  brandID: number;
  brandName: string;
  styles?: IConstStyles[];
  yarnRates?: IConstYarnRates[];
  fabricRates?: IConstFabricRates[];
  fabricProcessRates?: IConstFabricProcRates[];
  comboPackingTypes?: IConstPackingTypes[];
  alerts?: ValidationError[];
}
export interface IConstStyles {
  brandID: number;
  styleID: number;
  styleName: string;
  isComboPack: boolean;
  comboStyleID: number;
  comboStyleName: string;
  fabrics?: IConstFabrics[];
  pieceWeights?: IConstPieceWgt[];
  accessories?: IConstAccessories[];
  mesurements?: IConstMesurements[];
  packingTypes?: IConstPackingTypes[];
  processRates?: IConstProcessRates[];
}

export interface IConstFabrics {
  constFabricID: number;
  fabricTypeID: number;
  fabricType: string;
  styleID: number;
  texOrGsm: number;
  knittingMachines: string;
  bleachingOrDying: string;
  noOfColours: number;
  gaugeID: number;
  gauge: string;
  finishing: string;
  finishType: string;
  parts: IConstParts[];
  yarns: IConstCounts[];
  fabricColours: IConstFabricColours[];
}
export interface IConstParts {
  partID: number;
  partName: string;
  isFoldingPart: boolean;
}
export interface IConstCounts {
  constFabricID: number;
  countName: string;
  countID: number;
  perc: number;
}
export interface IConstAccessories {
  constAccID: number;
  styleID: number;
  accTypeID: number;
  accType: string;
  accBrandID: number;
  accBrandName: string;
  accDescID: number;
  accDescription: string;
  colorwisePartyStock: boolean;
  consumeType: string;
  consumeQty: number;
  consumePer: number;
  sizewiseConsume?: IConstAccSizewiseConsume[];
  processGrp: IProcessGrp[];
  effectFrom: string;
  imageUrl?: string;
  fileType?: string;
  fileName?: string;
}

export interface IProcessGrp {
  constAccID: number;
  processID: number;
  processName: string;
  constAccProcGrpID: number;
}

export interface IConstPieceWgt {
  constPieceWgtID: number;
  styleID: number;
  sizeID: number;
  sizeName: string;
  partWgts: IConstPiecePartWgt[];
  TotalWgt: number;
}

export interface IConstPiecePartWgt {
  constPieceWgtID: number;
  partID: number;
  partName: string;
  isFoldingPart: boolean;
  knitDiaID: number;
  knitDia: string;
  fDiaID: number;
  fDia: string;
  partWgt: number;
}
export interface IConstAccSizewiseConsume {
  accConsumeID: number;
  constAccID: number;
  sizeID: number;
  sizeName: string;
  consumeQty: number;
  consumePer: number;
}
export interface IConstFabricColours {
  constFabricID: number;
  colourID: number;
  colourName: string;
}
export interface IConstFabricProcRates {
  brandID: number;
  fabricTypeID: number;
  fabricName: string;
  processID: number;
  processName: string;
  colourID?: number;
  colourName?: string;
  rate: number;
}
export interface IConstFabricRates {
  brandID: number;
  fabricTypeID: number;
  fabricType: string;
  rate: number;
  colourID: number;
  colourName: string;
}
export interface IConstMesurements {
  styleID: number;
  seqNo: string;
  mesurementID: number;
  mesurementName: string;
  mesDtl: IMeasurementGrp[];
}

export interface IMeasurementGrp {
  sizeID: number;
  sizeName: string;
  constMesurementID: number;
  mesurementQty: number | null;
}

export interface IConstPackingTypes {
  styleID: number;
  constPackingID: number;
  colorwiseStock: boolean;
  noOfPcsInBox: number;
  exportUomID: number;
  exportUomName: string;
  secondsRate: number;
  sizeGroups: IConstPackingSizeGroup[];
  defaultPriceListID: number;
  defaultPriceListName: string;
}
export interface IConstPackingSizeGroup {
  constPackingID: number;
  sizeGroupID: number;
  sizeGroupName: string;
  selected: boolean;
}

export interface IConstProcessRates {
  styleID: number;
  processID: number;
  processName: string;
  rate: number;
}
export interface IConstYarnRates {
  countName: string;
  brandID: number;
  countID: number;
  rate: number;
}
export const ConstructionService = {
  createOrUpdateConstruction: (model: IConstruction, reason: string = "SAVE") =>
    apiClient.post<CreateOrUpdateResponse>(
      `Construction?reason=${reason}`,
      model
    ),

  deleteConstruction: (ConstructionID: number, reason: string) =>
    apiClient.delete<CreateOrUpdateResponse>(`Construction/${ConstructionID}`, {
      params: { reason },
    }),

  getByID: (BrandID: number) => apiClient.get(`Construction/${BrandID}`),
};

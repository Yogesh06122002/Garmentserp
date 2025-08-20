import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface ISize {
  sizeID: number;
  sizeName: string;
  seqNo: number;
  grpCompID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const SizeService = {
  addSize: (data: ISize) => {
    return api.post<CreateOrUpdateResponse>("Size", data);
  },

  getSize: () => {
    return api.get<ISize[]>("Size");
  },

  getByID: (id: number) => {
    return api.get<ISize>(`Size/${id}`);
  },

  updateSize: (data: ISize, reason: string) => {
    return api.put<CreateOrUpdateResponse>(`Size?reason=${reason}`, data);
  },

  deleteSize: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Size/${id}?reason=${reason}`);
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Size/Size_Dropdown?IncludeID=${IncludeID}`
      : "Size/Size_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Size/Get_FirstSizeId`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Size/Get_LastSizeId`),

  getPrevID: (SizeID: number) =>
    api.get<CreateOrUpdateResponse>(`Size/Get_PreviousSizeId/${SizeID}`),

  getNextID: (SizeID: number) =>
    api.get<CreateOrUpdateResponse>(`Size/Get_NextSizeId/${SizeID}`),

  promoteOrDemote: (sizeID: number, type: string) =>
    api.put(`Size/PromoteOrDemote_SeqNO/${sizeID}/${type}`),
};

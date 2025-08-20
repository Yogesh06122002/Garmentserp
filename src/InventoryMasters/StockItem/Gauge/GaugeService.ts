import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IGauge {
  gaugeName: string;
  gaugeID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const GaugeService = {
  getGauge: () => {
    return api.get<IGauge[]>("Gauge");
  },

  getByID: (id: number) => {
    return api.get<IGauge>(`Gauge/${id}`);
  },

  createOrUpdateGauge: (data: IGauge, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(`Gauge?reason=${reason}`, data);
  },

  deleteGauge: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(`Gauge/${id}?reason=${reason}`);
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Gauge/Gauge_Dropdown?IncludeID=${IncludeID}`
      : "Gauge/Gauge_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () => api.get<CreateOrUpdateResponse>(`Gauge/Get_FirstGaugeID`),

  getLastID: () => api.get<CreateOrUpdateResponse>(`Gauge/Get_LastGaugeID`),

  getPrevID: (GaugeID: number) =>
    api.get<CreateOrUpdateResponse>(`Gauge/Get_PreviousGaugeID/${GaugeID}`),

  getNextID: (GaugeID: number) =>
    api.get<CreateOrUpdateResponse>(`Gauge/Get_NextGaugeID/${GaugeID}`),
};

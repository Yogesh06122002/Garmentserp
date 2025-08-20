import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IMeasurement {
  mesurementName: string;
  mesurementID: number;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const MeasurementService = {
  getMeasurement: () => {
    return api.get<IMeasurement[]>("Measurement");
  },

  getByID: (id: number) => {
    return api.get<IMeasurement>(`Measurement/${id}`);
  },

  createOrUpdateMeasurement: (data: IMeasurement, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(
      `Measurement?reason=${reason}`,
      data
    );
  },

  deleteMeasurement: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `Measurement/${id}?reason=${reason}`
    );
  },

  getDropdownData: (IncludeID?: number) => {
    const url = IncludeID
      ? `Measurement/Measurement_Dropdown?IncludeID=${IncludeID}`
      : "Measurement/Measurement_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () =>
    api.get<CreateOrUpdateResponse>(`Measurement/Get_FirstMeasurementID`),

  getLastID: () =>
    api.get<CreateOrUpdateResponse>(`Measurement/Get_LastMeasurementID`),

  getPrevID: (MeasurementID: number) =>
    api.get<CreateOrUpdateResponse>(
      `Measurement/Get_PreviousMeasurementID/${MeasurementID}`
    ),

  getNextID: (MeasurementID: number) =>
    api.get<CreateOrUpdateResponse>(
      `Measurement/Get_NextMeasurementID/${MeasurementID}`
    ),
};

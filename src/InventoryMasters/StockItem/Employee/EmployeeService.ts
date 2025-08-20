import api from "../../../apiClient";
import {
  CreateOrUpdateResponse,
  IDropdownOptions,
  ValidationError,
} from "../../../shared/shared.models";

export interface IEmployee {
  employeeID: number;
  employeeName: string;
  isActive: boolean;
  alerts?: ValidationError[];
}

export const EmployeeService = {
  getEmployee: () => {
    return api.get<IEmployee[]>("Employee");
  },

  getByID: (id: number) => {
    return api.get<IEmployee>(`Employee/${id}`);
  },

  createOrUpdateEmployee: (data: IEmployee, reason: string = "") => {
    return api.post<CreateOrUpdateResponse>(`Employee?reason=${reason}`, data);
  },

  deleteEmployee: (id: number, reason: string) => {
    return api.delete<CreateOrUpdateResponse>(
      `Employee/${id}?reason=${reason}`
    );
  },

  getDropdownData: (includeID?: number) => {
    const url = includeID
      ? `Employee/Employee_Dropdown?includeID=${includeID}`
      : "Employee/Employee_Dropdown";
    return api.get<IDropdownOptions[]>(url);
  },

  getFirstID: () =>
    api.get<CreateOrUpdateResponse>(`Employee/Get_FirstEmployeeID`),

  getLastID: () =>
    api.get<CreateOrUpdateResponse>(`Employee/Get_LastEmployeeID`),

  getPrevID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(
      `Employee/Get_PreviousEmployeeID/${CountID}`
    ),

  getNextID: (CountID: number) =>
    api.get<CreateOrUpdateResponse>(`Employee/Get_NextEmployeeID/${CountID}`),
};

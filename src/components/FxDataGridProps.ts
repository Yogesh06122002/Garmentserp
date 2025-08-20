import React from "react";

export type ColumnDef<T> = {
  headerName: string;
  field?: keyof T;
  minWidth?: number;
  width?: number;
  maxWidth?: number;
  align?: "left" | "center" | "right";
  headerAlign?: "left" | "center" | "right";
  sortable?: boolean;
  filterable?: boolean;
  resizable?:boolean;
  editable?: boolean;
  canEdit?: (row: T, index?: number, param?: ColumnDef<T>) => boolean;
  editOnKeyPress?: boolean;
  renderCell?: (
    row: T,
    index?: number,
    param?: ColumnDef<T>
  ) => React.ReactNode;
  renderEditCell?: (
    row: T,
    index?: number,
    param?: ColumnDef<T>,
    autoFocus?:boolean
  ) => React.ReactNode;
  renderHeader?: () => React.ReactNode;
  hide?: boolean;
};

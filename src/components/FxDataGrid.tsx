import React, { ReactNode, useRef, useState } from "react";
import { ColumnDef } from "./FxDataGridProps";
import {
  colors,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
} from "@mui/material";
import useTableArrowKeyNavigation from "./useTableArrowKeyNavigation";

export interface FxDataGridProps<T> {
  columns: ColumnDef<T>[];
  rows: T[];
  height?: number | string;
  maxHeight?: number | string;
  stickyHeader?: boolean;
  showCellBorders?: boolean;
  renderRow?: (row: T) => ReactNode;
  renderFooterRows?: ReactNode;
  pagination?: { rowsPerPageOptions: number[]; rowsPerPage: number };
  editCell?: { rowIndex: number; column?: keyof T } | null;
  setEditCell?: (cell: { rowIndex: number; column?: keyof T } | null) => void;
}

export const FxDataGrid = <T,>({
  columns,
  rows,
  stickyHeader,
  height,
  maxHeight,
  showCellBorders,
  renderRow,
  renderFooterRows,
  pagination,
  editCell: propEditCell,
  setEditCell: propSetEditCell,
}: FxDataGridProps<T>) => {
  const [internalEditCell, internalSetEditCell] = useState<{
    rowIndex: number;
    column?: keyof T;
  } | null>(null);

  const editCell = propEditCell ?? internalEditCell;
  const setEditCell = propSetEditCell ?? internalSetEditCell;

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(pagination?.rowsPerPage || 10);
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [orderBy, setOrderBy] = useState<keyof T | null>(null);

  const visibleColumns = columns.filter((x) => !x.hide);

  const handleCellFocus = (index: number, row: T, column: ColumnDef<T>) => {
    if (
      column.editable &&
      column.renderEditCell &&
      (column.canEdit ? column.canEdit(row, index, column) : column.editable)
    ) {
      setEditCell({ rowIndex: index, column: column.field });
    }
  };

  const handleCellBlur = (event: React.FocusEvent<HTMLTableCellElement>) => {
    setTimeout(() => {
      const activeElement = document.activeElement;
      if (
        event.currentTarget.contains(activeElement) ||
        activeElement?.closest(".retain-focus")
      ) {
        return;
      }
      setEditCell(null);
    }, 0);
  };

  const isLetterNumberSymbol = (key: string) => {
    return /^[a-zA-Z0-9!@#$%^&*()_+{}[\]:;"'<>,.?/~`|\\-]$/.test(key);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const sortedRows = [...rows].sort((a, b) => {
    if (!orderBy) return 0;
    const aValue = a[orderBy];
    const bValue = b[orderBy];

    if (typeof aValue === "string" && typeof bValue === "string") {
      return order === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else if (typeof aValue === "number" && typeof bValue === "number") {
      return order === "asc" ? aValue - bValue : bValue - aValue;
    }
    return 0;
  });

  const handleRequestSort = (property?: keyof T) => {
    if (property) {
      const isAsc = orderBy === property && order === "asc";
      setOrder(isAsc ? "desc" : "asc");
      setOrderBy(property);
    }
  };

  const visibleRows = pagination
    ? sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
    : sortedRows;

  const handleTableArrowKeyNavigation = useTableArrowKeyNavigation();

  const initialWidths = columns.reduce((acc, col) => {
    acc[col.field!] = col.width || 150;
    return acc;
  }, {} as { [key in keyof T]: number });

  const [columnWidths, setColumnWidths] = useState(initialWidths);
  const startX = useRef<number>(0);
  const startWidth = useRef<number>(0);
  const activeColumn = useRef<keyof T | null>(null);

  const handleMouseDown = (event: React.MouseEvent, columnId: keyof T) => {
    startX.current = event.clientX;
    startWidth.current = columnWidths[columnId];
    activeColumn.current = columnId;

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (!activeColumn.current) return;
    const deltaX = event.clientX - startX.current;
    setColumnWidths((prev) => ({
      ...prev,
      [activeColumn.current!]: Math.max(50, startWidth.current + deltaX),
    }));
  };

  const handleMouseUp = () => {
    activeColumn.current = null;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  return (
    <React.Fragment>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          maxHeight: maxHeight,
          height: height,
        }}
      >
        <Table
          size="small"
          onKeyDown={handleTableArrowKeyNavigation}
          stickyHeader={stickyHeader}
          sx={{
            borderCollapse: showCellBorders ? "collapse" : null,
            "& .MuiTableCell-root": {
              border: showCellBorders ? "1px solid #ccc" : null,
            },
          }}
        >
          <TableHead
            sx={{
              "& .MuiTableCell-root": {
                bgcolor: colors.grey[200],
                color: "grey",
              },
            }}
          >
            <TableRow>
              {visibleColumns.map((column, index) => (
                <TableCell
                  key={index}
                  sortDirection={orderBy === column.field ? order : false}
                  sx={{
                    width: column.resizable
                      ? columnWidths[column.field!]
                      : column.width,
                    minWidth: column.minWidth,
                    maxWidth: column.maxWidth,
                  }}
                  align={column.headerAlign}
                >
                  {column.renderHeader ? (
                    column.renderHeader()
                  ) : column.sortable ? (
                    <TableSortLabel
                      sx={{
                        color: "white",
                        "&:hover": {
                          color: "yellow",
                        },
                        "&.Mui-active": {
                          color: "yellow",
                        },
                        "& .MuiTableSortLabel-icon": {
                          color: "yellow !important",
                        },
                      }}
                      active={orderBy === column.field}
                      direction={orderBy === column.field ? order : "asc"}
                      onClick={() => handleRequestSort(column.field)}
                    >
                      {column.headerName}
                    </TableSortLabel>
                  ) : (
                    column.headerName
                  )}
                  {column.resizable && (
                    <div
                      onMouseDown={(e) => handleMouseDown(e, column.field!)}
                      style={{
                        position: "absolute",
                        right: 0,
                        top: 0,
                        bottom: 0,
                        width: "5px",
                        cursor: "col-resize",
                        background: "transparent",
                        zIndex: 1,
                      }}
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.map((row, rowIdx) => (
              <React.Fragment key={rowIdx}>
                {renderRow ? (
                  renderRow(row)
                ) : (
                  <TableRow>
                    {visibleColumns.map((column, colIdx) => (
                      <TableCell
                        data-column={column.field}
                        data-row={rowIdx}
                        key={colIdx}
                        sx={{
                          "&:focus": {
                            outline: "1px solid navy",
                            outlineOffset: "1px",
                          },
                        }}
                        align={column.align}
                        tabIndex={
                          column.editable && column.renderEditCell ? 0 : -1
                        }
                        onFocus={() => {
                          handleCellFocus(rowIdx, row, column);
                        }}
                        onClick={(e) => {
                          if (column.editOnKeyPress) {
                            const firstFocusable =
                              e.currentTarget.querySelector(
                                "input, button:not([tabindex='-1']), select, textarea, [tabindex]:not([tabindex='-1'])"
                              ) as HTMLElement;
                            firstFocusable?.focus();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (column.editOnKeyPress) {
                            if (
                              isLetterNumberSymbol(e.key) ||
                              e.key === "Backspace" ||
                              e.key === " "
                            ) {
                              const firstFocusable =
                                e.currentTarget.querySelector(
                                  "input, button:not([tabindex='-1']), select, textarea, [tabindex]:not([tabindex='-1'])"
                                ) as HTMLElement;
                              firstFocusable?.focus();
                            }
                          }
                          if (e.key === "Escape") {
                            setEditCell(null);
                            e.currentTarget?.focus();
                          } else if (e.key === "Tab") {
                            setEditCell(null);
                          }
                        }}
                        onBlur={handleCellBlur}
                      >
                        {editCell?.rowIndex === rowIdx &&
                        editCell?.column === column.field &&
                        column.renderEditCell
                          ? column.renderEditCell(
                              row,
                              rowIdx,
                              column,
                              column.editOnKeyPress ? false : true
                            )
                          : column.renderCell
                          ? column.renderCell(row, rowIdx, column)
                          : column.field
                          ? (row[column.field] as ReactNode)
                          : null}
                      </TableCell>
                    ))}
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
          {renderFooterRows && <TableFooter>{renderFooterRows}</TableFooter>}
        </Table>
        {pagination && (
          <TablePagination
            rowsPerPageOptions={pagination.rowsPerPageOptions}
            showFirstButton
            showLastButton
            component="div"
            count={rows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        )}
      </TableContainer>
    </React.Fragment>
  );
};

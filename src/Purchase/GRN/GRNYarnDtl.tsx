/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import {
  Box,
  Button,
  IconButton,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { FormikProps } from "formik";
import { styled } from "@mui/system";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import ErrorIcon from "@mui/icons-material/Error";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { IGRNHeader, IYarnDtl } from "./GRNService";
import { CountDropdown } from "../../InventoryMasters/StockItem/Count/CountDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";

export interface IGRNYarnDtlProps {
  formik: FormikProps<IGRNHeader>;
}

export const GRNYarnDtl: React.FC<IGRNYarnDtlProps> = React.memo(
  ({ formik }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IYarnDtl;
    } | null>(null);

    const { values, setFieldValue, errors } = formik;
    const yarnDtl = values.yarnDtl || [];

    const handleEditChange = (
      index: number,
      field: keyof IYarnDtl,
      value: any
    ) => {
      const updated = [...yarnDtl];
      (updated[index] as any)[field] = value;
      setFieldValue("yarnDtl", updated);
    };

    const addRow = () => {
      const updated = [...yarnDtl];
      updated.push({
        grnYarnID: 0,
        colourName: "",
        colourID: 0,
        countName: "",
        countID: 0,
        balBags: 0,
        balQty: 0,
        recBags: 0,
        recQty: 0,
        uomID: 0,
        uomName: "",
        rate: 0,
      });
      setFieldValue("yarnDtl", updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "countID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...yarnDtl];
      updated.splice(index, 1);
      setFieldValue("yarnDtl", updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const dtlErrors = Array.isArray(errors.yarnDtl) ? errors.yarnDtl : [];
      return dtlErrors[rowIndex] ?? null;
    };

    const hasAnyRowErrors = () =>
      yarnDtl.some((_, i) => {
        const rowErr = getRowErrors(i);
        return rowErr && Object.keys(rowErr).length > 0;
      });

    const duplicateError =
      typeof errors.yarnDtl === "string" ? errors.yarnDtl : null;

    return (
      <Box>
        <FxDataGrid
          rows={yarnDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "countID",
              headerName: "Count",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.countName,
              renderEditCell: (row, index) => (
                <CountDropdown
                  autoFocus
                  value={row.countID}
                  onChange={(_, value) => {
                    handleEditChange(index!, "countID", value?.id);
                    handleEditChange(index!, "countName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "colourID",
              headerName: "Colour",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.colourName,
              renderEditCell: (row, index) => (
                <ColourDropdown
                  value={row.colourID ?? 0}
                  autoFocus
                  onChange={(_, selected) => {
                    if (!selected || Array.isArray(selected)) {
                      handleEditChange(index!, "colourID", 0);
                      handleEditChange(index!, "colourName", "");
                      return;
                    }
                    handleEditChange(index!, "colourID", selected.id);
                    handleEditChange(index!, "colourName", selected.name);
                  }}
                />
              ),
            },
            {
              field: "balBags",
              headerName: "Bal Bags",
              hide: values.grnType === "Purchase - Without PO",
            },
            {
              field: "balQty",
              headerName: "Bal Qty",
              hide: values.grnType === "Purchase - Without PO",
            },
            {
              field: "recBags",
              headerName: "Rec Bags",
              editable: true,
              hide: values.grnType === "Purchase - Without PO",
              renderCell: (row) => row.recBags,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.recBags}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "recBags",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "recQty",
              headerName: "Rec Qty",
              editable: true,
              hide: values.grnType === "Purchase - Without PO",
              renderCell: (row) => row.recQty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.recQty}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "recQty",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "bags",
              headerName: "Bags",
              editable: true,
              hide: values.grnType === "Purchase - With PO",
              renderCell: (row) => row.bags,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.bags}
                  onChange={(e) =>
                    handleEditChange(index!, "bags", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "qty",
              headerName: "Qty",
              editable: true,
              hide: values.grnType === "Purchase - With PO",
              renderCell: (row) => row.qty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.qty}
                  onChange={(e) =>
                    handleEditChange(index!, "qty", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "uomName",
              headerName: "Uom",
            },
            {
              field: "rate",
              headerName: "Rate",
              editable: true,
              renderCell: (row) => row.rate,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.rate}
                  onChange={(e) =>
                    handleEditChange(index!, "rate", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              headerName: "Action",
              hide: values.grnType === "Purchase - With PO",
              renderCell: (_, index) => {
                const rowErrors = getRowErrors(index!);
                return (
                  <>
                    <IconButton
                      tabIndex={-1}
                      size="small"
                      color="error"
                      onClick={() => deleteRow(index!)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                    {rowErrors && (
                      <Tooltip
                        title={
                          <ol style={{ paddingLeft: 16 }}>
                            {Object.entries(rowErrors).map(([key, val]) => (
                              <li key={key}>{val as string}</li>
                            ))}
                          </ol>
                        }
                        arrow
                      >
                        <IconButton color="secondary">
                          <BlinkingIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </>
                );
              },
            },
          ]}
          renderFooterRows={
            values.grnType === "Purchase - Without PO" && (
              <TableRow>
                <TableCell colSpan={6}></TableCell>
                <TableCell align="right">
                  <Button
                    onClick={addRow}
                    color="success"
                    variant="contained"
                    disabled={hasAnyRowErrors() || !!duplicateError}
                    startIcon={<Add fontSize="small" />}
                  >
                    Add
                  </Button>
                </TableCell>
              </TableRow>
            )
          }
        />

        {duplicateError && (
          <Box sx={{ color: "error.main", mt: 1 }}>
            <Typography variant="body2">{duplicateError}</Typography>
          </Box>
        )}
      </Box>
    );
  }
);

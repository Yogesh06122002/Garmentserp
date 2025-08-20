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
import { IFabricDtl, IGRNHeader } from "./GRNService";
import { FabricTypeDropdown } from "../../InventoryMasters/StockItem/FabricType/FabricTypeDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";
import { CountDropdown } from "../../InventoryMasters/StockItem/Count/CountDropdown";
import { DiaDropdown } from "../../InventoryMasters/StockItem/Dia/DiaDropdown";

interface IGRNFabricDtlProps {
  formik: FormikProps<IGRNHeader>;
}

export const GRNFabricDtl: React.FC<IGRNFabricDtlProps> = React.memo(
  ({ formik }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IFabricDtl;
    } | null>(null);

    const { values, setFieldValue, errors } = formik;
    const fabricDtl = values.fabricDtl || [];

    const handleEditChange = (
      index: number,
      field: keyof IFabricDtl,
      value: any
    ) => {
      const updated = [...fabricDtl];
      (updated[index] as any)[field] = value;
      setFieldValue("fabricDtl", updated);
    };

    const addRow = () => {
      const newRow: IFabricDtl = {
        grnFabricID: 0,
        brandID: 0,
        brandName: "",
        styleID: 0,
        styleName: "",
        fabricTypeID: 0,
        fabricTypeName: "",
        colourID: 0,
        colourName: "",
        countID: 0,
        countName: "",
        gsm: 0,
        gauge: 0,
        ll: 0,
        diaID: 0,
        diaName: "",
        qty: 0,
        RQty: 0,
        recRolls: 0,
        recQty: 0,
        uomID: 0,
        uomName: "",
        rate: 0,
      };
      const updated = [...fabricDtl, newRow];
      setFieldValue("fabricDtl", updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "brandID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...fabricDtl];
      updated.splice(index, 1);
      setFieldValue("fabricDtl", updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": { "50%": { opacity: 0 } },
    }));

    const getRowErrors = (rowIndex: number) => {
      const rowErrors = Array.isArray(errors.fabricDtl)
        ? errors.fabricDtl[rowIndex]
        : null;
      return rowErrors || null;
    };

    const hasAnyRowErrors = () => {
      return fabricDtl.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.fabricDtl === "string" ? errors.fabricDtl : null;

    return (
      <Box>
        <FxDataGrid
          rows={fabricDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "brandName",
              headerName: "Brand",
              hide: values.grnType === "Purchase - Without PO",
            },
            {
              field: "styleName",
              headerName: "Style",
              hide: values.grnType === "Purchase - Without PO",
            },
            {
              field: "fabricTypeID",
              headerName: "Fabric",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.fabricTypeName,
              renderEditCell: (row, index) => (
                <FabricTypeDropdown
                  value={row.fabricTypeID}
                  autoFocus
                  onChange={(_, value) => {
                    handleEditChange(index!, "fabricTypeID", value?.id);
                    handleEditChange(index!, "fabricTypeName", value?.name);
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
                  value={row.colourID}
                  autoFocus
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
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
              field: "countID",
              headerName: "Count",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.countName,
              renderEditCell: (row, index) => (
                <CountDropdown
                  value={row.countID}
                  autoFocus
                  onChange={(_, value) => {
                    handleEditChange(index!, "countID", value?.id);
                    handleEditChange(index!, "countName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "gsm",
              headerName: "GSM",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.gsm,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.gsm}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(index!, "gsm", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "gauge",
              headerName: "Gauge",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.gauge,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.gauge}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "gauge",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "ll",
              headerName: "LL",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.ll,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.ll}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(index!, "ll", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "diaID",
              headerName: "Dia",
              editable:
                values.grnType === "Purchase - Without PO" ? true : false,
              renderCell: (row) => row.diaName,
              renderEditCell: (row, index) => (
                <DiaDropdown
                  value={row.diaID}
                  autoFocus
                  onChange={(_, value) => {
                    handleEditChange(index!, "diaID", value?.id);
                    handleEditChange(index!, "diaName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "qty",
              headerName: "Qty",
              editable: true,
              hide: values.grnType === "Purchase - Without PO",
              renderCell: (row) => row.qty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.qty}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(index!, "qty", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "RQty",
              headerName: "RQty",
              editable: true,
              renderCell: (row) => row.RQty,
              hide: values.grnType === "Purchase - Without PO",
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.RQty}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(index!, "RQty", parseFloat(e.target.value))
                  }
                />
              ),
            },
            {
              field: "recRolls",
              headerName: "Rec Rolls",
              editable: true,
              hide: values.grnType === "Purchase - With PO",
              renderCell: (row) => row.recRolls ?? "",
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.recRolls ?? ""}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "recRolls",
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
              hide: values.grnType === "Purchase - With PO",
              renderCell: (row) => row.recQty ?? "",
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.recQty ?? ""}
                  autoFocus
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
              field: "uomName",
              headerName: "UOM",
            },
            {
              field: "rate",
              headerName: "Rate",
              editable: true,
              renderCell: (row) => row.rate,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.rate}
                  autoFocus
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
                      size="small"
                      color="error"
                      onClick={() => deleteRow(index!)}
                      tabIndex={-1}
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
                <TableCell colSpan={11} />
                <TableCell align="right">
                  <Button
                    onClick={addRow}
                    color="success"
                    variant="contained"
                    disabled={hasAnyRowErrors() || !!duplicateError}
                    startIcon={<Add />}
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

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
import { IGRNHeader, IAccDtl } from "./GRNService";
import { BrandDropdown } from "../../InventoryMasters/StockItem/Brand/BrandDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";
import { SizeDropdown } from "../../InventoryMasters/StockItem/Size/SizeDropdown";
import { AccTypeDropdown } from "../../InventoryMasters/StockItem/AccType/AccTypeDropdown";
import { AccDescDropdown } from "../../InventoryMasters/StockItem/AccDescription/AccDescDropdown";

interface GRNAccDtlProps {
  formik: FormikProps<IGRNHeader>;
}

export const GRNAccDtl: React.FC<GRNAccDtlProps> = React.memo(({ formik }) => {
  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: keyof IAccDtl;
  } | null>(null);

  const { values, setFieldValue, errors } = formik;
  const accDtl = values.accDtl || [];

  const handleEditChange = (
    index: number,
    field: keyof IAccDtl,
    value: any
  ) => {
    const updated = [...accDtl];
    (updated[index] as any)[field] = value;
    setFieldValue("accDtl", updated);
  };

  const addRow = () => {
    const newRow: IAccDtl = {
      grnAccID: 0,
      accTypeID: 0,
      accTypeName: "",
      brandID: 0,
      brandName: "",
      accDescID: 0,
      accDescName: "",
      colourID: 0,
      colourName: "",
      sizeID: 0,
      sizeName: "",
      balQty: 0,
      recQty: 0,
      uomID: 0,
      uomName: "",
      rate: 0,
    };
    const updated = [...accDtl, newRow];
    setFieldValue("accDtl", updated);
    setTimeout(() => {
      setEditCell({ rowIndex: updated.length - 1, column: "accTypeID" });
    }, 0);
  };

  const deleteRow = (index: number) => {
    const updated = [...accDtl];
    updated.splice(index, 1);
    setFieldValue("accDtl", updated);
  };

  const BlinkingIcon = styled(ErrorIcon)(() => ({
    animation: `blink 1s infinite`,
    "@keyframes blink": {
      "50%": { opacity: 0 },
    },
  }));

  const getRowErrors = (rowIndex: number) => {
    const rowErrors = Array.isArray(errors.accDtl)
      ? errors.accDtl[rowIndex]
      : null;
    return rowErrors || null;
  };

  const hasAnyRowErrors = () => {
    return accDtl.some((_, index) => {
      const rowErrors = getRowErrors(index);
      return rowErrors && Object.keys(rowErrors).length > 0;
    });
  };

  const duplicateError =
    typeof errors.accDtl === "string" ? errors.accDtl : null;

  return (
    <Box>
      <FxDataGrid
        rows={accDtl}
        editCell={editCell}
        setEditCell={setEditCell}
        stickyHeader
        showCellBorders
        columns={[
          {
            field: "accTypeID",
            headerName: "Acc Type",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            renderCell: (row) => row.accTypeName,
            renderEditCell: (row, index) => (
              <AccTypeDropdown
                value={row.accTypeID}
                autoFocus
                onChange={(_, value) => {
                  handleEditChange(index!, "accTypeID", value?.id);
                  handleEditChange(index!, "accTypeName", value?.name);
                }}
              />
            ),
          },
          {
            field: "brandID",
            headerName: "Brand",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            renderCell: (row) => row.brandName,
            renderEditCell: (row, index) => (
              <BrandDropdown
                value={row.brandID}
                autoFocus
                onChange={(_, value) => {
                  handleEditChange(index!, "brandID", value?.id);
                  handleEditChange(index!, "brandName", value?.name);
                }}
              />
            ),
          },
          {
            field: "accDescID",
            headerName: "Acc Description",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            renderCell: (row) => row.accDescName,
            renderEditCell: (row, index) => (
              <AccDescDropdown
                value={row.accDescID}
                autoFocus
                onChange={(_, value) => {
                  handleEditChange(index!, "accDescID", value?.id);
                  handleEditChange(index!, "accDescName", value?.name);
                }}
              />
            ),
          },
          {
            field: "colourID",
            headerName: "Colour",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            renderCell: (row) => row.colourName,
            renderEditCell: (row, index) => (
              <ColourDropdown
                value={row.colourID}
                onChange={(_, selected) => {
                  if (Array.isArray(selected) || !selected) {
                    handleEditChange(index!, "colourID", 0);
                    handleEditChange(index!, "colourName", "");
                    return;
                  }
                  handleEditChange(index!, "colourID", selected.id);
                  handleEditChange(index!, "colourName", selected.name);
                }}
                autoFocus
              />
            ),
          },
          {
            field: "sizeID",
            headerName: "Size",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            renderCell: (row) => row.sizeName,
            renderEditCell: (row, index) => (
              <SizeDropdown
                value={row.sizeID}
                autoFocus
                onChange={(_, selected) => {
                  if (Array.isArray(selected) || !selected) {
                    handleEditChange(index!, "sizeID", 0);
                    handleEditChange(index!, "sizeName", "");
                    return;
                  }
                  handleEditChange(index!, "sizeID", selected.id);
                  handleEditChange(index!, "sizeName", selected.name);
                }}
              />
            ),
          },
          {
            field: "balQty",
            headerName: "Bal. Qty",
            editable: values.grnType === "Purchase - Without PO" ? true : false,
            hide: values.grnType === "Purchase - Without PO",
            renderCell: (row) => row.balQty,
            renderEditCell: (row, index) => (
              <FxOutlinedInput
                type="number"
                autoFocus
                value={row.balQty}
                onChange={(e) =>
                  handleEditChange(index!, "balQty", parseFloat(e.target.value))
                }
              />
            ),
          },
          {
            field: "recQty",
            headerName: "Rec. Qty",
            editable: true,
            renderCell: (row) => row.recQty,
            renderEditCell: (row, index) => (
              <FxOutlinedInput
                type="number"
                autoFocus
                value={row.recQty}
                onChange={(e) =>
                  handleEditChange(index!, "recQty", parseFloat(e.target.value))
                }
              />
            ),
          },
          {
            field: "uomID",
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
              <TableCell colSpan={8} />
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
});

export default GRNAccDtl;

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  colors,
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
import { IPOHeader, IAccDtl } from "./POService";
import { BrandDropdown } from "../../InventoryMasters/StockItem/Brand/BrandDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";
import { SizeDropdown } from "../../InventoryMasters/StockItem/Size/SizeDropdown";
import { IDropdownOptions, Round } from "../../shared/shared.models";
import { AccHSNDropdown } from "../../StatutoryMasters/ItemHsn/AccHSNDropdown";
import { AccDescDropdown } from "../../InventoryMasters/StockItem/AccDescription/AccDescDropdown";
import HSNMappingDialog from "../../components/HSNMappingDialog";

interface POAccDtlProps {
  formik: FormikProps<IPOHeader>;
  totalNetAmount: number;
  uomDtl: IDropdownOptions;
}

export const POAccDtl: React.FC<POAccDtlProps> = React.memo(
  ({ formik, totalNetAmount, uomDtl }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IAccDtl;
    } | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const initialRow: IAccDtl = {
      poAccID: 0,
      poid: 0,
      accTypeID: 0,
      accTypeName: "",
      brandID: 0,
      brandName: "",
      accDescID: 0,
      accDesc: "",
      colourID: 0,
      colourName: "",
      sizeID: 0,
      sizeName: "",
      hsnid: 0,
      hsnCode: "",
      uomId: 0,
      uom: "",
      qty: 0,
      rate: 0,
      grossAmount: 0,
      igstPerc: 0,
      igstAmount: 0,
      incomePerc: 0,
      incomeAmount: 0,
      cgstPerc: 0,
      cgstAmount: 0,
      sgstPerc: 0,
      sgstAmount: 0,
    };
    const [selectedRow, setSelectedRow] = useState<IAccDtl>(initialRow);

    const { values, setFieldValue, errors } = formik;
    const accDtl = values.accDtl || [];

    const handleCellValueChange = (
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
        poAccID: 0,
        accTypeID: 0,
        accTypeName: "",
        brandID: 0,
        brandName: "",
        accDescID: 0,
        accDesc: "",
        colourID: 0,
        colourName: "",
        sizeID: 0,
        sizeName: "",
        hsnid: 0,
        hsnCode: "",
        qty: 0,
        uomId: uomDtl.id,
        uom: uomDtl.name,
        rate: 0,
        grossAmount: 0,
        poid: 0,
        igstPerc: 0,
        igstAmount: 0,
        incomePerc: 0,
        incomeAmount: 0,
        cgstPerc: 0,
        cgstAmount: 0,
        sgstPerc: 0,
        sgstAmount: 0,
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

    const totalQty = accDtl.reduce((sum, row) => sum + row.qty || 0, 0);
    const totalAmount = accDtl.reduce(
      (sum, row) => sum + row.qty * row.rate,
      0
    );

    const calcTotal = (item: IAccDtl) => {
      const index = accDtl.indexOf(item);
      const grossAmount = Round(item.qty * item.rate, 2);
      const assessable = Round(grossAmount, 6);
      const igstAmount = Round((assessable * item.igstPerc) / 100, 6);
      const cgstAmount = Round((assessable * item.cgstPerc) / 100, 6);
      const sgstAmount = Round((assessable * item.sgstPerc) / 100, 6);
      const netAmount = grossAmount + cgstAmount + sgstAmount;
      setFieldValue(`accDtl[${index}].netAmount`, netAmount);
      setFieldValue(`accDtl[${index}].qty`, item.qty);
      setFieldValue(`accDtl[${index}].grossAmount`, grossAmount);
      setFieldValue(`accDtl[${index}].expenseAmount`, 0);
      setFieldValue(`accDtl[${index}].assessableValue`, assessable);
      setFieldValue(`accDtl[${index}].igstAmount`, igstAmount);
      setFieldValue(`accDtl[${index}].incomeAmount`, 0);
      setFieldValue(`accDtl[${index}].cgstAmount`, cgstAmount);
      setFieldValue(`accDtl[${index}].sgstAmount`, sgstAmount);
      return item;
    };

    useEffect(() => {
      const handler = setTimeout(() => {
        accDtl.map((row) => {
          calcTotal(row);
        });
      });
      return () => clearTimeout(handler);
    }, [totalNetAmount]);

    const handleQtyChange = (index: number, value?: number | null) => {
      const row = accDtl[index];
      if (value) {
        handleCellValueChange(index, "qty", value);
        row.qty = value;
      } else {
        handleCellValueChange(index, "qty", 0);
        row.qty = 0;
      }
      calcTotal(row);
    };

    const handleRateChange = (index: number, value?: number | null) => {
      const row = accDtl[index];
      if (value) {
        handleCellValueChange(index, "rate", value);
        row.rate = value;
      } else {
        handleCellValueChange(index, "rate", 0);
        row.rate = 0;
      }
      calcTotal(row);
    };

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
              editable: true,
              renderCell: (row) => row.accTypeName,
              renderEditCell: (row, index) => (
                <AccHSNDropdown
                  value={row.accTypeID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "accTypeID", value?.id);
                    handleCellValueChange(index!, "accTypeName", value?.name);
                    handleCellValueChange(index!, "hsnid", value?.hsnid);
                    handleCellValueChange(index!, "hsnCode", value?.hsnCode);
                  }}
                />
              ),
            },
            {
              field: "brandID",
              headerName: "Brand",
              editable: true,
              renderCell: (row) => row.brandName,
              renderEditCell: (row, index) => (
                <BrandDropdown
                  value={row.brandID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "brandID", value?.id);
                    handleCellValueChange(index!, "brandName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "accDescID",
              headerName: "Description",
              editable: true,
              renderCell: (row) => row.accDesc,
              renderEditCell: (row, index) => (
                <AccDescDropdown
                  value={row.accDescID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "accDescID", value?.id);
                    handleCellValueChange(index!, "accDesc", value?.name);
                  }}
                />
              ),
            },
            {
              field: "colourID",
              headerName: "Colour",
              editable: true,
              renderCell: (row) => row.colourName,
              renderEditCell: (row, index) => (
                <ColourDropdown
                  value={row.colourID}
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleCellValueChange(index!, "colourID", 0);
                      handleCellValueChange(index!, "colourName", "");
                      return;
                    }
                    handleCellValueChange(index!, "colourID", selected.id);
                    handleCellValueChange(index!, "colourName", selected.name);
                  }}
                  autoFocus
                />
              ),
            },
            {
              field: "sizeID",
              headerName: "Size",
              editable: true,
              renderCell: (row) => row.sizeName,
              renderEditCell: (row, index) => (
                <SizeDropdown
                  value={row.sizeID}
                  autoFocus
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleCellValueChange(index!, "sizeID", 0);
                      handleCellValueChange(index!, "sizeName", "");
                      return;
                    }
                    handleCellValueChange(index!, "sizeID", selected.id);
                    handleCellValueChange(index!, "sizeName", selected.name);
                  }}
                />
              ),
            },
            {
              field: "hsnCode",
              headerName: "HSNCode",
              renderCell: (row) => row.hsnCode,
              editable: true,
              renderEditCell: (row, index) => {
                if (row.hsnCode !== "") {
                  return <span>{row.hsnCode}</span>;
                }
                return (
                  <FxOutlinedInput
                    value={row.hsnCode}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.ctrlKey && e.key.toLowerCase() === "i") {
                        setSelectedRow(row);
                        setTimeout(() => setOpen(true), 10);
                        setCurrentIndex(index!);
                      }
                    }}
                  />
                );
              },
            },
            {
              field: "qty",
              headerName: "Qty",
              editable: true,
              renderCell: (row) => row.qty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.qty || ""}
                  slotProps={{
                    input: {
                      sx: {
                        textAlign: "right",
                      },
                    },
                  }}
                  onChange={(_event) => {
                    handleQtyChange(index!, Number(_event.target.value));
                  }}
                  onBlur={() => {
                    setEditCell(null);
                  }}
                />
              ),
            },
            {
              field: "uom",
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
                  value={row.rate || ""}
                  slotProps={{
                    input: {
                      sx: {
                        textAlign: "right",
                      },
                    },
                  }}
                  onChange={(_event) =>
                    handleRateChange(index!, Number(_event.target.value))
                  }
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "grossAmount",
              headerName: "Gross Amount",
              renderCell: (row) => (row.qty * row.rate).toFixed(2),
            },
            {
              headerName: "Action",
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
            <TableRow
              sx={{
                "& .MuiTableCell-root": {
                  border: "1px solid #ccc",
                  backgroundColor: colors.grey[200],
                  color: colors.pink[500],
                },
              }}
            >
              <TableCell align="center" colSpan={6}>
                <Typography variant="body1">
                  <b>*** Grand Total ***</b>
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" align="right">
                  <b>{totalQty.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell colSpan={3}>
                <Typography variant="body1" align="right">
                  <b>{totalAmount.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Button
                  variant="contained"
                  color="success"
                  disabled={Boolean(
                    (errors.fabricDtl && errors.fabricDtl.length > 0) ||
                      hasAnyRowErrors()
                  )}
                  startIcon={<Add fontSize="small" />}
                  onClick={addRow}
                >
                  Add
                </Button>
              </TableCell>
            </TableRow>
          }
        />

        {duplicateError && (
          <Box sx={{ color: "error.main", mt: 1 }}>
            <Typography variant="body2">{duplicateError}</Typography>
          </Box>
        )}
        <HSNMappingDialog
          open={open}
          onClose={() => {
            setOpen(false);
            setTimeout(() => {
              setEditCell({ rowIndex: currentIndex!, column: "qty" });
            }, 0);
          }}
          stockType={"Accessories"}
          onSuccess={(hsnCode, hsnId) => {
            if (currentIndex !== null) {
              handleCellValueChange(currentIndex, "hsnCode", hsnCode);
              handleCellValueChange(currentIndex, "hsnid", hsnId);
            }
            setOpen(false);
            setCurrentIndex(null);
          }}
          brandID={selectedRow.brandID}
          brandName={selectedRow.brandName}
          accTypeID={selectedRow.accTypeID}
          accessoryTypeName={selectedRow.accTypeName}
          accDescID={selectedRow.accDescID}
          accTypeDescName={selectedRow.accDesc}
        />
      </Box>
    );
  }
);

export default POAccDtl;

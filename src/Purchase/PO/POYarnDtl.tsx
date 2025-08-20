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
import { IPOHeader, IYarnDtl } from "./POService";
import { CountDropdown } from "../../InventoryMasters/StockItem/Count/CountDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";
import { IDropdownOptions, Round } from "../../shared/shared.models";
import HSNMappingDialog from "../../components/HSNMappingDialog";

export interface IPOYarnsDtlProps {
  formik: FormikProps<IPOHeader>;
  totalNetAmount: number;
  uomDtl: IDropdownOptions;
}

export const POYarnDtl: React.FC<IPOYarnsDtlProps> = React.memo(
  ({ formik, totalNetAmount, uomDtl }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IYarnDtl;
    } | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const initialRow: IYarnDtl = {
      poid: 0,
      poYarnID: 0,
      colourID: 0,
      colourName: "",
      countID: 0,
      countName: "",
      hsnid: 0,
      hsnCode: "",
      uomId: 0,
      uom: "",
      bagWt: 0,
      bagCount: 0,
      qty: 0,
      rate: 0,
      grossAmount: 0,
      igstPerc: 0,
      igstAmount: 0,
      incomePerc: 0,
      incomeAmount: 0,
      netAmount: 0,
      cgstPerc: 0,
      cgstAmount: 0,
      sgstPerc: 0,
      sgstAmount: 0,
    };
    const [selectedRow, setSelectedRow] = useState<IYarnDtl>(initialRow);

    const { values, setFieldValue, errors } = formik;

    const yarnDtl = values.yarnDtl || [];

    const handleCellValueChange = (
      index: number,
      field: keyof IYarnDtl,
      value: any
    ) => {
      const updated = [...yarnDtl];
      (updated[index] as any)[field] = value;
      setFieldValue(`yarnDtl`, updated);
    };

    const addRow = () => {
      const newRow: IYarnDtl = {
        poYarnID: 0,
        colourName: "",
        colourID: 0,
        countName: "",
        countID: 0,
        qty: 0,
        rate: 0,
        grossAmount: 0,
        hsnCode: "",
        hsnid: 0,
        bagWt: 0,
        bagCount: 0,
        uomId: uomDtl.id,
        uom: uomDtl.name,
        poid: 0,
        igstPerc: 0,
        igstAmount: 0,
        incomePerc: 0,
        incomeAmount: 0,
        netAmount: 0,
        cgstPerc: 0,
        cgstAmount: 0,
        sgstPerc: 0,
        sgstAmount: 0,
      };
      const newIndex = values.yarnDtl.length;
      setFieldValue(`yarnDtl`, [...yarnDtl, newRow]);
      setTimeout(() => {
        setEditCell({ rowIndex: newIndex, column: "countID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...yarnDtl];
      updated.splice(index, 1);
      setFieldValue(`yarnDtl`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const poYarnErrors = Array.isArray(errors.yarnDtl) ? errors.yarnDtl : [];

      const rowError = poYarnErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const hasAnyRowErrors = () => {
      const poYarns = formik.values.yarnDtl ?? [];
      return poYarns.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.yarnDtl === "string" ? errors.yarnDtl : null;

    const totalBagCount = yarnDtl.reduce(
      (sum, row) => sum + row.bagCount || 0,
      0
    );
    const totalQty = yarnDtl.reduce((sum, row) => sum + row.qty || 0, 0);
    const totalAmount = yarnDtl.reduce(
      (sum, row) => sum + row.qty * row.rate,
      0
    );

    const calcTotal = (item: IYarnDtl) => {
      const index = yarnDtl.indexOf(item);
      const grossAmount = Round(item.qty * item.rate, 2);
      const assessable = Round(grossAmount, 6);
      const igstAmount = Round((assessable * item.igstPerc) / 100, 6);
      const cgstAmount = Round((assessable * item.cgstPerc) / 100, 6);
      const sgstAmount = Round((assessable * item.sgstPerc) / 100, 6);
      const netAmount = grossAmount + cgstAmount + sgstAmount;
      setFieldValue(`yarnDtl[${index}].netAmount`, netAmount);
      setFieldValue(`yarnDtl[${index}].qty`, item.qty);
      setFieldValue(`yarnDtl[${index}].grossAmount`, grossAmount);
      setFieldValue(`yarnDtl[${index}].igstAmount`, igstAmount);
      setFieldValue(`yarnDtl[${index}].incomeAmount`, 0);
      setFieldValue(`yarnDtl[${index}].cgstAmount`, cgstAmount);
      setFieldValue(`yarnDtl[${index}].sgstAmount`, sgstAmount);
      return item;
    };

    useEffect(() => {
      const handler = setTimeout(() => {
        yarnDtl.map((row) => {
          calcTotal(row);
        });
      });
      return () => clearTimeout(handler);
    }, [totalNetAmount]);

    const handleQtyChange = (index: number, value?: number | null) => {
      const row = yarnDtl[index];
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
      const row = yarnDtl[index];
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
          rows={yarnDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "countID",
              headerName: "Count",
              editable: true,
              renderCell: (row) => row.countName,
              renderEditCell: (row, index) => (
                <CountDropdown
                  autoFocus
                  value={row.countID}
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "countID", value?.id);
                    handleCellValueChange(index!, "countName", value?.name);
                    handleCellValueChange(index!, "hsnid", value?.hsnid);
                    handleCellValueChange(index!, "hsnCode", value?.hsnCode);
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
                  value={row.colourID ?? 0}
                  autoFocus
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleCellValueChange(index!, "colourID", 0);
                      handleCellValueChange(index!, "colourName", "");
                      return;
                    }
                    handleCellValueChange(index!, "colourID", selected.id);
                    handleCellValueChange(index!, "colourName", selected.name);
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
              field: "bagWt",
              headerName: "Wtg Bag",
              editable: true,
              renderCell: (row) => row.bagWt,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.bagWt || ""}
                  onChange={(e) => {
                    const bagWgt = parseFloat(e.target.value) || 0;
                    handleCellValueChange(index!, "bagWt", bagWgt);
                    const bagCount = yarnDtl[index!].bagCount || 0;
                    handleCellValueChange(index!, "qty", bagWgt * bagCount);
                  }}
                />
              ),
            },
            {
              field: "bagCount",
              headerName: "NoOfBag",
              editable: true,
              renderCell: (row) => row.bagCount,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.bagCount || ""}
                  onChange={(e) => {
                    const bagCount = parseInt(e.target.value) || 0;
                    handleCellValueChange(index!, "bagCount", bagCount);
                    const bagWgt = yarnDtl[index!].bagWt || 0;
                    handleCellValueChange(index!, "qty", bagWgt * bagCount);
                  }}
                />
              ),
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
              headerName: "Uom",
              renderCell: (row) => row.uom,
            },
            {
              field: "rate",
              headerName: "Rate",
              editable: true,
              renderCell: (row) => (Number(row.rate) || 0).toFixed(2),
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
              headerName: "Amount",
              renderCell: (row) =>
                ((Number(row.qty) || 0) * (Number(row.rate) || 0)).toFixed(2),
            },
            {
              headerName: "Action",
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
            <TableRow
              sx={{
                "& .MuiTableCell-root": {
                  border: "1px solid #ccc",
                  backgroundColor: colors.grey[200],
                  color: colors.pink[500],
                },
              }}
            >
              <TableCell align="center" colSpan={4}>
                <Typography variant="body1">
                  <b>*** Grand Total ***</b>
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" align="right">
                  <b>{totalBagCount}</b>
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
                    (errors.yarnDtl && errors.yarnDtl.length > 0) ||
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
              setEditCell({ rowIndex: currentIndex!, column: "bagWt" });
            }, 0);
          }}
          stockType={"Yarn"}
          onSuccess={(hsnCode, hsnId) => {
            if (currentIndex !== null) {
              handleCellValueChange(currentIndex, "hsnCode", hsnCode);
              handleCellValueChange(currentIndex, "hsnid", hsnId);
            }
            setOpen(false);
            setCurrentIndex(null);
          }}
          countID={selectedRow.countID}
          countName={selectedRow.countName}
        />
      </Box>
    );
  }
);

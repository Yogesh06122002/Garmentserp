/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  colors,
  IconButton,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import Delete from "@mui/icons-material/Delete";
import ErrorIcon from "@mui/icons-material/Error";
import { styled } from "@mui/system";
import { FormikProps } from "formik";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { IBillYarnDtl, IPurBillHeader } from "./PurchaseBillService";
import { Round } from "../../shared/shared.models";

export interface BillYarnDtlProps {
  formik: FormikProps<IPurBillHeader>;
  totalAmount: number;
  isSameState: boolean;
  assessableAmount: number;
  totalNetAmount: number;
}

export const BillYarnDtl: React.FC<BillYarnDtlProps> = React.memo(
  ({ formik, totalAmount, isSameState, assessableAmount, totalNetAmount }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IBillYarnDtl;
    } | null>(null);

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const { values, setFieldValue, errors } = formik;
    const dtl = values.billYarnDtl || [];
    const taxes = values.purBillTax;
    const expBeforeTax = taxes.filter((s) => s.flg === "BEFORESUBTOTAL");

    const handleEditChange = (
      index: number,
      field: keyof IBillYarnDtl,
      value: any
    ) => {
      const updated = [...dtl];
      (updated[index] as any)[field] = value;
      setFieldValue("billYarnDtl", updated);
    };

    const calcTotal = (item: IBillYarnDtl) => {
      const index = billYarnDtl.indexOf(item);
      const amount = Round(item.qty * item.rate, 2);
      const discAmount = Round((amount * item.itemDiscPerc) / 100, 2);
      const grossAmount = amount + discAmount;

      const expBeforeAmount = Number(
        expBeforeTax
          .filter((x) => x.isPercentage)
          .reduce((sum, row) => sum + (totalAmount * row.value) / 100, 0)
          .toFixed(2)
      );

      const subTotAmount = totalAmount + expBeforeAmount;

      const addDedRows = taxes.map((x, i) => {
        if (x.isPercentage) {
          let amt = 0;

          if (x.flg === "BEFORESUBTOTAL") {
            amt = (totalAmount * x.value) / 100;
          } else if (x.flg === "AFTERSUBTOTAL") {
            amt = (subTotAmount * x.value) / 100;
          } else {
            amt = (assessableAmount * x.value) / 100;
          }

          const roundingMethod = x.roundingMethod;

          if (roundingMethod === "Normal Rounding") {
            amt = Math.round(amt);
          } else if (roundingMethod === "Upward Rounding") {
            amt = Math.ceil(amt);
          } else if (roundingMethod === "Downward Rounding") {
            amt = Math.floor(amt);
          } else {
            amt = Round(amt, 2);
          }
          setFieldValue(`purBillTax[${i}].amount`, amt);
          x.amount = amt;
        }

        return x;
      });

      const expenseAmount = addDedRows
        .filter((x) => x.flg !== "INCOMES")
        .reduce((sum, row) => sum + row.amount, 0);
      const incomeAmount = addDedRows
        .filter((x) => x.flg === "INCOMES")
        .reduce((sum, row) => sum + row.amount, 0);

      const expPerItem = Round(
        (expenseAmount * grossAmount) / totalAmount || 0,
        6
      );
      const assessable = Round(grossAmount + expPerItem, 6);
      const igstAmount = Round((assessable * item.igstPerc) / 100, 2);
      const cgstAmount = Round((assessable * item.cgstPerc) / 100, 2);
      const sgstAmount = Round((assessable * item.sgstPerc) / 100, 2);
      const incPerItem = Round(
        (incomeAmount * grossAmount) / totalAmount || 0,
        6
      );
      if (isSameState) {
        const netAmount =
          grossAmount + expPerItem + cgstAmount + sgstAmount + incPerItem;
        setFieldValue(`billYarnDtl[${index}].netAmount`, netAmount);
      } else {
        const netAmount = grossAmount + expPerItem + igstAmount + incPerItem;
        setFieldValue(`billYarnDtl[${index}].netAmount`, netAmount);
      }
      setFieldValue(`billYarnDtl[${index}].qty`, item.qty);
      setFieldValue(`billYarnDtl[${index}].grossAmount`, grossAmount);
      setFieldValue(`billYarnDtl[${index}].expenseAmount`, expPerItem);
      setFieldValue(`billYarnDtl[${index}].assessableValue`, assessable);
      setFieldValue(`billYarnDtl[${index}].itemDiscAmt`, discAmount);
      setFieldValue(`billYarnDtl[${index}].igstAmount`, igstAmount);
      setFieldValue(`billYarnDtl[${index}].incomeAmount`, incPerItem);
      setFieldValue(`billYarnDtl[${index}].cgstAmount`, cgstAmount);
      setFieldValue(`billYarnDtl[${index}].sgstAmount`, sgstAmount);
      return item;
    };

    useEffect(() => {
      const handler = setTimeout(() => {
        billYarnDtl.map((row) => {
          calcTotal(row);
        });
      });
      return () => clearTimeout(handler);
    }, [totalNetAmount]);

    const handleRateChange = (index: number, value?: number | null) => {
      const row = billYarnDtl[index];
      if (value) {
        handleEditChange(index, "rate", value);
        row.rate = value;
      } else {
        handleEditChange(index, "rate", 0);
        row.rate = 0;
      }
      calcTotal(row);
    };

    const deleteRow = (index: number) => {
      const updated = [...dtl];
      updated.splice(index, 1);
      setFieldValue("billYarnDtl", updated);
    };

    const getRowErrors = (rowIndex: number) => {
      const dtlErrors = Array.isArray(errors.billYarnDtl)
        ? errors.billYarnDtl
        : [];
      const rowError = dtlErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const billYarnDtl = values.billYarnDtl;

    const totalBillqty = billYarnDtl.reduce(
      (sum, row) => sum + Number(row.qty),
      0
    );

    return (
      <Box>
        <FxDataGrid
          rows={dtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "slNo",
              headerName: "Sl No",
            },
            {
              field: "grnNo",
              headerName: "GRN No",
            },
            {
              field: "partyDCNo",
              headerName: "Party DCNo",
            },
            {
              field: "countName",
              headerName: "Count",
            },
            {
              field: "brandname",
              headerName: "Brand",
            },
            {
              field: "colourName",
              headerName: "Colour",
            },
            {
              field: "sizeName",
              headerName: "Size",
            },
            {
              field: "hsnCode",
              headerName: "HSN Code",
            },
            {
              field: "qty",
              headerName: "qty",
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
                  onChange={(_event) =>
                    handleRateChange(index!, Number(_event.target.value))
                  }
                />
              ),
            },
            {
              field: "grossAmount",
              headerName: "Amount",
              align: "right",
              headerAlign: "right",
              renderCell: (row) => <span>{row.grossAmount?.toFixed(2)}</span>,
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
              <TableCell align="center" colSpan={6}>
                <Typography variant="body1">
                  <b>*** Grand Total ***</b>
                </Typography>
              </TableCell>
              <TableCell></TableCell>
              <TableCell colSpan={1} />
              <TableCell>
                <Typography variant="body1" align="right">
                  <b>{totalBillqty?.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell colSpan={2}>
                <Typography variant="body1" align="right">
                  <b>{totalAmount?.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell></TableCell>
            </TableRow>
          }
        />
        {errors.billYarnDtl && typeof errors.billYarnDtl === "string" && (
          <Typography color="error">{errors.billYarnDtl}</Typography>
        )}
      </Box>
    );
  }
);

export default BillYarnDtl;

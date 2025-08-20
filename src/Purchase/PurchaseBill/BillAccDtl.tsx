/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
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
import { IPurBillHeader, IBillAccDtl } from "./PurchaseBillService";

export interface BillAccDtlProps {
  formik: FormikProps<IPurBillHeader>;
  totalAmount: number;
}

export const BillAccDtl: React.FC<BillAccDtlProps> = React.memo(
  ({ formik,totalAmount }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IBillAccDtl;
    } | null>(null);

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const { values, setFieldValue, errors } = formik;
    const billAccDtl = values.billAccDtl || [];

    const handleEditChange = (
      index: number,
      field: keyof IBillAccDtl,
      value: any
    ) => {
      const updated = [...billAccDtl];
      (updated[index] as any)[field] = value;
      setFieldValue("billAccDtl", updated);
    };

    const deleteRow = (index: number) => {
      const updated = [...billAccDtl];
      updated.splice(index, 1);
      setFieldValue("billAccDtl", updated);
    };

    const getRowErrors = (rowIndex: number) => {
      const dtlErrors = Array.isArray(errors.billAccDtl)
        ? errors.billAccDtl
        : [];
      return dtlErrors[rowIndex] || null;
    };

    const totalQty = billAccDtl.reduce((sum, row) => sum + Number(row.qty), 0);

    return (
      <Box>
        <FxDataGrid
          rows={billAccDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            { field: "slNo", headerName: "Sl No" },
            { field: "grnNo", headerName: "GRN No" },
            { field: "partyDCNo", headerName: "Party DC No" },
            { field: "accType", headerName: "Type" },
            { field: "brandName", headerName: "Brand" },
            { field: "accDesc", headerName: "Accessory Description" },
            { field: "colourName", headerName: "Colour" },
            { field: "sizeName", headerName: "Size" },
            { field: "hsnCode", headerName: "HSN Code" },
            {
              field: "qty",
              headerName: "Qty",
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
                  onChange={(e) =>
                    handleEditChange(index!, "rate", parseFloat(e.target.value))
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
              <TableCell align="center" colSpan={9}>
                <Typography variant="body1">
                  <b>*** Grand Total ***</b>
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" align="right">
                  <b>{totalQty?.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell colSpan={2}>
                <Typography variant="body1" align="right">
                  <b>{totalAmount?.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell />
            </TableRow>
          }
        />
        {errors.billAccDtl && typeof errors.billAccDtl === "string" && (
          <Typography color="error">{errors.billAccDtl}</Typography>
        )}
      </Box>
    );
  }
);

export default BillAccDtl;

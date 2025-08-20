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
import { IPurBillHeader, IBillFabricDtl } from "./PurchaseBillService";

export interface BillFabricDtlProps {
  formik: FormikProps<IPurBillHeader>;
  totalAmount: number;
}

export const BillFabricDtl: React.FC<BillFabricDtlProps> = React.memo(
  ({ formik, totalAmount }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IBillFabricDtl;
    } | null>(null);

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const { values, setFieldValue, errors } = formik;
    const billFabricDtl = values.billFabricDtl || [];

    const handleEditChange = (
      index: number,
      field: keyof IBillFabricDtl,
      value: any
    ) => {
      const updated = [...billFabricDtl];
      (updated[index] as any)[field] = value;
      setFieldValue("billFabricDtl", updated);
    };

    const deleteRow = (index: number) => {
      const updated = [...billFabricDtl];
      updated.splice(index, 1);
      setFieldValue("billFabricDtl", updated);
    };

    const getRowErrors = (rowIndex: number) => {
      const dtlErrors = Array.isArray(errors.billFabricDtl)
        ? errors.billFabricDtl
        : [];
      return dtlErrors[rowIndex] || null;
    };

    const totalBillqty = billFabricDtl.reduce(
      (sum, row) => sum + Number(row.qty),
      0
    );

    return (
      <Box>
        <FxDataGrid
          rows={billFabricDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            { field: "slNo", headerName: "Sl No" },
            { field: "grnNo", headerName: "GRN No" },
            { field: "partyDCNo", headerName: "Party DC No" },
            { field: "lotNo", headerName: "Lot No" },
            { field: "diaName", headerName: "Dia" },
            { field: "fabDesc", headerName: "Fabric Description" },
            { field: "colourName", headerName: "Colour" },
            { field: "sizeName", headerName: "Size" },
            { field: "hsnCode", headerName: "HSN Code" },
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
              <TableCell colSpan={1}>
                <Typography variant="body1" align="right">
                  <b>{totalBillqty?.toFixed(2)}</b>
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
        {errors.billFabricDtl && typeof errors.billFabricDtl === "string" && (
          <Typography color="error">{errors.billFabricDtl}</Typography>
        )}
      </Box>
    );
  }
);

export default BillFabricDtl;

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  MenuItem,
  Select,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  FormControl,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import ErrorIcon from "@mui/icons-material/Error";
import { styled } from "@mui/system";
import { FormikProps } from "formik";
import dayjs, { Dayjs } from "dayjs";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxDatePicker } from "../../components/FxDatePicker";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { IVoucherConfigTypeAdd, IVoucherSetup } from "./VoucherSetupService";

interface VoucherConfigTypeProps {
  formik: FormikProps<IVoucherSetup>;
  minDate: Dayjs | null;
  maxDate: Dayjs | null;
}

const BlinkingIcon = styled(ErrorIcon)(() => ({
  animation: `blink 1s infinite`,
  "@keyframes blink": {
    "50%": { opacity: 0 },
  },
}));

export const VoucherConfigType: React.FC<VoucherConfigTypeProps> = React.memo(
  ({ formik, minDate, maxDate }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IVoucherConfigTypeAdd;
    } | null>(null);

    const { values, setFieldValue, errors } = formik;
    const rows = values.voucherConfigTypeAdd || [];

    const handleEditChange = (
      index: number,
      field: keyof IVoucherConfigTypeAdd,
      value: any
    ) => {
      const updated = [...rows];
      (updated[index] as any)[field] = value;
      setFieldValue("voucherConfigTypeAdd", updated);
    };

    const deleteRow = (index: number) => {
      const updated = [...rows];
      updated.splice(index, 1);
      setFieldValue("voucherConfigTypeAdd", updated);
    };

    const addRow = () => {
      const updated = [...rows];
      updated.push({
        voucherConfigID: 0,
        applicableFrom: "",
        startNo: 0,
        periodicity: "",
        prefix: "",
        suffix: "",
        showZeros: false,
        numbering: "",
        numberOfDigits: 0,
      });
      setFieldValue("voucherConfigTypeAdd", updated);
      setTimeout(() => {
        setEditCell({
          rowIndex: updated.length - 1,
          column: "applicableFrom",
        });
      }, 0);
    };

    const getRowErrors = (rowIndex: number) => {
      const rowError = Array.isArray(errors.voucherConfigTypeAdd)
        ? errors.voucherConfigTypeAdd[rowIndex]
        : null;
      return rowError && typeof rowError === "object" ? rowError : null;
    };

    return (
      <Box>
        <FxDataGrid
          rows={rows}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "applicableFrom",
              headerName: "Applicable From",
              editable: true,
              renderCell: (row) =>
                row.applicableFrom
                  ? dayjs(row.applicableFrom).format("DD-MM-YYYY")
                  : "",
              renderEditCell: (row, index) => (
                <FxDatePicker
                  autoFocus
                  value={
                    row.applicableFrom ? dayjs(row.applicableFrom) : null
                  }
                  onChange={(date) =>
                    handleEditChange(
                      index!,
                      "applicableFrom",
                      date?.toISOString() || ""
                    )
                  }
                  minDate={minDate!}
                  maxDate={maxDate!}
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "startNo",
              headerName: "Start No",
              editable: true,
              renderCell: (row) => row.startNo,
              renderEditCell: (row, index) => (
                <TextField
                  type="number"
                  autoFocus
                  value={row.startNo}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "startNo",
                      parseInt(e.target.value)
                    )
                  }
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "periodicity",
              headerName: "Periodicity",
              editable: true,
              renderCell: (row) => row.periodicity,
              renderEditCell: (row, index) => (
                <FormControl fullWidth>
                  <Select
                    value={row.periodicity}
                    onChange={(e) =>
                      handleEditChange(index!, "periodicity", e.target.value)
                    }
                    autoFocus
                    onBlur={() => setEditCell(null)}
                  >
                    <MenuItem value="Yearly">Yearly</MenuItem>
                    <MenuItem value="Quarterly">Quarterly</MenuItem>
                    <MenuItem value="Monthly">Monthly</MenuItem>
                  </Select>
                </FormControl>
              ),
            },
            {
              field: "prefix",
              headerName: "Prefix",
              editable: true,
              renderCell: (row) => row.prefix,
              renderEditCell: (row, index) => (
                <TextField
                  autoFocus
                  value={row.prefix}
                  onChange={(e) =>
                    handleEditChange(index!, "prefix", e.target.value)
                  }
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "suffix",
              headerName: "Suffix",
              editable: true,
              renderCell: (row) => row.suffix,
              renderEditCell: (row, index) => (
                <TextField
                  autoFocus
                  value={row.suffix}
                  onChange={(e) =>
                    handleEditChange(index!, "suffix", e.target.value)
                  }
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "numbering",
              headerName: "Numbering",
              editable: true,
              renderCell: (row) => row.numbering,
              renderEditCell: (row, index) => (
                <Select
                  value={row.numbering}
                  onChange={(e) =>
                    handleEditChange(index!, "numbering", e.target.value)
                  }
                  autoFocus
                  fullWidth
                >
                  <MenuItem value="Automatic">Automatic</MenuItem>
                  <MenuItem value="Manual">Manual</MenuItem>
                </Select>
              ),
            },
            {
              field: "showZeros",
              headerName: "Show Zeros",
              editable: true,
              renderCell: (row) => (row.showZeros ? "Yes" : "No"),
              renderEditCell: (row, index) => (
                <Checkbox
                  checked={row.showZeros}
                  onChange={(e) =>
                    handleEditChange(index!, "showZeros", e.target.checked)
                  }
                  autoFocus
                />
              ),
            },
            {
              field: "numberOfDigits",
              headerName: "No. of Digits",
              editable: true,
              renderCell: (row) => row.numberOfDigits,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  value={row.numberOfDigits || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^\d*$/.test(val)) {
                      handleEditChange(index!, "numberOfDigits", Number(val));
                    }
                  }}
                  autoFocus
                  onBlur={() => setEditCell(null)}
                />
              ),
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
            <TableRow>
              <TableCell colSpan={8}></TableCell>
              <TableCell align="right">
                <Button
                  onClick={addRow}
                  color="success"
                  variant="contained"
                  startIcon={<Add fontSize="small" />}
                >
                  Add
                </Button>
              </TableCell>
            </TableRow>
          }
        />
      </Box>
    );
  }
);

export default VoucherConfigType;

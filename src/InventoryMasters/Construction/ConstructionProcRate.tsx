/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { FormikProps } from "formik";
import {
  Box,
  Button,
  IconButton,
  styled,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add, Delete, Error as ErrorIcon } from "@mui/icons-material";
import { IConstProcessRates, IConstruction } from "./ConstructionService";
import { FxDataGrid } from "../../components/FxDataGrid";
import { ProcessDropdown } from "../Process/ProcessDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";

interface ConstructionProcRateProps {
  formik: FormikProps<IConstruction>;
  styleIndex: number;
}

const ConstructionProcRate: React.FC<ConstructionProcRateProps> = React.memo(
  ({ formik, styleIndex }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstProcessRates;
    } | null>(null);

    const { values, setFieldValue } = formik;
    const processRates = values!.styles![styleIndex].processRates!;

    const handleEditChange = (
      index: number,
      field: keyof IConstProcessRates,
      value: any
    ) => {
      const updated = [...(processRates || [])];
      (updated[index] as any)[field] = value;
      setFieldValue(`styles[${styleIndex}].processRates`, updated);
    };

    const addRow = () => {
      const updated = [...(processRates || [])];
      updated.push({
        processID: 0,
        processName: "",
        rate: 0,
        styleID: 0,
      });
      setFieldValue(`styles[${styleIndex}].processRates`, updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "processID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [
        ...((values?.styles && values.styles[styleIndex]?.processRates) || []),
      ];
      updated.splice(index, 1);
      setFieldValue(`styles[${styleIndex}].processRates`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": {
          opacity: 0,
        },
      },
    }));

    type StyleErrors = {
      processRates?: Array<Partial<Record<keyof IConstProcessRates, string>>>;
    };

    const styleErrors = formik.errors.styles?.[styleIndex] as
      | StyleErrors
      | string
      | undefined;
    const getRowErrors = (rowIndex: number) => {
      let processErrors: Array<
        Partial<Record<keyof IConstProcessRates, string>>
      > = [];

      if (
        styleErrors &&
        typeof styleErrors !== "string" &&
        Array.isArray(styleErrors.processRates)
      ) {
        processErrors = styleErrors.processRates;
      }

      const rowError = processErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const hasAnyRowErrors = () => {
      const processRates =
        formik.values.styles?.[styleIndex]?.processRates ?? [];
      return processRates.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof styleErrors !== "string" &&
      typeof styleErrors?.processRates === "string"
        ? styleErrors.processRates
        : null;

    return (
      <Box>
        <FxDataGrid
          rows={processRates || []}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "processID",
              headerName: "Process",
              editable: true,
              renderCell: (row) => row.processName,
              renderEditCell: (row, index) => (
                <ProcessDropdown
                  value={row.processID}
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleEditChange(index!, "processID", 0);
                      handleEditChange(index!, "processName", "");
                      return;
                    }

                    handleEditChange(index!, "processID", selected.id);
                    handleEditChange(index!, "processName", selected.name);
                  }}
                  autoFocus
                />
              ),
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
              editable: false,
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
                              <li key={key}>{val}</li>
                            ))}
                          </ol>
                        }
                        arrow
                      >
                        <IconButton color="secondary" tabIndex={-1}>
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
              <TableCell colSpan={2}></TableCell>
              <TableCell align="right">
                <Button
                  onClick={addRow}
                  color="success"
                  variant="contained"
                  disabled={hasAnyRowErrors() || Boolean(duplicateError)}
                  startIcon={<Add fontSize="small" />}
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
      </Box>
    );
  }
);

export default ConstructionProcRate;

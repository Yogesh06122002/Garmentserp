/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  IconButton,
  Tooltip,
  TableRow,
  TableCell,
  Button,
  Typography,
} from "@mui/material";
import { styled } from "@mui/system";
import { FormikProps } from "formik";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import ErrorIcon from "@mui/icons-material/Error";
import { IConstFabricProcRates, IConstruction } from "./ConstructionService";
import { FxDataGrid } from "../../components/FxDataGrid";
import { ProcessDropdown } from "../Process/ProcessDropdown";
import { ColourDropdown } from "../StockItem/Colour/ColourDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { FabricTypeDropdown } from "../StockItem/FabricType/FabricTypeDropdown";
import { IDropdownOptions } from "../../shared/shared.models";

export interface ConstructionFabricProcRatesProps {
  formik: FormikProps<IConstruction>;
}

export const ConstructionFabricProcRates: React.FC<ConstructionFabricProcRatesProps> =
  React.memo(({ formik }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstFabricProcRates;
    } | null>(null);
    const [dataSource, setDataSource] = useState<IDropdownOptions[]>([]);
    const [colourDataSource, setColourDataSource] = useState<
      IDropdownOptions[]
    >([]);

    const { values, setFieldValue, errors } = formik;
    const fabricProcessRates = values.fabricProcessRates || [];
    const style = values.styles;

    useEffect(() => {
      if (style) {
        const allFabrics = style.flatMap((s) => s.fabrics ?? []);

        const uniqueMap = new Map<number, string>();

        allFabrics.forEach((fabric) => {
          if (!uniqueMap.has(fabric.fabricTypeID)) {
            uniqueMap.set(fabric.fabricTypeID, fabric.fabricType);
          }
        });

        const dropdownOptions: IDropdownOptions[] = Array.from(uniqueMap).map(
          ([id, name]) => ({ id, name })
        );

        setDataSource(dropdownOptions);
      }
    }, [style]);

    useEffect(() => {
      if (style) {
        const allColours = style.flatMap(
          (s) => s.fabrics?.flatMap((f) => f.fabricColours ?? []) ?? []
        );

        const uniqueMap = new Map<number, string>();

        allColours.forEach((colour) => {
          if (!uniqueMap.has(colour.colourID)) {
            uniqueMap.set(colour.colourID, colour.colourName);
          }
        });

        const dropdownOptions: IDropdownOptions[] = Array.from(uniqueMap).map(
          ([id, name]) => ({ id, name })
        );

        setColourDataSource(dropdownOptions);
      }
    }, [style]);

    const handleEditChange = (
      index: number,
      field: keyof IConstFabricProcRates,
      value: any
    ) => {
      const updated = [...fabricProcessRates];
      (updated[index] as any)[field] = value;
      setFieldValue(`fabricProcessRates`, updated);
    };

    const addRow = () => {
      const updated = [...fabricProcessRates];
      updated.push({
        processID: 0,
        processName: "",
        colourID: undefined,
        colourName: "",
        rate: 0,
        brandID: values?.brandID ?? 0,
        fabricTypeID: 0,
        fabricName: "",
      });
      setFieldValue(`fabricProcessRates`, updated);
      setTimeout(() => {
        setEditCell({
          rowIndex: updated.length - 1,
          column: "fabricTypeID",
        });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...fabricProcessRates];
      updated.splice(index, 1);
      setFieldValue(`fabricProcessRates`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const procErrors = Array.isArray(errors.fabricProcessRates)
        ? errors.fabricProcessRates
        : [];

      const rowError = procErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const hasAnyRowErrors = () => {
      const fabricProcessRates = formik.values.fabricProcessRates ?? [];
      return fabricProcessRates.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.fabricProcessRates === "string"
        ? errors.fabricProcessRates
        : null;

    return (
      <Box>
        <FxDataGrid
          rows={fabricProcessRates}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "fabricTypeID",
              headerName: "Fabric Type",
              editable: true,
              renderCell: (row) => row.fabricName,
              renderEditCell: (row, index) => (
                <FabricTypeDropdown
                  value={row.fabricTypeID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "fabricTypeID", selected?.id || 0);
                    handleEditChange(index!, "fabricName", selected?.name);
                  }}
                  dataSource={dataSource}
                />
              ),
            },
            {
              field: "processID",
              headerName: "Process",
              editable: true,
              renderCell: (row) => row.processName,
              renderEditCell: (row, index) => (
                <ProcessDropdown
                  value={row.processID}
                  autoFocus
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleEditChange(index!, "processID", 0);
                      handleEditChange(index!, "processName", "");
                      return;
                    }

                    handleEditChange(index!, "processID", selected.id);
                    handleEditChange(index!, "processName", selected.name);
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
                      handleEditChange(index!, "colourID", 0);
                      handleEditChange(index!, "colourName", "");
                      return;
                    }

                    handleEditChange(index!, "colourID", selected.id);
                    handleEditChange(index!, "colourName", selected.name);
                  }}
                  dataSource={colourDataSource}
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
            <TableRow>
              <TableCell colSpan={4}></TableCell>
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

export default ConstructionFabricProcRates;

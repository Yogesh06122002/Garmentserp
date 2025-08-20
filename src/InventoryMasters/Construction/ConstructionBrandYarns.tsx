/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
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
import { IConstruction, IConstYarnRates } from "./ConstructionService";
import { FxDataGrid } from "../../components/FxDataGrid";
import { CountDropdown } from "../StockItem/Count/CountDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { IDropdownOptions } from "../../shared/shared.models";

export interface ConstructionBrandYarnsProps {
  formik: FormikProps<IConstruction>;
}

export const ConstructionBrandYarns: React.FC<ConstructionBrandYarnsProps> =
  React.memo(({ formik }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstYarnRates;
    } | null>(null);
    const [dataSource, setDataSource] = useState<IDropdownOptions[]>([]);

    const { values, setFieldValue, errors } = formik;
    const style = values.styles;

    useEffect(() => {
      if (style) {
        const allYarns = style.flatMap(
          (s) => s.fabrics?.flatMap((f) => f.yarns ?? []) ?? []
        );

        const uniqueMap = new Map<number, string>();

        allYarns.forEach((yarn) => {
          if (!uniqueMap.has(yarn.countID)) {
            uniqueMap.set(yarn.countID, yarn.countName);
          }
        });

        const dropdownOptions: IDropdownOptions[] = Array.from(uniqueMap).map(
          ([id, name]) => ({ id, name })
        );

        setDataSource(dropdownOptions);
      }
    }, [style]);

    const yarnRates = values.yarnRates || [];

    const handleEditChange = (
      index: number,
      field: keyof IConstYarnRates,
      value: any
    ) => {
      const updated = [...yarnRates];
      (updated[index] as any)[field] = value;
      setFieldValue(`yarnRates`, updated);
    };

    const addRow = () => {
      const updated = [...yarnRates];
      updated.push({
        countID: 0,
        countName: "",
        rate: 0,
        brandID: 0,
      });
      setFieldValue(`yarnRates`, updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "countID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...yarnRates];
      updated.splice(index, 1);
      setFieldValue(`yarnRates`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const yarnErrors = Array.isArray(errors.yarnRates)
        ? errors.yarnRates
        : [];

      const rowError = yarnErrors[rowIndex];
      return rowError ? rowError : null;
    };
    const hasAnyRowErrors = () => {
      const yarnRates = formik.values.yarnRates ?? [];
      return yarnRates.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.yarnRates === "string" ? errors.yarnRates : null;

    return (
      <Box>
        <FxDataGrid
          rows={yarnRates}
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
                  value={row.countID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "countID", selected?.id || 0);
                    handleEditChange(index!, "countName", selected?.name);
                  }}
                  dataSource={dataSource}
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
              <TableCell colSpan={2}></TableCell>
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

export default ConstructionBrandYarns;

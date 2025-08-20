/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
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
import { IConstruction, IConstPackingTypes } from "./ConstructionService";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { UomDropdown } from "../Uom/UomDropdown";
import { IDropdownOptions } from "../../shared/shared.models";
import { PriceListDropdown } from "../PriceList/PriceListDropdown";
import { SizeGroupDropdown } from "../SizeGroup/SizeGroupDropdown";

export interface ConstructionComboPackProps {
  formik: FormikProps<IConstruction>;
}

export const ConstructionComboPack: React.FC<ConstructionComboPackProps> =
  React.memo(({ formik }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstPackingTypes;
    } | null>(null);

    const { values, setFieldValue, errors } = formik;
    const comboPackingTypes = values.comboPackingTypes || [];

    const handleEditChange = (
      index: number,
      field: keyof IConstPackingTypes,
      value: any
    ) => {
      const updated = [...comboPackingTypes];
      (updated[index] as any)[field] = value;
      setFieldValue(`comboPackingTypes`, updated);
    };

    const addRow = () => {
      const updated = [...comboPackingTypes];
      updated.push({
        colorwiseStock: false,
        noOfPcsInBox: 0,
        exportUomID: 0,
        exportUomName: "",
        secondsRate: 0,
        sizeGroups: [],
        defaultPriceListID: 0,
        defaultPriceListName: "",
        styleID: 0,
        constPackingID: 0,
      });
      setFieldValue(`comboPackingTypes`, updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "noOfPcsInBox" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...comboPackingTypes];
      updated.splice(index, 1);
      setFieldValue(`comboPackingTypes`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const packErrors = Array.isArray(errors.comboPackingTypes)
        ? errors.comboPackingTypes
        : [];

      const rowError = packErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const hasAnyRowErrors = () => {
      const packTypes = formik.values.comboPackingTypes ?? [];
      return packTypes.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.comboPackingTypes === "string"
        ? errors.comboPackingTypes
        : null;

    return (
      <Box>
        <FxDataGrid
          rows={comboPackingTypes}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "colorwiseStock",
              headerName: "Colorwise",
              editable: true,
              renderCell: (row) => (row.colorwiseStock ? "Yes" : "No"),
              renderEditCell: (row, index) => (
                <Checkbox
                  checked={row.colorwiseStock}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(index!, "colorwiseStock", e.target.checked)
                  }
                />
              ),
            },
            {
              field: "noOfPcsInBox",
              headerName: "No Of Pcs/Box",
              editable: true,
              renderCell: (row) => row.noOfPcsInBox,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.noOfPcsInBox}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "noOfPcsInBox",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "exportUomID",
              headerName: "Export UOM",
              editable: true,
              renderCell: (row) => row.exportUomName,
              renderEditCell: (row, index) => (
                <UomDropdown
                  value={row.exportUomID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "exportUomID", selected?.id || 0);
                    handleEditChange(index!, "exportUomName", selected?.name);
                  }}
                />
              ),
            },
            {
              field: "secondsRate",
              headerName: "Seconds Rate",
              editable: true,
              renderCell: (row) => row.secondsRate,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.secondsRate}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "secondsRate",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "sizeGroups",
              headerName: "Size Groups",
              renderCell: (row, index) => (
                <SizeGroupDropdown
                  value={row.sizeGroups.map((opt) => ({
                    id: opt.sizeGroupID,
                    name: opt.sizeGroupName,
                  }))}
                  onChange={(_e, selected) => {
                    const mapped = (selected as IDropdownOptions[]).map(
                      (opt) => ({
                        sizeGroupID: opt.id,
                        sizeGroupName: opt.name,
                      })
                    );
                    handleEditChange(index!, "sizeGroups", mapped);
                  }}
                  multiSelect
                />
              ),
            },
            {
              field: "defaultPriceListID",
              headerName: "Default PriceList",
              editable: true,
              renderCell: (row) => row.defaultPriceListName,
              renderEditCell: (row, index) => (
                <PriceListDropdown
                  value={row.defaultPriceListID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(
                      index!,
                      "defaultPriceListID",
                      selected?.id
                    );
                    handleEditChange(
                      index!,
                      "defaultPriceListName",
                      selected?.name
                    );
                  }}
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
              <TableCell colSpan={6}></TableCell>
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

export default ConstructionComboPack;

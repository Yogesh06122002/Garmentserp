/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { FormikProps } from "formik";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  Stack,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
  styled,
} from "@mui/material";
import { Add, Delete, Error as ErrorIcon } from "@mui/icons-material";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";

import { IConstruction, IConstPackingTypes } from "./ConstructionService";
import { UomDropdown } from "../Uom/UomDropdown";
import { PriceListDropdown } from "../PriceList/PriceListDropdown";
import { IDropdownOptions } from "../../shared/shared.models";
import { SizeGroupDropdown } from "../SizeGroup/SizeGroupDropdown";

interface ConstructionStylePackProps {
  formik: FormikProps<IConstruction>;
  styleIndex: number;
}

export const ConstructionStylePack: React.FC<ConstructionStylePackProps> =
  React.memo(({ formik, styleIndex }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstPackingTypes;
    } | null>(null);

    const { values, setFieldValue } = formik;
    const packingTypes = values.styles?.[styleIndex].packingTypes || [];
    const pieceWights = values.styles?.[styleIndex].pieceWeights || [];

    const handleEditChange = (
      index: number,
      field: keyof IConstPackingTypes,
      value: any
    ) => {
      const updated = [...packingTypes];
      (updated[index] as any)[field] = value;
      setFieldValue(`styles[${styleIndex}].packingTypes`, updated);
    };

    const addRow = () => {
      const updated = [...packingTypes];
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
      setFieldValue(`styles[${styleIndex}].packingTypes`, updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "noOfPcsInBox" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...packingTypes];
      updated.splice(index, 1);
      setFieldValue(`styles[${styleIndex}].packingTypes`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number) => {
      const styleErrors = formik.errors.styles?.[styleIndex];

      const packingErrors =
        (styleErrors && typeof styleErrors !== "string"
          ? (
              styleErrors as {
                packingTypes?: Array<
                  Partial<Record<keyof IConstPackingTypes, string>>
                >;
              }
            ).packingTypes
          : []) ?? [];

      const rowError = packingErrors[rowIndex];
      return rowError ? rowError : null;
    };

    const hasAnyRowErrors = () =>
      packingTypes.some((_, i) => {
        const err = getRowErrors(i);
        return err && Object.keys(err).length > 0;
      });

    return (
      <Box>
        <FxDataGrid
          rows={packingTypes}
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
              width: 130,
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
              editable: true,
              renderCell: (row) =>
                row.sizeGroups?.length > 0 ? (
                  <Stack direction="row" gap={1} flexWrap="wrap">
                    {row.sizeGroups.map((opt: any, index: number) => {
                      const colorOptions = [
                        "secondary",
                        "warning",
                        "info",
                        "primary",
                        "success",
                        "error",
                      ] as const;
                      const chipColor =
                        colorOptions[index % colorOptions.length];
                      return (
                        <Chip
                          key={opt.sizeGroupID}
                          label={opt.sizeGroupName}
                          size="small"
                          color={chipColor}
                        />
                      );
                    })}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No groups
                  </Typography>
                ),
              renderEditCell: (row, index) => (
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
                  autoFocus
                  multiSelect
                  selectedIDs={pieceWights.map((item) => item.sizeID)}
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
                              <li key={key}>{val}</li>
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
                  disabled={hasAnyRowErrors()}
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
  });

export default ConstructionStylePack;

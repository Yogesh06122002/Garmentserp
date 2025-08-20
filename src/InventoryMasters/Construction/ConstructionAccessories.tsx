/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { FormikProps } from "formik";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
  colors,
  styled,
} from "@mui/material";
import {
  Add,
  Delete,
  Equalizer,
  Error as ErrorIcon,
} from "@mui/icons-material";
import {
  IConstruction,
  IConstAccessories,
  IConstAccSizewiseConsume,
  IConstPieceWgt,
} from "./ConstructionService";
import { FxDataGrid } from "../../components/FxDataGrid";
import { AccTypeDropdown } from "../StockItem/AccType/AccTypeDropdown";
import { BrandDropdown } from "../StockItem/Brand/BrandDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { AccDescDropdown } from "../StockItem/AccDescription/AccDescDropdown";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { ProcessDropdown } from "../Process/ProcessDropdown";
import { IDropdownOptions } from "../../shared/shared.models";
import dayjs from "dayjs";
import { FxDatePicker } from "../../components/FxDatePicker";

interface ConstructionAccessoriesProps {
  formik: FormikProps<IConstruction>;
  styleIndex: number;
}

const ConstructionAccessories: React.FC<ConstructionAccessoriesProps> =
  React.memo(({ formik, styleIndex }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IConstAccessories;
    } | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [sizeDetailIndex, setSizeDetailIndex] = useState<number | null>(null);
    const [sizeCell, setSizeCell] = useState<{
      rowIndex: number;
      column?: keyof IConstAccSizewiseConsume;
    } | null>(null);
    const [tempSizeRows, setTempSizeRows] = useState<
      IConstAccSizewiseConsume[]
    >([]);

    const { values, setFieldValue } = formik;
    const accessories = values.styles?.[styleIndex].accessories || [];

    const handleKeyDown = useEnterKeyNavigation();

    const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
    const minDate = sessionData.booksBeginsFrom
      ? dayjs(sessionData.booksBeginsFrom)
      : null;
    const maxDate = dayjs();

    const handleEditChange = (
      index: number,
      field: keyof IConstAccessories,
      value: any
    ) => {
      const updated = [...accessories];
      (updated[index] as any)[field] = value;
      setFieldValue(`styles[${styleIndex}].accessories`, updated);
    };

    const addRow = () => {
      const updated = [...accessories];
      updated.push({
        accTypeID: 0,
        accType: "",
        accBrandID: 0,
        accBrandName: "",
        accDescID: 0,
        accDescription: "",
        colorwisePartyStock: false,
        consumeType: "",
        consumeQty: 0,
        consumePer: 0,
        constAccID: 0,
        styleID: formik?.values?.styles?.[styleIndex]?.styleID ?? 0,
        sizewiseConsume: [],
        processGrp: [],
        effectFrom: "",
      });
      setFieldValue(`styles[${styleIndex}].accessories`, updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "accTypeID" });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...accessories];
      updated.splice(index, 1);
      setFieldValue(`styles[${styleIndex}].accessories`, updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": { opacity: 0 },
      },
    }));

    const getRowErrors = (rowIndex: number): string[] => {
      const styleErrors = formik.errors.styles?.[styleIndex];

      if (!styleErrors || typeof styleErrors === "string") return [];

      const accessoryErrors = (styleErrors as any).accessories;
      if (!Array.isArray(accessoryErrors)) return [];

      const rowError = accessoryErrors[rowIndex];
      if (!rowError) return [];

      const formatErrors = (errors: any): string[] => {
        if (typeof errors === "string") return [errors];

        if (Array.isArray(errors)) {
          return errors.flatMap((item) => formatErrors(item));
        }

        if (typeof errors === "object" && errors !== null) {
          return Object.values(errors).flatMap((val) => formatErrors(val));
        }

        return [];
      };

      return formatErrors(rowError);
    };

    const hasAnyRowErrors = () =>
      accessories.some((_, i) => {
        const err = getRowErrors(i);
        return err && Object.keys(err).length > 0;
      });

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setOpen(false);
      }
    };

    const handleSizeEditChange = (
      sizeIndex: number,
      field: keyof IConstAccSizewiseConsume,
      value: any
    ) => {
      const updated = [...tempSizeRows];
      updated[sizeIndex] = {
        ...updated[sizeIndex],
        [field]: value,
      };
      setTempSizeRows(updated);
    };

    const handleSaveSizewise = () => {
      if (sizeDetailIndex === null) return;

      const updatedAccessories = [...accessories];
      updatedAccessories[sizeDetailIndex].sizewiseConsume = tempSizeRows;

      const totalQty = tempSizeRows.reduce(
        (sum, row) => sum + (Number(row.consumeQty) || 0),
        0
      );
      const totalPer = tempSizeRows.reduce(
        (sum, row) => sum + (Number(row.consumePer) || 0),
        0
      );

      updatedAccessories[sizeDetailIndex].consumeQty = totalQty;
      updatedAccessories[sizeDetailIndex].consumePer = totalPer;

      setFieldValue(`styles[${styleIndex}].accessories`, updatedAccessories);
      setOpen(false);
    };

    const style = values.styles?.[styleIndex];
    const pieceWeights = style?.pieceWeights || [];

    const mergeSizeRows = (
      pieceWeights: IConstPieceWgt[],
      oldRows: IConstAccSizewiseConsume[]
    ): IConstAccSizewiseConsume[] => {
      return pieceWeights.map((size) => {
        const match = oldRows.find((row) => row.sizeID === size.sizeID);
        return {
          sizeName: size.sizeName,
          sizeID: size.sizeID,
          consumeQty: match ? Number(match.consumeQty) : 0,
          consumePer: match ? Number(match.consumeQty) : 0,
          accConsumeID: 0,
          constAccID: 0,
        };
      });
    };

    return (
      <Box>
        <FxDataGrid
          rows={accessories}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "accTypeID",
              headerName: "Accessory Type",
              editable: true,
              minWidth: 150,
              renderCell: (row) => row.accType,
              renderEditCell: (row, index) => (
                <AccTypeDropdown
                  value={row.accTypeID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "accTypeID", selected?.id || 0);
                    handleEditChange(index!, "accType", selected?.name || "");
                  }}
                />
              ),
            },
            {
              field: "accBrandID",
              headerName: "Brand",
              editable: true,
              minWidth: 150,
              renderCell: (row) => row.accBrandName,
              renderEditCell: (row, index) => (
                <BrandDropdown
                  value={row.accBrandID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "accBrandID", selected?.id || 0);
                    handleEditChange(
                      index!,
                      "accBrandName",
                      selected?.name || ""
                    );
                  }}
                />
              ),
            },
            {
              field: "accDescID",
              headerName: "Description",
              editable: true,
              minWidth: 150,
              renderCell: (row) => row.accDescription,
              renderEditCell: (row, index) => (
                <AccDescDropdown
                  value={row.accDescID}
                  autoFocus
                  onChange={(_, selected) => {
                    handleEditChange(index!, "accDescID", selected?.id || 0);
                    handleEditChange(
                      index!,
                      "accDescription",
                      selected?.name || ""
                    );
                  }}
                />
              ),
            },
            {
              field: "colorwisePartyStock",
              headerName: "Colorwise",
              editable: true,
              renderCell: (row) => (row.colorwisePartyStock ? "Yes" : "No"),
              renderEditCell: (row, index) => (
                <Checkbox
                  checked={row.colorwisePartyStock}
                  autoFocus
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "colorwisePartyStock",
                      e.target.checked
                    )
                  }
                />
              ),
            },
            {
              field: "consumeType",
              headerName: "Consum Type",
              editable: true,
              minWidth: 150,
              renderCell: (row) => row.consumeType,
              renderEditCell: (row, index) => (
                <Select
                  labelId={`consumType-label-${index}`}
                  value={row.consumeType}
                  fullWidth
                  autoFocus
                  onChange={(e) => {
                    const newValue = e.target.value;
                    handleEditChange(index!, "consumeType", newValue);

                    if (newValue === "Sizewise") {
                      const rows = pieceWeights.flatMap((size) => ({
                        sizeName: size.sizeName,
                        consumeQty: 0,
                        consumePer: 0,
                        sizeID: size.sizeID,
                        accConsumeID: 0,
                        constAccID: 0,
                      }));
                      setTempSizeRows(rows);

                      setSizeDetailIndex(index!);
                      setOpen(true);
                      setTimeout(() => {
                        setSizeCell({ rowIndex: 0, column: "consumeQty" });
                      }, 0);
                    } else {
                      const updatedAccessories = [...accessories];
                      updatedAccessories[index!] = {
                        ...updatedAccessories[index!],
                        consumeType: newValue,
                        sizewiseConsume: [],
                        consumeQty: 0,
                        consumePer: 0,
                      };
                      setFieldValue(
                        `styles[${styleIndex}].accessories`,
                        updatedAccessories
                      );
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Tab") {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                >
                  <MenuItem value="Flat">Flat</MenuItem>
                  <MenuItem value="Sizewise">Sizewise</MenuItem>
                </Select>
              ),
            },
            {
              field: "consumeQty",
              headerName: "Consum Qty",
              editable: true,
              minWidth: 150,
              renderCell: (row) => row.consumeQty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  disabled={row.consumeType === "Sizewise"}
                  value={row.consumeQty}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "consumeQty",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "consumePer",
              headerName: "Per Pcs",
              minWidth: 100,
              editable: true,
              renderCell: (row) => row.consumePer,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  disabled={row.consumeType === "Sizewise"}
                  value={row.consumePer}
                  onChange={(e) =>
                    handleEditChange(
                      index!,
                      "consumePer",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },

            {
              field: "effectFrom",
              headerName: "Effect From",
              editable: true,
              minWidth: 200,
              renderCell: (row) => (
                <span>
                  {row.effectFrom
                    ? dayjs(row.effectFrom).format("DD-MM-YYYY")
                    : ""}
                </span>
              ),
              renderEditCell: (row, index) => (
                <FxDatePicker
                  value={dayjs(row.effectFrom)}
                  onChange={(date) =>
                    handleEditChange(
                      index!,
                      "effectFrom",
                      date?.format("YYYY-MM-DD")
                    )
                  }
                  autoFocus
                  minDate={minDate!}
                  maxDate={maxDate}
                  onBlur={() => {
                    setEditCell(null);
                  }}
                />
              ),
            },
            {
              field: "processGrp",
              headerName: "Process Groups",
              editable: true,
              renderCell: (row) =>
                row.processGrp?.length > 0 ? (
                  <Stack direction="row" gap={1} flexWrap="wrap">
                    {row.processGrp.map((opt: any, index: number) => {
                      const colorOptions = [
                        "secondary",
                        "info",
                        "warning",
                        "primary",
                        "success",
                        "error",
                      ] as const;
                      const chipColor =
                        colorOptions[index % colorOptions.length];
                      return (
                        <Chip
                          key={opt.processID}
                          label={opt.processName}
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
                <ProcessDropdown
                  value={(row.processGrp || []).map((opt) => ({
                    id: opt.processID,
                    name: opt.processName,
                  }))}
                  onChange={(_e, selected) => {
                    const mapped = (selected as IDropdownOptions[]).map(
                      (opt) => ({
                        processID: opt.id,
                        processName: opt.name,
                      })
                    );
                    handleEditChange(index!, "processGrp", mapped);
                  }}
                  multiSelect
                  autoFocus
                />
              ),
              minWidth: 200,
            },
            {
              headerName: "Action",
              renderCell: (row, index) => {
                const rowErrors = getRowErrors(index!);
                return (
                  <Box display={"flex"}>
                    <IconButton
                      tabIndex={-1}
                      size="small"
                      color="error"
                      onClick={() => deleteRow(index!)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                    {rowErrors.length > 0 && (
                      <Tooltip
                        title={
                          <ol style={{ paddingLeft: 16 }}>
                            {rowErrors.map((msg, i) => (
                              <li key={i}>{msg}</li>
                            ))}
                          </ol>
                        }
                      >
                        <IconButton color="secondary">
                          <BlinkingIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {row.consumeType === "Sizewise" && (
                      <Button
                        onClick={() => {
                          const oldRows =
                            accessories[index!].sizewiseConsume || [];

                          const mergedRows = mergeSizeRows(
                            pieceWeights,
                            oldRows
                          );

                          const updatedAccessories = [...accessories];
                          updatedAccessories[index!] = {
                            ...updatedAccessories[index!],
                            sizewiseConsume: mergedRows,
                          };
                          setFieldValue(
                            `styles[${styleIndex}].accessories`,
                            updatedAccessories
                          );

                          setTempSizeRows(mergedRows);
                          setSizeDetailIndex(index!);
                          setOpen(true);
                          setTimeout(() => {
                            setSizeCell({ rowIndex: 0, column: "consumeQty" });
                          }, 0);
                        }}
                        variant="outlined"
                        color="warning"
                        startIcon={<Equalizer />}
                      >
                        Sizes
                      </Button>
                    )}
                  </Box>
                );
              },
            },
          ]}
          renderFooterRows={
            <TableRow>
              <TableCell colSpan={9}></TableCell>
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
        <Dialog open={open} onClose={handleClose} onKeyDown={handleKeyDown}>
          <DialogTitle
            sx={{
              display: "flex",
              p: 1,
              justifyContent: "space-between",
              bgcolor: colors.orange[800],
              color: "white",
            }}
          >
            <Typography fontSize={"22px"}>Size Detail</Typography>
            <IconButton onClick={handleClose} color="inherit">
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 1 }}>
            <FxDataGrid
              editCell={sizeCell}
              setEditCell={setSizeCell}
              stickyHeader
              showCellBorders
              columns={[
                {
                  field: "sizeName",
                  headerName: "Size",
                  align: "center",
                  headerAlign: "center",
                  width: 200,
                  renderCell: (row) => row.sizeName,
                },
                {
                  field: "consumeQty",
                  headerName: "Consum Qty",
                  editable: true,
                  renderCell: (row) => String(row.consumeQty ?? ""),
                  renderEditCell: (row, index) => (
                    <FxOutlinedInput
                      type="number"
                      autoFocus
                      value={row.consumeQty}
                      onChange={(e) =>
                        handleSizeEditChange(
                          index!,
                          "consumeQty",
                          e.target.value
                        )
                      }
                    />
                  ),
                },
                {
                  field: "consumePer",
                  headerName: "Per Pcs",
                  editable: true,
                  renderCell: (row) => String(row.consumePer ?? ""),
                  renderEditCell: (row, index) => (
                    <FxOutlinedInput
                      type="number"
                      autoFocus
                      value={row.consumePer}
                      onChange={(e) =>
                        handleSizeEditChange(
                          index!,
                          "consumePer",
                          e.target.value
                        )
                      }
                    />
                  ),
                },
              ]}
              rows={tempSizeRows}
            />
          </DialogContent>
          <DialogActions>
            <Button
              color="success"
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={handleSaveSizewise}
            >
              Ok
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  });

export default ConstructionAccessories;

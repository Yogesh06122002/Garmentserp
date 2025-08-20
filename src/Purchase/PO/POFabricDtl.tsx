/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  colors,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { IFabricDtl, IPOHeader } from "./POService";
import { BrandDropdown } from "../../InventoryMasters/StockItem/Brand/BrandDropdown";
import { StyleDropdown } from "../../InventoryMasters/StockItem/StyleForm/StyleDropdown";
import { FabricTypeDropdown } from "../../InventoryMasters/StockItem/FabricType/FabricTypeDropdown";
import { ColourDropdown } from "../../InventoryMasters/StockItem/Colour/ColourDropdown";
import { CountDropdown } from "../../InventoryMasters/StockItem/Count/CountDropdown";
import { DiaDropdown } from "../../InventoryMasters/StockItem/Dia/DiaDropdown";
import { Close } from "@mui/icons-material";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { GaugeDropdown } from "../../InventoryMasters/StockItem/Gauge/GaugeDropdown";
import { IDropdownOptions, Round } from "../../shared/shared.models";
import HSNMappingDialog from "../../components/HSNMappingDialog";

interface IPOFabricDtlProps {
  formik: FormikProps<IPOHeader>;
  totalNetAmount: number;
  uomDtl: IDropdownOptions;
}

interface DiaDetails {
  diaID: number;
  diaName: string;
  qty: number;
}

export const POFabricDtl: React.FC<IPOFabricDtlProps> = React.memo(
  ({ formik, totalNetAmount, uomDtl }) => {
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IFabricDtl;
    } | null>(null);
    const [diaCell, setDiaCell] = useState<{
      rowIndex: number;
      column?: keyof DiaDetails;
    } | null>(null);

    const { values, setFieldValue, errors } = formik;
    const fabricDtl = values.fabricDtl || [];
    const [open, setOpen] = useState<boolean>(false);
    const [hsnOpen, setHsnOpen] = useState<boolean>(false);
    const [rowIndex, setRowIndex] = useState<number | null>(null);
    const [diaEntries, setDiaEntries] = useState<DiaDetails[]>([]);
    const initialRow: IFabricDtl = {
      poFabricID: 0,
      brandID: 0,
      brandName: "",
      styleID: 0,
      styleName: "",
      fabricTypeID: 0,
      fabricType: "",
      colourID: 0,
      colourName: "",
      countID: 0,
      countName: "",
      gsm: 0,
      gaugeID: 0,
      gaugeName: "",
      ll: 0,
      diaID: 0,
      diaName: "",
      hsnCode: "",
      qty: 0,
      rate: 0,
      grossAmount: 0,
      uom: "",
      poid: 0,
      uomId: 0,
      hsnid: 0,
      igstPerc: 0,
      igstAmount: 0,
      incomePerc: 0,
      incomeAmount: 0,
      netAmount: 0,
      cgstPerc: 0,
      cgstAmount: 0,
      sgstPerc: 0,
      sgstAmount: 0,
    };
    const [selectedRow, setSelectedRow] = useState<IFabricDtl>(initialRow);

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setOpen(false);
      }
    };

    const handleCellValueChange = (
      index: number,
      field: keyof IFabricDtl,
      value: any
    ) => {
      const updated = [...fabricDtl];
      (updated[index] as any)[field] = value;
      setFieldValue("fabricDtl", updated);
    };

    const handleKeyDown = useEnterKeyNavigation();

    const addRow = () => {
      const newRow: IFabricDtl = {
        poFabricID: 0,
        brandID: 0,
        brandName: "",
        styleID: 0,
        styleName: "",
        fabricTypeID: 0,
        fabricType: "",
        colourID: 0,
        colourName: "",
        countID: 0,
        countName: "",
        gsm: 0,
        gaugeID: 0,
        gaugeName: "",
        ll: 0,
        diaID: 0,
        diaName: "",
        hsnCode: "",
        qty: 0,
        rate: 0,
        grossAmount: 0,
        uom: uomDtl?.name ?? "",
        uomId: uomDtl?.id ?? 0,
        poid: 0,
        hsnid: 0,
        igstPerc: 0,
        igstAmount: 0,
        incomePerc: 0,
        incomeAmount: 0,
        netAmount: 0,
        cgstPerc: 0,
        cgstAmount: 0,
        sgstPerc: 0,
        sgstAmount: 0,
      };
      const updated = [...fabricDtl, newRow];
      setFieldValue("fabricDtl", updated);
      setTimeout(() => {
        setEditCell({ rowIndex: updated.length - 1, column: "brandID" });
      }, 0);
    };

    const addDiaRow = () => {
      const newRow: DiaDetails = {
        diaID: 0,
        diaName: "",
        qty: 0,
      };
      setDiaEntries([...diaEntries, newRow]);
      setTimeout(() => {
        setDiaCell({
          rowIndex: diaEntries.length,
          column: "diaID",
        });
      }, 0);
    };

    const deleteRow = (index: number) => {
      const updated = [...fabricDtl];
      updated.splice(index, 1);
      setFieldValue("fabricDtl", updated);
    };

    const deleteDiaRow = (index: number) => {
      const updated = [...diaEntries];
      updated.splice(index, 1);
      setDiaEntries(updated);
    };

    const BlinkingIcon = styled(ErrorIcon)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": { "50%": { opacity: 0 } },
    }));

    const getRowErrors = (rowIndex: number) => {
      const rowErrors = Array.isArray(errors.fabricDtl)
        ? errors.fabricDtl[rowIndex]
        : null;
      return rowErrors || null;
    };

    const hasAnyRowErrors = () => {
      return fabricDtl.some((_, index) => {
        const rowErrors = getRowErrors(index);
        return rowErrors && Object.keys(rowErrors).length > 0;
      });
    };

    const duplicateError =
      typeof errors.fabricDtl === "string" ? errors.fabricDtl : null;

    const handleDia = () => {
      if (rowIndex === null) return;
      const original = fabricDtl[rowIndex];
      const newRows = diaEntries.map((entry) => ({
        ...original,
        diaID: entry.diaID,
        diaName: entry.diaName,
        qty: entry.qty,
      }));
      const updatedList = [
        ...fabricDtl.slice(0, rowIndex),
        ...newRows,
        ...fabricDtl.slice(rowIndex + 1),
      ];
      setFieldValue("fabricDtl", updatedList);
      setOpen(false);
      setDiaEntries([{ diaID: 0, diaName: "", qty: 0 }]);
    };

    const calcTotal = (item: IFabricDtl) => {
      const index = fabricDtl.indexOf(item);
      const grossAmount = Round(item.qty * item.rate, 2);
      const assessable = Round(grossAmount, 6);
      const igstAmount = Round((assessable * item.igstPerc) / 100, 6);
      const cgstAmount = Round((assessable * item.cgstPerc) / 100, 6);
      const sgstAmount = Round((assessable * item.sgstPerc) / 100, 6);
      const netAmount = grossAmount + cgstAmount + sgstAmount;
      setFieldValue(`fabricDtl[${index}].netAmount`, netAmount);
      setFieldValue(`fabricDtl[${index}].qty`, item.qty);
      setFieldValue(`fabricDtl[${index}].grossAmount`, grossAmount);
      setFieldValue(`fabricDtl[${index}].expenseAmount`, 0);
      setFieldValue(`fabricDtl[${index}].assessableValue`, assessable);
      setFieldValue(`fabricDtl[${index}].igstAmount`, igstAmount);
      setFieldValue(`fabricDtl[${index}].incomeAmount`, 0);
      setFieldValue(`fabricDtl[${index}].cgstAmount`, cgstAmount);
      setFieldValue(`fabricDtl[${index}].sgstAmount`, sgstAmount);
      return item;
    };

    useEffect(() => {
      const handler = setTimeout(() => {
        fabricDtl.map((row) => {
          calcTotal(row);
        });
      });
      console.log(values.voucherConfigID);
      return () => clearTimeout(handler);
    }, [totalNetAmount]);

    const handleQtyChange = (index: number, value?: number | null) => {
      const row = fabricDtl[index];
      if (value) {
        handleCellValueChange(index, "qty", value);
        row.qty = value;
      } else {
        handleCellValueChange(index, "qty", 0);
        row.qty = 0;
      }
      calcTotal(row);
    };

    const handleRateChange = (index: number, value?: number | null) => {
      const row = fabricDtl[index];
      if (value) {
        handleCellValueChange(index, "rate", value);
        row.rate = value;
      } else {
        handleCellValueChange(index, "rate", 0);
        row.rate = 0;
      }
      calcTotal(row);
    };

    const totalQty = fabricDtl.reduce((sum, row) => sum + row.qty || 0, 0);
    const totalAmount = fabricDtl.reduce(
      (sum, row) => sum + row.qty * row.rate,
      0
    );

    return (
      <Box>
        <FxDataGrid
          rows={fabricDtl}
          editCell={editCell}
          setEditCell={setEditCell}
          stickyHeader
          showCellBorders
          columns={[
            {
              field: "brandID",
              headerName: "Brand",
              editable: true,
              renderCell: (row) => row.brandName,
              renderEditCell: (row, index) => (
                <BrandDropdown
                  value={row.brandID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "brandID", value?.id);
                    handleCellValueChange(index!, "brandName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "styleID",
              headerName: "Style",
              editable: true,
              renderCell: (row) => row.styleName,
              renderEditCell: (row, index) => (
                <StyleDropdown
                  value={row.styleID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "styleID", value?.id);
                    handleCellValueChange(index!, "styleName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "fabricTypeID",
              headerName: "Fabric Type",
              editable: true,
              renderCell: (row) => row.fabricType,
              renderEditCell: (row, index) => (
                <FabricTypeDropdown
                  value={row.fabricTypeID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "fabricTypeID", value?.id);
                    handleCellValueChange(index!, "fabricType", value?.name);
                    handleCellValueChange(index!, "hsnid", value?.hsnid);
                    handleCellValueChange(index!, "hsnCode", value?.hsnCode);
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
                  value={row.colourID}
                  autoFocus
                  onChange={(_, selected) => {
                    if (Array.isArray(selected) || !selected) {
                      handleCellValueChange(index!, "colourID", 0);
                      handleCellValueChange(index!, "colourName", "");
                      return;
                    }

                    handleCellValueChange(index!, "colourID", selected.id);
                    handleCellValueChange(index!, "colourName", selected.name);
                  }}
                />
              ),
            },
            {
              field: "countID",
              headerName: "Count",
              editable: true,
              renderCell: (row) => row.countName,
              renderEditCell: (row, index) => (
                <CountDropdown
                  value={row.countID}
                  autoFocus
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "countID", value?.id);
                    handleCellValueChange(index!, "countName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "gsm",
              headerName: "GSM",
              editable: true,
              renderCell: (row) => row.gsm,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.gsm}
                  onChange={(e) =>
                    handleCellValueChange(
                      index!,
                      "gsm",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "gaugeName",
              headerName: "Gauge",
              editable: true,
              renderCell: (row) => row.gaugeName,
              renderEditCell: (row, index) => (
                <GaugeDropdown
                  autoFocus
                  value={row.gaugeID}
                  onChange={(_, value) => {
                    handleCellValueChange(index!, "gaugeID", value?.id);
                    handleCellValueChange(index!, "gaugeName", value?.name);
                  }}
                />
              ),
            },
            {
              field: "ll",
              headerName: "LL",
              editable: true,
              renderCell: (row) => row.ll,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.ll}
                  onChange={(e) =>
                    handleCellValueChange(
                      index!,
                      "ll",
                      parseFloat(e.target.value)
                    )
                  }
                />
              ),
            },
            {
              field: "diaName",
              headerName: "Dia",
              editable: true,
              renderCell: (row) => row.diaName,
              renderEditCell: (row, index) => {
                if (row.diaName !== "") {
                  return <span>{row.diaName}</span>;
                }
                return (
                  <FxOutlinedInput
                    value={row.diaName}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        setSelectedRow(row);
                        setOpen(true);
                        setRowIndex(index!);
                      }
                    }}
                  />
                );
              },
            },
            {
              field: "hsnCode",
              headerName: "HSNCode",
              renderCell: (row) => row.hsnCode,
              editable: true,
              renderEditCell: (row, index) => {
                if (row.hsnCode !== "") {
                  return <span>{row.hsnCode}</span>;
                }
                return (
                  <FxOutlinedInput
                    value={row.hsnCode}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.ctrlKey && e.key.toLowerCase() === "i") {
                        setSelectedRow(row);
                        setTimeout(() => setHsnOpen(true), 10);
                        setRowIndex(index!);
                      }
                    }}
                  />
                );
              },
            },
            {
              field: "qty",
              headerName: "Qty",
              editable: true,
              renderCell: (row) => row.qty,
              renderEditCell: (row, index) => (
                <FxOutlinedInput
                  type="number"
                  autoFocus
                  value={row.qty || ""}
                  slotProps={{
                    input: {
                      sx: {
                        textAlign: "right",
                      },
                    },
                  }}
                  onChange={(_event) => {
                    handleQtyChange(index!, Number(_event.target.value));
                  }}
                  onBlur={() => {
                    setEditCell(null);
                  }}
                />
              ),
            },
            {
              field: "uom",
              headerName: "Uom",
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
                  value={row.rate || ""}
                  slotProps={{
                    input: {
                      sx: {
                        textAlign: "right",
                      },
                    },
                  }}
                  onChange={(_event) =>
                    handleRateChange(index!, Number(_event.target.value))
                  }
                  onBlur={() => setEditCell(null)}
                />
              ),
            },
            {
              field: "grossAmount",
              headerName: "Amount",
              renderCell: (row) => (row.qty * row.rate).toFixed(2),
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
                      tabIndex={-1}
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
              <TableCell align="center" colSpan={10}>
                <Typography variant="body1">
                  <b>*** Grand Total ***</b>
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" align="right">
                  <b>{totalQty.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell colSpan={3}>
                <Typography variant="body1" align="right">
                  <b>{totalAmount.toFixed(2)}</b>
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Button
                  variant="contained"
                  color="success"
                  disabled={Boolean(
                    (errors.fabricDtl && errors.fabricDtl.length > 0) ||
                      hasAnyRowErrors()
                  )}
                  startIcon={<Add fontSize="small" />}
                  onClick={addRow}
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
        <Dialog open={open} onClose={handleClose} onKeyDown={handleKeyDown}>
          <DialogTitle
            sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
          >
            <Typography fontSize={"22px"}>
              {`${selectedRow.fabricType} - ${selectedRow.colourName} - ${selectedRow.countName}`}
            </Typography>
            <IconButton onClick={handleClose} color="inherit">
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <FxDataGrid
              editCell={diaCell}
              setEditCell={setDiaCell}
              stickyHeader
              showCellBorders
              columns={[
                {
                  field: "diaID",
                  headerName: "Dia Name",
                  editable: true,
                  width: 200,
                  renderCell: (row) => row.diaName,
                  renderEditCell: (row, index) => (
                    <DiaDropdown
                      value={row.diaID}
                      autoFocus
                      onBlur={() => setDiaCell(null)}
                      onChange={(_, val) => {
                        const updated = [...diaEntries];
                        updated[index!].diaID = val?.id ?? 0;
                        updated[index!].diaName = val?.name ?? "";
                        setDiaEntries(updated);
                      }}
                    />
                  ),
                },
                {
                  field: "qty",
                  headerName: "Qty",
                  editable: true,
                  width: 200,
                  renderCell: (row) => row.qty,
                  renderEditCell: (row, index) => (
                    <FxOutlinedInput
                      type="number"
                      value={row.qty || ""}
                      onBlur={() => setDiaCell(null)}
                      autoFocus
                      onChange={(e) => {
                        const updated = [...diaEntries];
                        updated[index!].qty = parseFloat(e.target.value) || 0;
                        setDiaEntries(updated);
                      }}
                    />
                  ),
                },
                {
                  headerName: "Action",
                  width: 100,
                  renderCell: (_row, index) => (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => deleteDiaRow(index!)}
                      tabIndex={-1}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  ),
                },
              ]}
              rows={diaEntries}
              height={300}
              renderFooterRows={
                <TableRow>
                  <TableCell colSpan={2} />
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<Add fontSize="small" />}
                      onClick={addDiaRow}
                    >
                      Add
                    </Button>
                  </TableCell>
                </TableRow>
              }
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDia} variant="contained" color="success">
              OK
            </Button>
            <Button
              onClick={() => setOpen(false)}
              color="error"
              variant="contained"
            >
              Cancel
            </Button>
          </DialogActions>
        </Dialog>
        <HSNMappingDialog
          open={hsnOpen}
          onClose={() => {
            setHsnOpen(false);
            setTimeout(() => {
              setEditCell({ rowIndex: rowIndex!, column: "qty" });
            }, 0);
          }}
          stockType={"Fabric"}
          onSuccess={(hsnCode, hsnId) => {
            if (rowIndex !== null) {
              handleCellValueChange(rowIndex, "hsnCode", hsnCode);
              handleCellValueChange(rowIndex, "hsnid", hsnId);
            }
            setHsnOpen(false);
            setRowIndex(null);
          }}
          fabricTypeID={selectedRow.fabricTypeID}
          fabricTypeName={selectedRow.fabricType}
        />
      </Box>
    );
  }
);

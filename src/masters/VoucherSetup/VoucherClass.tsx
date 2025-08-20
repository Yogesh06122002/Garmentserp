/* eslint-disable @typescript-eslint/no-explicit-any */
import { FormikProps, FormikProvider, useFormik } from "formik";
import {
  IVoucherClassAdd,
  IVoucherClsDtl,
  IVoucherSetup,
} from "./VoucherSetupService";
import { FxDataGrid } from "../../components/FxDataGrid";
import React, { useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  styled,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Add,
  Cancel,
  Check,
  Close,
  Delete,
  Edit,
  Error,
} from "@mui/icons-material";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { AccLedgerDropdown } from "../../StatutoryMasters/AccLedger/AccLedgerDropdown";
import * as Yup from "yup";
import { Grid } from "@mui/system";

interface VoucherClassProps {
  formik: FormikProps<IVoucherSetup>;
}

const VoucherClass: React.FC<VoucherClassProps> = ({ formik }) => {
  const voucherClass = formik.values.voucherClsAdd ?? [];
  const [open, setOpen] = useState(false);
  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: keyof IVoucherClsDtl;
  } | null>(null);
  const [editRowIndex, setEditRowIndex] = useState<number | null>(null);
  const voucherClassRef = useRef<HTMLInputElement>(null);

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const BlinkingIcon = styled(Error)(() => ({
    animation: `blink 1s infinite`,
    "@keyframes blink": {
      "50%": {
        opacity: 0,
      },
    },
  }));

  const handleEditVClassChange = (
    index: number,
    field: keyof IVoucherClsDtl,
    value: any
  ) => {
    const updated = [...voucherClsDtl];
    (updated[index] as any)[field] = value;
    VClassFormik.setFieldValue(`voucherClsDtl`, updated);
  };

  const deleteVClassRow = (index: number) => {
    const updatedItems = voucherClsDtl.filter((_, i) => i !== index);
    VClassFormik.setFieldValue("voucherClsDtl", updatedItems);
  };

  const addVCRow = () => {
    const newRow: IVoucherClsDtl = {
      voucherClsDtlID: 0,
      voucherClsID: VClassFormik.values.voucherClsID,
      accLedgerID: 0,
      accLedgerName: "",
      seqNo: 0,
      calcMethod: "Sub Total",
      defaultValue: 0,
      isPerc: true,
      roundingMethod: "Normal Rounding",
      removeZero: "No",
    };

    const newIndex = VClassFormik.values.voucherClsDtl.length;

    VClassFormik.setFieldValue("voucherClsDtl", [
      ...voucherClsDtl,
      {
        ...newRow,
      },
    ]);
    setTimeout(() => {
      setEditCell({ rowIndex: newIndex, column: "accLedgerName" });
    }, 0);
  };

  const VClassInitialValues: IVoucherClassAdd = {
    voucherClsID: 0,
    voucherClsName: "",
    voucherConfigID: formik.values.voucherConfigID,
    voucherClsDtl: [],
  };

  const VClassValidationSchema = Yup.object({
    voucherClsName: Yup.string()
      .min(3, "Minimum 3 characters required")
      .max(20, "Maximum 20 characters allowed")
      .required("Voucher Class Name is required!"),

    voucherClsDtl: Yup.array()
      .of(
        Yup.object().shape({
          accLedgerID: Yup.number()
            .typeError("Acc Ledger is required!")
            .min(1, "Acc Ledger is required!")
            .required("Acc Ledger is required!"),
          calcMethod: Yup.string().required("Calc Method is required!"),
          defaultValue: Yup.string().required("Default Value is required!"),
          roundingMethod: Yup.string().required("Rounding Method is required!"),
          removeZero: Yup.string().required("Remove Zero is required!"),
        })
      )
      .test("unique-accLedgerID", "Acc Ledger must be unique!", (value) => {
        if (!Array.isArray(value)) return true;
        const validIDs = value
          .map((item) => item.accLedgerID)
          .filter((id) => typeof id === "number" && id > 0);
        const uniqueIDs = new Set(validIDs);
        return uniqueIDs.size === validIDs.length;
      }),
  });

  const VClassFormik = useFormik<IVoucherClassAdd>({
    initialValues: VClassInitialValues,
    validationSchema: VClassValidationSchema,
    onSubmit: (clsValues) => {
      const updatedVoucherClsAdd = [...formik.values.voucherClsAdd];
      if (editRowIndex !== null) {
        updatedVoucherClsAdd[editRowIndex] = {
          ...clsValues,
        };
      } else {
        updatedVoucherClsAdd.push({
          ...clsValues,
        });
      }
      formik.setFieldValue("voucherClsAdd", updatedVoucherClsAdd);
      setOpen(false);
      setEditRowIndex(null);
    },
  });

  const voucherClsDtl = VClassFormik.values.voucherClsDtl;

  const VClassSaveActions = (
    <>
      <Tooltip title="Click to Ok" arrow>
        <Button
          disabled={Boolean(VClassFormik.errors.voucherClsDtl)}
          type="submit"
          variant="contained"
          color="success"
          startIcon={<Check />}
        >
          Ok
        </Button>
      </Tooltip>
      <Tooltip title="Click to Clear the Form" arrow>
        <Button
          onClick={() => {
            VClassFormik.resetForm();
          }}
          variant="contained"
          color="error"
          startIcon={<Cancel />}
        >
          Clear
        </Button>
      </Tooltip>
    </>
  );

  const handleVCClose = (_event: object, reason?: string) => {
    if (reason == "backdropClick") {
      return;
    }
    setOpen(false);
  };

  const deleteRow = (index: number) => {
    const updatedItems = voucherClass.filter((_, i) => i !== index);
    formik.setFieldValue("voucherClsAdd", updatedItems);
  };

  const handleEdit = (index: number) => {
    const selectedVoucherClass = voucherClass[index];

    VClassFormik.setValues({
      voucherClsID: selectedVoucherClass.voucherClsID,
      voucherClsName: selectedVoucherClass.voucherClsName,
      voucherConfigID: selectedVoucherClass.voucherConfigID,
      voucherClsDtl: selectedVoucherClass.voucherClsDtl,
    });

    setEditRowIndex(index);
    setOpen(true);
    setTimeout(() => {
      voucherClassRef.current?.focus();
    }, 0);
  };

  const getRowErrors = (index: number) => {
    const rowError = VClassFormik.errors.voucherClsDtl?.[index];
    if (!rowError || typeof rowError !== "object") return null;

    const relevantKeys: (keyof IVoucherClsDtl)[] = [
      "accLedgerID",
      "calcMethod",
      "defaultValue",
      "roundingMethod",
      "removeZero",
    ];

    const rowErrors: Partial<Record<keyof IVoucherClsDtl, string>> = {};

    relevantKeys.forEach((key) => {
      const value = rowError[key];
      if (value) {
        rowErrors[key] = value;
      }
    });

    return Object.keys(rowErrors).length > 0 ? rowErrors : null;
  };

  return (
    <>
      <FxDataGrid
        stickyHeader
        showCellBorders
        columns={[
          {
            field: "voucherClsName",
            headerName: "Voucher Class Name",
          },
          {
            headerName: "Action",
            editable: true,
            headerAlign: "center",
            align: "center",
            renderCell: (_, index) => (
              <React.Fragment>
                <IconButton
                  tabIndex={-1}
                  size="small"
                  color="primary"
                  onClick={() => handleEdit(index!)}
                >
                  <Edit fontSize="small" />
                </IconButton>

                <IconButton
                  tabIndex={-1}
                  size="small"
                  color="error"
                  onClick={() => deleteRow(index!)}
                >
                  <Delete fontSize="small" />
                </IconButton>

                {formik.errors.voucherClsAdd &&
                  index !== undefined &&
                  typeof formik.errors.voucherClsAdd[index!] === "object" &&
                  formik.errors.voucherClsAdd[index] !== null && (
                    <Tooltip
                      arrow
                      title={
                        <ol>
                          {typeof formik.errors.voucherClsAdd[index] ===
                            "object" &&
                            "voucherClsName" in
                              formik.errors.voucherClsAdd[index] &&
                            Boolean(
                              formik.errors.voucherClsAdd[index].voucherClsName
                            ) && (
                              <li>
                                {
                                  formik.errors.voucherClsAdd[index]
                                    .voucherClsName
                                }
                              </li>
                            )}
                        </ol>
                      }
                    >
                      <IconButton color="secondary" tabIndex={-1}>
                        <BlinkingIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
              </React.Fragment>
            ),
          },
        ]}
        rows={voucherClass}
        renderFooterRows={
          <TableRow>
            <TableCell colSpan={1} />
            <TableCell align="right">
              <Button
                variant="contained"
                color="success"
                disabled={Boolean(formik.errors.voucherClsAdd)}
                startIcon={<Add fontSize="small" />}
                onClick={() => {
                  VClassFormik.resetForm();
                  setEditRowIndex(null);
                  setOpen(true);
                  setTimeout(() => {
                    voucherClassRef.current?.focus();
                  }, 0);
                }}
              >
                Add
              </Button>
            </TableCell>
          </TableRow>
        }
      />
      <Dialog open={open} onClose={handleVCClose} maxWidth="md" fullScreen>
        <DialogTitle display="flex" justifyContent="space-between">
          <Typography variant="h6">Add Voucher Class</Typography>
          <IconButton onClick={handleVCClose}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <FormikProvider value={VClassFormik}>
            <form
              onSubmit={VClassFormik.handleSubmit}
              onKeyDown={handleEnterKeyNavigation}
            >
              <Grid container size={12} spacing={1}>
                <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
                  <FxOutlinedInput
                    fullWidth
                    label="Voucher Class Name"
                    name="voucherClsName"
                    placeholder="Enter the Voucher Class Name"
                    onChange={VClassFormik.handleChange}
                    onBlur={VClassFormik.handleBlur}
                    value={VClassFormik.values.voucherClsName}
                    error={
                      VClassFormik.touched.voucherClsName &&
                      Boolean(VClassFormik.errors.voucherClsName)
                    }
                    autoFocus
                    helperText={
                      VClassFormik.touched.voucherClsName
                        ? VClassFormik.errors.voucherClsName
                        : ""
                    }
                    inputRef={voucherClassRef}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
                  <FxDataGrid
                    editCell={editCell}
                    setEditCell={setEditCell}
                    stickyHeader
                    showCellBorders
                    columns={[
                      {
                        field: "accLedgerName",
                        headerName: "Ledger Name",
                        editable: true,
                        renderCell: (row) => row.accLedgerName,
                        renderEditCell: (row, index) => (
                          <AccLedgerDropdown
                            autoFocus
                            value={row.accLedgerID}
                            onChange={(_, value) => {
                              handleEditVClassChange(
                                index!,
                                "accLedgerID",
                                value?.id
                              );
                              handleEditVClassChange(
                                index!,
                                "accLedgerName",
                                value?.name
                              );
                            }}
                          />
                        ),
                      },
                      {
                        field: "calcMethod",
                        headerName: "Calculation",
                        editable: true,
                        renderCell: (row) => row.calcMethod,
                        renderEditCell: (row, index) => (
                          <FormControl fullWidth>
                            <Select
                              autoFocus
                              name="calcMethod"
                              value={row.calcMethod ?? ""}
                              onChange={(e) =>
                                handleEditVClassChange(
                                  index!,
                                  "calcMethod",
                                  e.target.value
                                )
                              }
                            >
                              <MenuItem value={"Sub Total"}>Sub Total</MenuItem>
                              <MenuItem value={"From Assessable Value"}>
                                From Assessable Value
                              </MenuItem>
                              <MenuItem value={"Total Sales"}>
                                Total Sales
                              </MenuItem>
                              <MenuItem value={"Total Amount Rounding"}>
                                Total Amount Rounding
                              </MenuItem>
                            </Select>
                          </FormControl>
                        ),
                      },
                      {
                        field: "defaultValue",
                        headerName: "Default Value",
                        editable: true,
                        renderCell: (row) => row.defaultValue,
                        renderEditCell: (row, index) => (
                          <TextField
                            type="number"
                            autoFocus
                            value={row.defaultValue}
                            onChange={(e) => {
                              handleEditVClassChange(
                                index!,
                                "defaultValue",
                                e.target.value
                              );
                            }}
                          />
                        ),
                      },
                      {
                        field: "roundingMethod",
                        headerName: "Rounding Method",
                        editable: true,
                        renderCell: (row) => row.roundingMethod,
                        renderEditCell: (row, index) => (
                          <Select
                            name="roundingMethod"
                            value={row.roundingMethod}
                            onChange={(e) =>
                              handleEditVClassChange(
                                index!,
                                "roundingMethod",
                                e.target.value
                              )
                            }
                            fullWidth
                            autoFocus
                          >
                            <MenuItem value={"Downward Rounding"}>
                              Downward Rounding
                            </MenuItem>
                            <MenuItem value={"Normal Rounding"}>
                              Normal Rounding
                            </MenuItem>
                            <MenuItem value={"Upward Rounding"}>
                              Upward Rounding
                            </MenuItem>
                            <MenuItem value={"None"}>None</MenuItem>
                          </Select>
                        ),
                      },
                      {
                        field: "removeZero",
                        headerName: "Remove Zero",
                        editable: true,
                        renderCell: (row) => row.removeZero,
                        renderEditCell: (row, index) => (
                          <Select
                            name="removeZero"
                            value={row.removeZero}
                            onChange={(e) =>
                              handleEditVClassChange(
                                index!,
                                "removeZero",
                                e.target.value
                              )
                            }
                            autoFocus
                            fullWidth
                          >
                            <MenuItem value="Yes">Yes</MenuItem>
                            <MenuItem value="No">No</MenuItem>
                          </Select>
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
                                onClick={() => deleteVClassRow(index!)}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                              {rowErrors && (
                                <Tooltip
                                  arrow
                                  title={
                                    <ol style={{ paddingLeft: 16, margin: 0 }}>
                                      {Object.entries(rowErrors).map(
                                        ([key, message]) => (
                                          <li key={key}>{message}</li>
                                        )
                                      )}
                                    </ol>
                                  }
                                >
                                  <IconButton tabIndex={-1} color="secondary">
                                    <BlinkingIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </>
                          );
                        },
                      },
                    ]}
                    rows={voucherClsDtl}
                    renderFooterRows={
                      <TableRow>
                        <TableCell colSpan={5} />
                        <TableCell align="right">
                          <Button
                            variant="contained"
                            color="success"
                            disabled={Boolean(
                              VClassFormik.errors.voucherClsDtl &&
                                VClassFormik.errors.voucherClsDtl.length > 0
                            )}
                            startIcon={<Add fontSize="small" />}
                            onClick={addVCRow}
                          >
                            Add
                          </Button>
                        </TableCell>
                      </TableRow>
                    }
                  />
                  {VClassFormik.errors.voucherClsDtl &&
                    typeof VClassFormik.errors.voucherClsDtl === "string" && (
                      <Typography color="error" variant="body1" sx={{ mt: 1 }}>
                        {VClassFormik.errors.voucherClsDtl}
                      </Typography>
                    )}
                </Grid>
              </Grid>
              <Box display="flex" justifyContent="flex-end" gap={1} mt={50}>
                {VClassSaveActions}
              </Box>
            </form>
          </FormikProvider>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VoucherClass;

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  FormControl,
  CircularProgress,
  Alert,
  AlertTitle,
  TableRow,
  TableCell,
  TextField,
  IconButton,
  FormLabel,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";
import { Box, Grid, styled } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { HSNService, IHSN, IHSNTax } from "./HsnService";
import { Add, Cancel, Delete, Save, Error } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FxDataGrid } from "../../components/FxDataGrid";
import dayjs from "dayjs";
import { FxDatePicker } from "../../components/FxDatePicker";

interface IHSNFormProps {
  id?: number;
  onAfterSubmit?(values: IHSN): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const HSNForm: React.FC<IHSNFormProps> = React.memo(
  ({ id, onAfterSubmit, isDialogMode, onClose }) => {
    const HSNNameRef = useRef<HTMLInputElement>(null);
    const effectFromRef = useRef<HTMLInputElement | null>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);

    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IHSNTax;
    } | null>(null);

    const navigate = useNavigate();
    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const BlinkingIcon = styled(Error)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": {
          opacity: 0,
        },
      },
    }));

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      HSNService.deleteHSN(values.hsnid, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `HSN "${values.hsnCode}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/statutory-masters/hsnList`);
            }
          );
        })
        .catch((reason: any) => {
          if (reason.validationErrors) {
            const errorMessage = reason.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", `${errorMessage}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    const editMode = Boolean(id);
    const initialValues: IHSN = {
      hsnid: 0,
      hsnCode: "",
      hsnDescr: "",
      hsnType: "HSN",
      hsnTax: [],
    };
    const validationSchema = Yup.object({
      hsnCode: Yup.string().required("HSN Code is Required!").min(2).max(200),
      hsnTax: Yup.array()
        .of(
          Yup.object({
            effectFrom: Yup.date()
              .required("Effect From is Required!")
              .nullable(),
            gstPerc: Yup.number()
              .required("GST Perc is Required.!")
              .positive("GST Perc must be greater than 0.!"),
          })
        )
        .test("unique-items", function (rows) {
          if (!rows) return true;
          const seen = new Map<string, number>();
          const duplicates: string[] = [];
          rows.forEach((row, index) => {
            const key = `${row.effectFrom}-${row.gstPerc}`;
            if (seen.has(key)) {
              duplicates.push(
                `Row ${index + 1}:  ${dayjs(row.effectFrom).format(
                  "DD-MM-YYYY"
                )} - ${row.gstPerc}`
              );
            } else {
              seen.set(key, index);
            }
          });

          if (duplicates.length > 0) {
            return this.createError({
              path: "hsnTax",
              message: `Duplicate entries found:\n${duplicates.join("\n")}`,
            });
          }
          return true;
        }),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        console.log(values);
        const action = editMode
          ? HSNService.updateHSN(values, reason)
          : HSNService.createHSN(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `HSN "${values.hsnCode}" has been  ${
                editMode ? "Updated" : "Added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    formik.resetForm();
                    setTimeout(() => {
                      HSNNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/statutory-masters/hsnList`);
                  }
                }
              }
            );
          })
          .catch((reason: any) => {
            if (reason.validationErrors) {
              const errorMessage = reason.validationErrors
                .map(
                  (err: any, index: number) =>
                    `${index + 1}:${err.errorMessage}`
                )
                .join("\n");
              showMessageBox("Error", `${errorMessage}`, "error");
            } else {
              showAlert(reason.toString(), "error");
            }
          })
          .finally(() => {
            setBtnLoading(false);
          });
      },
    });

    const preventEdit = formik.values.alerts?.some(
      (alert) => alert.prevent_Edit
    );
    const preventDelete = formik.values.alerts?.some(
      (alert) => alert.prevent_Delete
    );

    const handleEnterKeyNavigation = useEnterKeyNavigation();

    const handleEditChange = (
      index: number,
      field: keyof IHSNTax,
      value: any
    ) => {
      setFieldValue(`hsnTax[${index}].${field}`, value);
    };

    useEffect(() => {
      if (id) {
        setLoading(true);
        HSNService.getByID(id)
          .then((response: any) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      HSNNameRef.current?.focus();
    }, [id]);

    const handleFormKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.ctrlKey && event.key === "s") {
        event.preventDefault();
        event.stopPropagation();
        if (!preventEdit) {
          if (editMode) {
            formik.validateForm().then((errors) => {
              if (Object.keys(errors).length === 0) {
                setDialogOpen(true);
              } else {
                setDialogOpen(false);
              }
            });
          } else {
            formik.handleSubmit();
          }
        }
      } else if (event.altKey && event.key.toLowerCase() === "x") {
        event.preventDefault();
        event.stopPropagation();

        if (editMode && isDialogMode) {
          onClose?.();
        } else if (editMode) {
          navigate(`/statutory-masters/hsnList`);
        } else {
          formik.resetForm();
          HSNNameRef.current?.focus();
        }
      } else if (
        event.altKey &&
        event.key.toLocaleLowerCase() === "d" &&
        !isDialogMode
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (!preventDelete) {
          if (editMode) {
            event.preventDefault();
            setDeleteDialog(true);
          }
        }
      } else {
        handleEnterKeyNavigation(event);
      }
    };

    const {
      values,
      errors,
      handleChange,
      handleBlur,
      handleSubmit,
      setFieldValue,
      touched,
    } = formik;

    const hsnTax = values.hsnTax;

    const addRow = () => {
      const newRow: IHSNTax = {
        effectFrom: "",
        gstPerc: 0,
      };
      const newIndex = values.hsnTax.length;
      setFieldValue("hsnTax", [...hsnTax, newRow]);
      setTimeout(() => {
        setEditCell({ rowIndex: newIndex, column: "effectFrom" });
      }, 0);
    };

    useEffect(() => {
      if (hsnTax.length > 0) {
        effectFromRef.current?.focus();
      }
    }, [hsnTax.length]);

    const deleteRow = (index: number) => {
      const updatedItems = hsnTax.filter((_, i) => i !== index);
      formik.setFieldValue("hsnTax", updatedItems);
    };

    const saveActions = (
      <>
        <Tooltip title="Click to Save [Ctrl+S]" arrow>
          <Button
            disabled={btnLoading || Boolean(errors.hsnTax)}
            type="submit"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
          >
            Save
          </Button>
        </Tooltip>
        <Tooltip title="Click to Clear the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              formik.resetForm();
              HSNNameRef.current?.focus();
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

    const updateActions = (
      <>
        <Tooltip title="Click to Update [Ctrl+S]" arrow>
          <Button
            disabled={btnLoading || preventEdit || Boolean(errors.hsnTax)}
            type="button"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
            onClick={() => {
              formik.validateForm().then((errors) => {
                if (Object.keys(errors).length === 0) {
                  setDialogOpen(true);
                } else {
                  setDialogOpen(false);
                }
              });
            }}
          >
            Update
          </Button>
        </Tooltip>
        {!isDialogMode && (
          <Tooltip title="Click to Delete [Alt+D]" arrow>
            <Button
              disabled={delBtnLoading || preventDelete}
              type="button"
              variant="contained"
              color="error"
              startIcon={<Delete />}
              endIcon={delBtnLoading ? <CircularProgress size={15} /> : null}
              onClick={() => {
                setDeleteDialog(true);
              }}
            >
              Delete
            </Button>
          </Tooltip>
        )}

        <Tooltip title="Click to Close the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              if (isDialogMode) {
                onClose?.();
              } else {
                navigate(`/statutory-masters/hsnList`);
              }
            }}
            variant="contained"
            color="secondary"
            startIcon={<Cancel />}
          >
            Close
          </Button>
        </Tooltip>
      </>
    );

    return loading ? (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="400px"
        width="550px"
      >
        <CircularProgress />
      </Box>
    ) : (
      <>
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {values.alerts && values.alerts.length > 0 && (
            <Alert severity="warning">
              <AlertTitle>Alerts : </AlertTitle>
              {formik.values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1} : ${alert.errorMessage}`}
                  {formik.values.alerts?.length != index && <br />}
                </span>
              ))}
            </Alert>
          )}
          <FxOutlinedInput
            label="HSN/SAC Code"
            name="hsnCode"
            placeholder="Enter the HSN/SAC Code"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.hsnCode}
            error={touched.hsnCode && Boolean(errors.hsnCode)}
            inputRef={HSNNameRef}
            autoFocus
            helperText={touched.hsnCode ? errors.hsnCode : ""}
          />
          <FxOutlinedInput
            label="HSN/SAC Desc"
            name="hsnDescr"
            placeholder="Enter the HSN/SAC Desc"
            onChange={handleChange}
            onBlur={handleBlur}
            multiline
            minRows={2}
            value={values.hsnDescr}
            error={touched.hsnDescr && Boolean(errors.hsnDescr)}
            helperText={touched.hsnDescr ? errors.hsnDescr : ""}
          />
          <FormControl fullWidth>
            <FormLabel>HSN/SAC Type</FormLabel>
            <Select
              name="hsnType"
              value={values.hsnType}
              onChange={handleChange}
            >
              <MenuItem value={"HSN"}>HSN</MenuItem>
              <MenuItem value={"SAC"}>SAC</MenuItem>
            </Select>
          </FormControl>
          <Grid size={12} sx={{ mt: 1 }}>
            <FxDataGrid
              editCell={editCell}
              setEditCell={setEditCell}
              stickyHeader
              showCellBorders
              columns={[
                {
                  field: "effectFrom",
                  headerName: "Effect From",
                  editable: true,
                  width: 200,
                  renderCell: (row) =>
                    dayjs(row.effectFrom).format("DD-MM-YYYY"),
                  renderEditCell: (row, index) => (
                    <FxDatePicker
                      autoFocus={true}
                      inputRef={effectFromRef}
                      value={row.effectFrom ? dayjs(row.effectFrom) : null}
                      onChange={(date) =>
                        handleEditChange(
                          index!,
                          "effectFrom",
                          date ? dayjs(date).format("YYYY-MM-DD") : ""
                        )
                      }
                    />
                  ),
                },
                {
                  field: "gstPerc",
                  headerName: "IGST Per",
                  editable: true,
                  width: 200,
                  renderCell: (row) => row.gstPerc,
                  renderEditCell: (row, index) => (
                    <TextField
                      type="number"
                      autoFocus
                      value={row.gstPerc}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9.]/g, "");
                        const parsed = parseFloat(value);
                        handleEditChange(
                          index!,
                          "gstPerc",
                          isNaN(parsed) ? null : parsed
                        );
                      }}
                      onBlur={() => {
                        if (row.gstPerc !== null && row.gstPerc !== undefined) {
                          handleEditChange(
                            index!,
                            "gstPerc",
                            Number(row.gstPerc)
                          );
                        }
                        setEditCell(null);
                      }}
                    />
                  ),
                },
                {
                  headerName: "Action",
                  headerAlign: "center",
                  editable: true,
                  align: "center",
                  renderCell: (_, index) => (
                    <React.Fragment>
                      <IconButton
                        tabIndex={-1}
                        size="small"
                        color="error"
                        onClick={() => deleteRow(index!)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                      {errors.hsnTax &&
                        index !== undefined &&
                        typeof errors.hsnTax[index!] === "object" &&
                        errors.hsnTax[index] !== null && (
                          <Tooltip
                            arrow
                            title={
                              <ol>
                                {typeof errors.hsnTax[index] === "object" &&
                                  "effectFrom" in errors.hsnTax[index] &&
                                  Boolean(errors.hsnTax[index].effectFrom) && (
                                    <li>{errors.hsnTax[index].effectFrom}</li>
                                  )}
                                {typeof errors.hsnTax[index] === "object" &&
                                  "gstPerc" in errors.hsnTax[index] &&
                                  Boolean(errors.hsnTax[index].gstPerc) && (
                                    <li>{errors.hsnTax[index].gstPerc}</li>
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
              rows={hsnTax}
              renderFooterRows={
                <TableRow>
                  <TableCell colSpan={2} />
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      color="success"
                      disabled={Boolean(
                        errors.hsnTax && errors.hsnTax.length > 0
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
          </Grid>
          {errors.hsnTax && typeof errors.hsnTax === "string" && (
            <Typography color="error">{errors.hsnTax}</Typography>
          )}
          <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
            {editMode ? updateActions : saveActions}
          </Box>
        </form>
        <EditDeleteConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleDialogConfirm}
          headerTitle="Confirm Update"
          question="Are you sure you want to update this HSN?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this HSN?"
          isEdit={false}
        />
      </>
    );
  }
);

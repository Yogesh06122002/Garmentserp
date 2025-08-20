/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tooltip,
  Button,
  FormControl,
  FormControlLabel,
  Switch,
  CircularProgress,
  Alert,
  AlertTitle,
  FormLabel,
  Select,
  MenuItem,
  Checkbox,
  FormHelperText,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { ProcessService, IProcess } from "./ProcessService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { StockTypeDropdown } from "../StockType/StockTypeDropdown";
import { HSNDropdown } from "../../StatutoryMasters/Hsn/HSNDropdown";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { useNavigationGuard } from "../../layout/useNavigationGuard";

interface IProcessFormProps {
  id?: number;
  onAfterSubmit?(values: IProcess): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const ProcessForm: React.FC<IProcessFormProps> = React.memo(
  ({ id, onAfterSubmit, isDialogMode, onClose }) => {
    const processNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);

    const navigate = useNavigate();
    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      ProcessService.deleteProcess(values.processID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Process "${values.processName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/processList`);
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
    const initialValues: IProcess = {
      isActive: true,
      processName: "",
      shortName: "",
      processID: 0,
      issueStockTypeID: 0,
      receiptStockTypeID: 0,
      inHouseProcess: false,
      foldingDelevery: false,
      rateFor: "Process Wise",
      finishedProcess: false,
      accessableDelevery: false,
      sacCodeId: 0,
      billFor: "Issue Qty",
    };
    const validationSchema = Yup.object({
      processName: Yup.string()
        .min(3)
        .max(200)
        .required("Process Name is Required!"),
      shortName: Yup.string()
        .min(2)
        .max(200)
        .required("ShortName is Required!"),
      billFor: Yup.string().required("Bill for is required!."),
      sacCodeId: Yup.number()
        .required("SAC is required!.")
        .min(1, "SAC is required!."),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);

        ProcessService.CreateOrUpdateProcess(values, reason)
          .then(() => {
            showMessageBox(
              "Success",
              `Process "${values.processName}" has been  ${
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
                      processNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/inventory-masters/processList`);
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

    const handleFormKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.ctrlKey && event.key === "s") {
        event.preventDefault();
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
            handleSubmit();
          }
        }
      } else if (event.altKey && event.key.toLowerCase() === "x") {
        event.preventDefault();

        if (!editMode) {
          formik.resetForm();
          processNameRef.current?.focus();
        } else if (isDialogMode) {
          onClose?.();
        } else {
          navigate(`/inventory-masters/processList`);
        }
      } else if (
        event.altKey &&
        event.key.toLocaleLowerCase() === "d" &&
        !isDialogMode
      ) {
        event.preventDefault();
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

    useEffect(() => {
      if (id) {
        setLoading(true);
        ProcessService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      processNameRef.current?.focus();
    }, [id]);

    const {
      values,
      errors,
      handleChange,
      handleBlur,
      handleSubmit,
      setFieldValue,
      touched,
    } = formik;

    useNavigationGuard(formik);

    const saveActions = (
      <>
        <Tooltip title="Click to Save [Ctrl+S]" arrow>
          <Button
            disabled={btnLoading}
            type="submit"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
          >
            Save
          </Button>
        </Tooltip>
        <Tooltip title={"Click to Clear the Form[Alt+X]"} arrow>
          <Button
            onClick={() => {
              formik.resetForm();
              processNameRef.current?.focus();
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
            disabled={btnLoading || preventEdit}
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

        <Tooltip
          title={
            isDialogMode
              ? "Click to Close the Form"
              : "Click to Close the Form[Alt+X]"
          }
          arrow
        >
          <Button
            onClick={() => {
              if (isDialogMode) {
                onClose?.();
              } else {
                navigate(`/inventory-masters/processList`);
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
        height="390px"
        width="100%"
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
          <Grid container size={12} spacing={1}>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Process Name"
                name="processName"
                placeholder="Enter the Process Name"
                inputRef={processNameRef}
                autoFocus
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.processName}
                error={touched.processName && Boolean(errors.processName)}
                helperText={touched.processName ? errors.processName : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Short Name"
                name="shortName"
                placeholder="Enter the Short Name"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.shortName}
                error={touched.shortName && Boolean(errors.shortName)}
                helperText={touched.shortName ? errors.shortName : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <StockTypeDropdown
                showLabel={true}
                value={values.issueStockTypeID}
                onChange={(_, value) =>
                  setFieldValue("issueStockTypeID", value ? value.id : "")
                }
                error={
                  touched.issueStockTypeID && Boolean(errors.issueStockTypeID)
                }
                helperText={
                  touched.issueStockTypeID ? errors.issueStockTypeID : ""
                }
                label={"Issue Stock Type"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <StockTypeDropdown
                showLabel={true}
                value={values.receiptStockTypeID}
                onChange={(_, value) =>
                  setFieldValue("receiptStockTypeID", value ? value.id : "")
                }
                error={
                  touched.receiptStockTypeID &&
                  Boolean(errors.receiptStockTypeID)
                }
                helperText={
                  touched.receiptStockTypeID ? errors.receiptStockTypeID : ""
                }
                label={"Receipt Stock Type"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FormControl
                fullWidth
                error={touched.rateFor && Boolean(errors.rateFor)}
              >
                <FormLabel>Rate Method</FormLabel>
                <Select
                  name="rateFor"
                  value={values.rateFor}
                  onChange={handleChange}
                >
                  <MenuItem value={"Process Wise"}>Process Wise</MenuItem>
                  <MenuItem value={"Item Wise"}>Item Wise</MenuItem>
                  <MenuItem value={"Colour Wise"}>Colour Wise</MenuItem>
                </Select>
                {touched.rateFor && errors.rateFor && (
                  <FormHelperText>{errors.rateFor}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FormControl
                fullWidth
                error={touched.billFor && Boolean(errors.billFor)}
              >
                <FormLabel>Bill For</FormLabel>
                <Select
                  name="billFor"
                  value={values.billFor}
                  onChange={handleChange}
                >
                  <MenuItem value={"Issue Qty"}>Issue Qty</MenuItem>
                  <MenuItem value={"Received Qty"}>Received Qty</MenuItem>
                </Select>
                {touched.billFor && errors.billFor && (
                  <FormHelperText>{errors.billFor}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <HSNDropdown
                showLabel={true}
                value={values.sacCodeId}
                onChange={(_, value) =>
                  setFieldValue("sacCodeId", value ? value.hsnId : "")
                }
                error={touched.sacCodeId && Boolean(errors.sacCodeId)}
                helperText={touched.sacCodeId ? errors.sacCodeId : ""}
              />
            </Grid>
            <Grid
              size={{ xs: 12, sm: 12, md: 3, lg: 3 }}
              sx={{ mt: 5, ml: 15 }}
            >
              <FormControl>
                <FormControlLabel
                  label="Accessories Delivery"
                  control={
                    <Checkbox
                      checked={values.accessableDelevery}
                      onChange={(e) =>
                        setFieldValue(
                          "accessableDelevery",
                          e.target.checked ? true : false
                        )
                      }
                    />
                  }
                />
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }} sx={{ mt: 5, ml: 5 }}>
              <FormControl>
                <FormControlLabel
                  label="In House Process"
                  control={
                    <Checkbox
                      checked={values.inHouseProcess}
                      onChange={(e) =>
                        setFieldValue(
                          "inHouseProcess",
                          e.target.checked ? true : false
                        )
                      }
                    />
                  }
                />
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }} sx={{ mt: 5, ml: 5 }}>
              <FormControl>
                <FormControlLabel
                  label="Folding Delivery"
                  control={
                    <Checkbox
                      checked={values.foldingDelevery}
                      onChange={(e) =>
                        setFieldValue(
                          "foldingDelevery",
                          e.target.checked ? true : false
                        )
                      }
                    />
                  }
                />
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }} sx={{ mt: 5, ml: 5 }}>
              <FormControl>
                <FormControlLabel
                  label="Finished Process"
                  control={
                    <Checkbox
                      checked={values.finishedProcess}
                      onChange={(e) =>
                        setFieldValue(
                          "finishedProcess",
                          e.target.checked ? true : false
                        )
                      }
                    />
                  }
                />
              </FormControl>
            </Grid>
          </Grid>
          {editMode && (
            <FormControl>
              <FormControlLabel
                control={
                  <Switch
                    checked={values.isActive}
                    onChange={(e) =>
                      setFieldValue("isActive", e.target.checked)
                    }
                  />
                }
                label="Is Active"
              />
            </FormControl>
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
          question="Are you sure you want to update this Process?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Process?"
          isEdit={false}
        />
      </>
    );
  }
);

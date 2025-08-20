/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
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
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { GodownService, IGodown } from "./GodownService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { LocationDropdown } from "../Location/LocationDropdown";
import { LedgerDropdown } from "../../masters/Ledger/LedgerDropdown";

interface IGodownFormProps {
  id?: number;
  onAfterSubmit?(values: IGodown): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const GodownForm: React.FC<IGodownFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const godownNameRef = useRef<HTMLInputElement>(null);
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
      GodownService.deleteGodown(values.godownID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Godown "${values.godownName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/godownList`);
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
    const initialValues: IGodown = {
      godownName: "",
      address: "",
      godownID: 0,
      godownType: "Inhouse",
      isDefault: false,
      alias: "",
      isActive: true,
      locationID: 0,
      ledgerID: 0,
    };
    const validationSchema = Yup.object({
      godownName: Yup.string()
        .min(3)
        .max(200)
        .required("Godown Name is Required!"),
      alias: Yup.string().min(2).max(200).required("alias is Required!"),
      locationID: Yup.number().when("godownType", {
        is: "Inhouse",
        then: (schema) =>
          schema
            .required("Location is Required!")
            .min(1, "Location is  Required! "),
        otherwise: (schema) => schema.notRequired(),
      }),
      ledgerID: Yup.number().when("godownType", {
        is: "Party",
        then: (schema) =>
          schema.min(1, "Party is Required!").required("Party is Required!"),
        otherwise: (schema) => schema.notRequired(),
      }),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? GodownService.updateGodown(values, reason)
          : GodownService.createGodown(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `Godown "${values.godownName}" has been  ${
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
                      godownNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/inventory-masters/godownList`);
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

    useEffect(() => {
      if (id) {
        setLoading(true);
        GodownService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      godownNameRef.current?.focus();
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
          navigate(`/inventory-masters/godownList`);
        } else {
          formik.resetForm();
          godownNameRef.current?.focus();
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

    useEffect(() => {
      if (values.godownType === "Party") {
        setFieldValue("defaultGodown", false);
        setFieldValue("locationID", 0);
      } else if (values.godownType === "Inhouse") {
        setFieldValue("ledgerID", 0);
      }
    }, [values.godownType, setFieldValue]);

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
        <Tooltip title="Click to Clear the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              formik.resetForm();
              godownNameRef.current?.focus();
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
        <Tooltip title="Click to Close the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              if (isDialogMode) {
                onClose?.();
              } else {
                navigate(`/inventory-masters/godownList`);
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
        height="350px"
        width="800px"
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
                label="Godown Name"
                name="godownName"
                placeholder="Enter the Godown Name"
                inputRef={godownNameRef}
                autoFocus
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.godownName}
                error={touched.godownName && Boolean(errors.godownName)}
                helperText={touched.godownName ? errors.godownName : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Alias"
                name="alias"
                placeholder="Enter the Alias"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.alias}
                error={touched.alias && Boolean(errors.alias)}
                helperText={touched.alias ? errors.alias : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
              <FxOutlinedInput
                label="Address"
                name="address"
                placeholder="Enter the Address"
                onChange={handleChange}
                onBlur={handleBlur}
                multiline
                minRows={2}
                value={values.address}
                error={touched.address && Boolean(errors.address)}
                helperText={touched.address ? errors.address : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <FormLabel>Godown Type</FormLabel>
                <Select
                  name="godownType"
                  value={values.godownType}
                  onChange={handleChange}
                >
                  <MenuItem value={"Inhouse"}>Inhouse</MenuItem>
                  <MenuItem value={"Party"}>Party</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {values.godownType === "Inhouse" && (
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                <LocationDropdown
                  showLabel={true}
                  value={values.locationID}
                  onChange={(_event, value) => {
                    setFieldValue("locationID", value?.id);
                  }}
                  error={Boolean(errors.locationID)}
                  onBlur={handleBlur}
                  helperText={errors.locationID}
                />
              </Grid>
            )}
            {values.godownType === "Party" && (
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                <LedgerDropdown
                  error={Boolean(errors.ledgerID)}
                  label="Party"
                  showLabel
                  value={values.ledgerID}
                  onChange={(_event, value) => {
                    setFieldValue("ledgerID", value?.id);
                  }}
                  onBlur={handleBlur}
                  helperText={errors.ledgerID}
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }} sx={{ mt: 2 }}>
              <FormControl>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={values.isDefault}
                      onChange={(e) =>
                        setFieldValue("isDefault", e.target.checked)
                      }
                    />
                  }
                  label="Default Godown"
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
          question="Are you sure you want to update this Godown?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Godown?"
          isEdit={false}
        />
      </>
    );
  }
);

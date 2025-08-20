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
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../../components/MessageBox";
import { useSnackBar } from "../../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../../components/useEnterKeyNavigation";
import { EmployeeService, IEmployee } from "./EmployeeService";

interface IEmployeeFormProps {
  id?: number;
  onAfterSubmit?(values: IEmployee): void;
  onEditRow?(id: number): void;
  onFetchList?(): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const EmployeeForm: React.FC<IEmployeeFormProps> = React.memo(
  ({ id, onAfterSubmit, onEditRow, onFetchList, onClose, isDialogMode }) => {
    const employeeNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);

    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      EmployeeService.deleteEmployee(values.employeeID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Employee "${values.employeeName}" deleted successfully!`,
            "success",
            () => {
              formik.resetForm();
              onEditRow?.(0);
              onFetchList?.();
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

    const initialValues: IEmployee = {
      employeeID: 0,
      employeeName: "",
      isActive: true,
    };

    const validationSchema = Yup.object({
      employeeName: Yup.string()
        .min(3)
        .max(200)
        .required("Employee Name is required!"),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? EmployeeService.createOrUpdateEmployee(values, reason)
          : EmployeeService.createOrUpdateEmployee(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `Employee "${values.employeeName}" has been ${
                editMode ? "updated" : "added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    formik.resetForm();
                    setTimeout(() => {
                      employeeNameRef.current?.focus();
                    }, 0);
                    onFetchList?.();
                  } else {
                    onFetchList?.();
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
      if (id != 0) {
        setLoading(true);
        EmployeeService.getByID(id!)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      setTimeout(() => {
        employeeNameRef.current?.focus();
      }, 10);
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
            handleSubmit();
          }
        }
      } else if (event.altKey && event.key.toLowerCase() === "x") {
        event.preventDefault();
        event.stopPropagation();
        if (editMode && isDialogMode) {
          onClose?.();
        } else {
          formik.resetForm();
          employeeNameRef.current?.focus();
        }
      } else if (event.altKey && event.key.toLocaleLowerCase() === "d") {
        event.preventDefault();
        event.stopPropagation();
        if (!preventDelete && editMode) {
          setDeleteDialog(true);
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
              employeeNameRef.current?.focus();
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
        {isDialogMode && (
          <Tooltip title={"Click to Close the Form [Alt+X]"} arrow>
            <Button
              onClick={() => {
                if (isDialogMode) {
                  onClose?.();
                }
              }}
              variant="contained"
              color="secondary"
              startIcon={<Cancel />}
            >
              Close
            </Button>
          </Tooltip>
        )}
      </>
    );

    return loading ? (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="250px"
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
          <Grid container gap={1}>
            <FxOutlinedInput
              label="Employee Name"
              name="employeeName"
              placeholder="Enter the Employee Name"
              inputRef={employeeNameRef}
              autoFocus
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.employeeName}
              error={touched.employeeName && Boolean(errors.employeeName)}
              helperText={touched.employeeName ? errors.employeeName : ""}
            />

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
          </Grid>
          <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
            {editMode ? updateActions : saveActions}
          </Box>
        </form>
        <EditDeleteConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleDialogConfirm}
          headerTitle="Confirm Update"
          question="Are you sure you want to update this Employee?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Employee?"
          isEdit={false}
        />
      </>
    );
  }
);

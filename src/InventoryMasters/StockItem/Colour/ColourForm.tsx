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
} from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { ColourService, IColour } from "./ColourService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../../components/MessageBox";
import { useSnackBar } from "../../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../../components/useEnterKeyNavigation";

interface IColourFormProps {
  id?: number;
  onAfterSubmit?(values: IColour): void;
  onEditRow?(id: number): void;
  onFetchList?(): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const ColourForm: React.FC<IColourFormProps> = React.memo(
  ({ id, onAfterSubmit, onEditRow, onFetchList, onClose, isDialogMode }) => {
    const colourNameRef = useRef<HTMLInputElement>(null);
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
      ColourService.deleteColour(values.colourID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Colour "${values.colourName}" deleted successfully!`,
            "success",
            () => {
              formik.resetForm();
              onFetchList?.();
              onEditRow?.(0);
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

    const initialValues: IColour = {
      colourName: "",
      colourID: 0,
      isActive: true,
      category: "",
    };

    const validationSchema = Yup.object({
      colourName: Yup.string()
        .min(3)
        .max(200)
        .required("Colour Name is Required!"),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? ColourService.updateColour(values, reason)
          : ColourService.addColour(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `Colour "${values.colourName}" has been ${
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
                      colourNameRef.current?.focus();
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
        ColourService.getByID(id!)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      colourNameRef.current?.focus();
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
          colourNameRef.current?.focus();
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
              colourNameRef.current?.focus();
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
              <AlertTitle>Alerts :</AlertTitle>
              {formik.values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1} : ${alert.errorMessage}`}
                  {formik.values.alerts?.length !== index + 1 && <br />}
                </span>
              ))}
            </Alert>
          )}
          <FxOutlinedInput
            label="Colour Name"
            name="colourName"
            placeholder="Enter the Colour Name"
            inputRef={colourNameRef}
            autoFocus
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.colourName}
            error={touched.colourName && Boolean(errors.colourName)}
            helperText={touched.colourName ? errors.colourName : ""}
          />
          <FormControl fullWidth>
            <FormLabel>Category</FormLabel>
            <Select
              name="category"
              value={values.category}
              onChange={handleChange}
            >
              <MenuItem value={"Yarn & Fabric"}>Yarn & Fabric</MenuItem>
              <MenuItem value={"Accessories"}>Accessories</MenuItem>
            </Select>
          </FormControl>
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
          question="Are you sure you want to update this Colour?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Colour?"
          isEdit={false}
        />
      </>
    );
  }
);

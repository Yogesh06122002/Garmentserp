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
  Checkbox,
} from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { PriceListService, IPriceList } from "./PriceListService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";

interface IPriceListFormProps {
  id?: number;
  onAfterSubmit?(values: IPriceList): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const PriceListForm: React.FC<IPriceListFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const priceListNameRef = useRef<HTMLInputElement>(null);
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
      PriceListService.deletePriceList(values.priceListID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `PriceList "${formik.values.priceListName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/priceListList`);
            }
          );
        })
        .catch((reason) => {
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
    const initialValues: IPriceList = {
      isActive: true,
      priceListID: 0,
      priceListName: "",
      defaultPrice: false,
    };
    const validationSchema = Yup.object({
      priceListName: Yup.string()
        .required("Price List Name is Required!")
        .min(3)
        .max(200),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? PriceListService.updatePriceList(values, reason)
          : PriceListService.createPriceList(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `PriceList "${values.priceListName}" has been  ${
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
                      priceListNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/inventory-masters/priceListList`);
                  }
                }
              }
            );
          })
          .catch((reason) => {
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
        PriceListService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      priceListNameRef.current?.focus();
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
          navigate(`/inventory-masters/priceListList`);
        } else {
          formik.resetForm();
          priceListNameRef.current?.focus();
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
              priceListNameRef.current?.focus();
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
                navigate(`/inventory-masters/priceListList`);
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
        height="200px"
        width="550px"
      >
        <CircularProgress />
      </Box>
    ) : (
      <>
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {formik.values.alerts && formik.values.alerts.length > 0 && (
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
            label="Price List Name"
            name="priceListName"
            placeholder="Enter the Price List Name"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.priceListName}
            error={touched.priceListName && Boolean(errors.priceListName)}
            inputRef={priceListNameRef}
            autoFocus
            helperText={touched.priceListName ? errors.priceListName : ""}
          />
          <FormControl>
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.defaultPrice}
                  onChange={(e) =>
                    setFieldValue("defaultPrice", e.target.checked)
                  }
                />
              }
              label="Default Price List"
            />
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
          question="Are you sure you want to update this Price List?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Price List?"
          isEdit={false}
        />
      </>
    );
  }
);

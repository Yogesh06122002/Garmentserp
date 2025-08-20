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
import { Box } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { BrandService, IBrand } from "./BrandService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../../components/MessageBox";
import { useSnackBar } from "../../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../../components/useEnterKeyNavigation";

interface IBrandFormProps {
  id?: number;
  onAfterSubmit?(values: IBrand): void;
  onEditRow?(id: number): void;
  onFetchList?(): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const BrandForm: React.FC<IBrandFormProps> = React.memo(
  ({ id, onAfterSubmit, onEditRow, onFetchList, onClose, isDialogMode }) => {
    const brandNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [reason, setReason] = useState("");
    const [delBtnLoading, setDelBtnLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);

    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      BrandService.deleteBrand(values.brandID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Brand "${values.brandName}" deleted successfully!`,
            "success",
            () => {
              formik.resetForm();
              onEditRow?.(0);
              onFetchList?.();
            }
          );
        })
        .catch((err: any) => {
          if (err.validationErrors) {
            const errorMessage = err.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", `${errorMessage}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => setDelBtnLoading(false));
    };

    const editMode = Boolean(id);

    const initialValues: IBrand = {
      brandName: "",
      brandID: 0,
      isActive: false,
      shortName: "",
      fabricDescr: "",
    };

    const validationSchema = Yup.object({
      brandName: Yup.string()
        .min(3)
        .max(200)
        .required("Brand Name is Required!"),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? BrandService.updateBrand(values, reason)
          : BrandService.addBrand(values);

        action
          .then(() => {
            showMessageBox(
              "Success",
              `Brand "${values.brandName}" ${
                editMode ? "updated" : "added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(values);
                } else {
                  formik.resetForm();
                  onFetchList?.();
                  onEditRow?.(0);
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
          .finally(() => setBtnLoading(false));
      },
    });

    const preventEdit = formik.values.alerts?.some((a) => a.prevent_Edit);
    const preventDelete = formik.values.alerts?.some((a) => a.prevent_Delete);
    const handleEnterKeyNavigation = useEnterKeyNavigation();

    useEffect(() => {
      if (id && id !== 0) {
        setLoading(true);
        BrandService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      brandNameRef.current?.focus();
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
          brandNameRef.current?.focus();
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
          >
            {btnLoading ? <CircularProgress size={15} /> : "Save"}
          </Button>
        </Tooltip>
        <Tooltip title="Click to Clear the Form[Alt+X]">
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              formik.resetForm();
              brandNameRef.current?.focus();
            }}
            startIcon={<Cancel />}
          >
            Clear
          </Button>
        </Tooltip>
      </>
    );

    const updateActions = (
      <>
        <Tooltip title="Click to Update [Ctrl+S]">
          <Button
            disabled={btnLoading || preventEdit}
            variant="contained"
            color="success"
            startIcon={<Save />}
            onClick={() =>
              formik
                .validateForm()
                .then((e) => !Object.keys(e).length && setDialogOpen(true))
            }
          >
            Update
          </Button>
        </Tooltip>
        {!isDialogMode && (
          <Tooltip title="Delete [Alt+D]">
            <Button
              disabled={delBtnLoading || preventDelete}
              variant="contained"
              color="error"
              startIcon={<Delete />}
              onClick={() => setDeleteDialog(true)}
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
        justifyContent="center"
        alignItems="center"
        height="250px"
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
            label="Brand Name"
            name="brandName"
            placeholder="Enter Brand Name"
            inputRef={brandNameRef}
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.brandName}
            error={touched.brandName && Boolean(errors.brandName)}
            helperText={touched.brandName ? errors.brandName : ""}
          />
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
          <FxOutlinedInput
            label="Fabric Description"
            name="fabricDescr"
            placeholder="Enter the Fabric Description"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.fabricDescr}
            error={touched.fabricDescr && Boolean(errors.fabricDescr)}
            helperText={touched.fabricDescr ? errors.fabricDescr : ""}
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
          <Box display="flex" justifyContent="flex-end" mt={2} gap={1}>
            {editMode ? updateActions : saveActions}
          </Box>
        </form>
        <EditDeleteConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleDialogConfirm}
          headerTitle="Confirm Update"
          question="Are you sure you want to update this Brand?"
          isEdit
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Brand?"
          isEdit={false}
        />
      </>
    );
  }
);

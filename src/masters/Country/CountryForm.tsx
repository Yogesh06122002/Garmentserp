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
import { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { countryService, ICountry } from "./CountryService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";

interface CountryFormProps {
  id?: number;
  onAfterSubmit?(values: ICountry): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const CountryForm = ({
  id,
  onAfterSubmit,
  onClose,
  isDialogMode,
}: CountryFormProps) => {
  const countryNameRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [reason, setReason] = useState<string>("");
  const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();
  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const handleDialogConfirm = (reason: string) => {
    setReason(reason);
    formik.handleSubmit();
    setDialogOpen(false);
  };

  const handleDelete = (reason: string) => {
    setDelBtnLoading(true);
    countryService
      .deleteCountry(formik.values.countryID!, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `Country "${formik.values.countryName}" Deleted  successfully!`,
          "success",
          () => {
            navigate("/common-masters/country-list");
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
  const initialValues: ICountry = {
    countryID: 0,
    countryName: "",
    shortName: "",
    isActive: true,
  };
  const validationSchema = Yup.object({
    countryName: Yup.string()
      .required("Country Name is Required.!")
      .min(3)
      .max(200),
    shortName: Yup.string().required("Short Name is Required.!").min(2).max(10),
  });
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      const action = editMode
        ? countryService.updateCountry(values, reason)
        : countryService.addCountry(values);
      action
        .then(() => {
          showMessageBox(
            "Success",
            `Country "${values.countryName}" has been  ${
              editMode ? "updated" : "Added"
            } successfully!`,
            "success",
            () => {
              if (onAfterSubmit) {
                onAfterSubmit(formik.values);
              } else {
                if (!editMode) {
                  formik.resetForm();
                  setTimeout(() => {
                    countryNameRef.current?.focus();
                  }, 0);
                } else {
                  navigate("/common-masters/country-list");
                }
              }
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
          setBtnLoading(false);
        });
    },
  });
  useEffect(() => {
    if (id) {
      setLoading(true);
      countryService
        .getCountryById(id)
        .then((response) => {
          formik.setValues({
            ...response.data,
          });
        })
        .finally(() => setLoading(false));
    } else {
      formik.setValues(initialValues);
    }
    countryNameRef.current?.focus();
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
        navigate("/common-masters/country-list");
      } else {
        formik.resetForm();
        countryNameRef.current?.focus();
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
  const preventEdit = formik.values.alerts?.some((alert) => alert.prevent_Edit);
  const preventDelete = formik.values.alerts?.some(
    (alert) => alert.prevent_Delete
  );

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
      <Tooltip title="Click to Clear the Form [Alt+X]" arrow>
        <Button
          onClick={() => {
            formik.resetForm();
            countryNameRef.current?.focus();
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
        <Tooltip title="Click to Delete[Alt+D]" arrow>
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
      <Tooltip title={"Click to Close the Form [Alt+X]"} arrow>
        <Button
          onClick={() => {
            if (isDialogMode) {
              onClose?.();
            } else {
              navigate("/common-masters/country-list");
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
      width="100%"
    >
      <CircularProgress />
    </Box>
  ) : (
    <>
      <form onSubmit={formik.handleSubmit} onKeyDown={handleFormKeyDown}>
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
          label="Country Name"
          name="countryName"
          placeholder="Enter the Country Name"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.countryName}
          error={
            formik.touched.countryName && Boolean(formik.errors.countryName)
          }
          inputRef={countryNameRef}
          autoFocus
          helperText={
            formik.touched.countryName ? formik.errors.countryName : ""
          }
        />

        <FxOutlinedInput
          label="Short Name"
          name="shortName"
          placeholder="Enter the Short Name"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.shortName}
          error={formik.touched.shortName && Boolean(formik.errors.shortName)}
          helperText={formik.touched.shortName ? formik.errors.shortName : ""}
        />
        {editMode && (
          <FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={formik.values.isActive}
                  onChange={(e) =>
                    formik.setFieldValue("isActive", e.target.checked)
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
        question="Are you sure you want to update this Country?"
        isEdit={true}
      />
      <EditDeleteConfirmDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this Country?"
        isEdit={false}
      />
    </>
  );
};

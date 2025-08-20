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
import { districtService, IDistrict } from "./DistrictService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { StateDropdown } from "../State/StateDropdown";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";

interface DistrictFormProps {
  id?: number;
  onAfterSubmit?(values: IDistrict): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const DistrictForm = ({
  id,
  onAfterSubmit,
  onClose,
  isDialogMode,
}: DistrictFormProps) => {
  const districtNameRef = useRef<HTMLInputElement>(null);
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
    districtService
      .deleteDistrict(formik.values.districtID!, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `District "${formik.values.districtName}" Deleted  successfully!`,
          "success",
          () => {
            navigate("/common-masters/district-list");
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
  const initialValues: IDistrict = {
    districtID: 0,
    districtName: "",
    shortName: "",
    isActive: true,
    stateID: 0,
    stateName: "",
  };

  const validationSchema = Yup.object({
    districtName: Yup.string()
      .required("District Name is Required!")
      .min(3)
      .max(200),
    shortName: Yup.string().required("Short Name is Required!").min(2).max(10),
    stateID: Yup.number()
      .required("State is Required!")
      .min(1, "Please Select a State"),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      const action = editMode
        ? districtService.updateDistrict(values, reason)
        : districtService.addDistrict(values);
      action
        .then(() => {
          showMessageBox(
            "Success",
            `District "${values.districtName}" has been  ${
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
                    districtNameRef.current?.focus();
                  }, 0);
                } else {
                  navigate("/common-masters/district-list");
                }
              }
            }
          );
        })
        .catch((reason) => {
          if (reason.validationErrors) {
            showMessageBox(
              "Error",
              reason.validationErrors
                .map(
                  (err: any, index: number) =>
                    `${index + 1}:${err.errorMessage}`
                )
                .join("\n"),
              "error"
            );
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
      districtService
        .getDistrictById(id)
        .then((response) => {
          formik.setValues(response.data);
        })
        .finally(() => setLoading(false));
    } else {
      formik.setValues(initialValues);
    }
    districtNameRef.current?.focus();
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
        navigate("/common-masters/district-list");
      } else {
        formik.resetForm();
        districtNameRef.current?.focus();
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
            districtNameRef.current?.focus();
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
          disabled={btnLoading}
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
            disabled={delBtnLoading}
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

      <Tooltip title="Click to Close the Form [Alt+X]" arrow>
        <Button
          onClick={() => {
            if (isDialogMode) {
              onClose?.();
            } else {
              navigate("/common-masters/district-list");
            }
          }}
          variant="contained"
          color="error"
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
      height="250px"
      width="500px"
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
          label="District Name"
          name="districtName"
          placeholder="Enter the District Name"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.districtName}
          error={
            formik.touched.districtName && Boolean(formik.errors.districtName)
          }
          inputRef={districtNameRef}
          autoFocus
          helperText={
            formik.touched.districtName ? formik.errors.districtName : ""
          }
        />

        <FxOutlinedInput
          label="Short Name"
          name="shortName"
          placeholder="Enter the Short Code"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.shortName}
          error={formik.touched.shortName && Boolean(formik.errors.shortName)}
          helperText={formik.touched.shortName ? formik.errors.shortName : ""}
        />

        <StateDropdown
          value={formik.values.stateID}
          onChange={(_, value) => {
            formik.setFieldValue("stateID", value?.id);
            formik.setFieldValue("stateName", value?.name);
          }}
          error={formik.touched.stateID && Boolean(formik.errors.stateID)}
          helperText={formik.touched.stateID ? formik.errors.stateID : ""}
          countryID={1}
          showLabel={true}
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
        question="Are you sure you want to update this District?"
        isEdit={true}
      />
      <EditDeleteConfirmDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this District?"
        isEdit={false}
      />
    </>
  );
};

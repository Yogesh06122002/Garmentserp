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
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { AgentService, IAgent } from "./AgentService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { CountryDropdown } from "../Country/CountryDropdown";
import { StateDropdown } from "../State/StateDropdown";
import { DistrictDropdown } from "../District/DistrictDropdown";
import { CityDropdown } from "../City/CityDropdown";

interface IAgentFormProps {
  id?: number;
  onAfterSubmit?(values: IAgent): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const AgentForm: React.FC<IAgentFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const agentNameRef = useRef<HTMLInputElement>(null);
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
      AgentService.deleteAgent(values.agentID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Agent "${values.agentName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/common-masters/agentList`);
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
            showMessageBox("Error.!", `${errorMessage}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    const editMode = Boolean(id);
    const initialValues: IAgent = {
      isActive: true,
      agentName: "",
      address: "",
      contactNo: "",
      email: "",
      panNo: "",
      comissionPerc: 0,
      agentID: 0,
      countryID: 0,
      stateID: 0,
      districtID: 0,
      city: "",
      incentiveApplicable: false,
    };
    const validationSchema = Yup.object({
      agentName: Yup.string()
        .min(3)
        .max(200)
        .required("Agent Name is Required!"),
      city: Yup.string().required("City is Required!."),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? AgentService.createOrUpdateAgent(values, reason)
          : AgentService.createOrUpdateAgent(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `Agent "${values.agentName}" has been  ${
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
                      agentNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/common-masters/agentList`);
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
        AgentService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      agentNameRef.current?.focus();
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
          navigate(`/common-masters/agentList`);
        } else {
          formik.resetForm();
          agentNameRef.current?.focus();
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
              agentNameRef.current?.focus();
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
                navigate(`/common-masters/agentList`);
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
        height="650px"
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
                label="Agent Name"
                name="agentName"
                placeholder="Enter the Agent Name"
                inputRef={agentNameRef}
                autoFocus
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.agentName}
                error={touched.agentName && Boolean(errors.agentName)}
                helperText={touched.agentName ? errors.agentName : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Contact No"
                name="contactNo"
                placeholder="Enter the Phone No"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.contactNo}
                error={touched.contactNo && Boolean(errors.contactNo)}
                helperText={touched.contactNo ? errors.contactNo : ""}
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
              <CountryDropdown
                showLabel={true}
                value={values.countryID}
                error={touched.countryID && Boolean(errors.countryID)}
                onChange={(_event, value) => {
                  formik.setFieldValue("countryID", value?.id);
                }}
                helperText={touched.countryID ? errors.countryID : ""}
                onBlur={handleBlur}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <StateDropdown
                value={values.stateID}
                error={touched.stateID && Boolean(errors.stateID)}
                onChange={(_event, value) => {
                  setFieldValue("stateID", value?.id);
                }}
                helperText={touched.stateID ? errors.stateID : ""}
                onBlur={handleBlur}
                countryID={values.countryID}
                showLabel={true}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <DistrictDropdown
                value={values.districtID}
                error={touched.districtID && Boolean(errors.districtID)}
                onChange={(_event, value) => {
                  setFieldValue("districtID", value?.id);
                }}
                helperText={touched.districtID ? errors.districtID : ""}
                onBlur={handleBlur}
                stateID={values.stateID}
                showLabel={true}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <CityDropdown
                value={values.city}
                showLabel={true}
                error={touched.city && Boolean(errors.city)}
                helperText={touched.city ? errors.city : ""}
                onChange={(_event, newValue) => {
                  formik.setFieldValue("city", newValue ? newValue.name : "");
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Email"
                name="email"
                placeholder="Enter the Email"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.email}
                error={touched.email && Boolean(errors.email)}
                helperText={touched.email ? errors.email : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="PAN No"
                name="panNo"
                placeholder="Enter the PAN No"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.panNo}
                error={touched.panNo && Boolean(errors.panNo)}
                helperText={touched.panNo ? errors.panNo : ""}
              />
            </Grid>
            <Grid container spacing={10} size={12}>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                <FxOutlinedInput
                  label="Comission Percentage"
                  name="comissionPerc"
                  placeholder="Enter the Percentage"
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value)) {
                      handleChange(e);
                    }
                  }}
                  type="number"
                  onBlur={handleBlur}
                  value={values.comissionPerc}
                  error={touched.comissionPerc && Boolean(errors.comissionPerc)}
                  helperText={touched.comissionPerc ? errors.comissionPerc : ""}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }} mt={5}>
                <FormControl>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={values.incentiveApplicable}
                        onChange={(e) =>
                          setFieldValue("incentiveApplicable", e.target.checked)
                        }
                      />
                    }
                    label="Incentive Applicable"
                  />
                </FormControl>
              </Grid>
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
          question="Are you sure you want to update this Agent?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Agent?"
          isEdit={false}
        />
      </>
    );
  }
);

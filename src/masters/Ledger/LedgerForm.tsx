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
  Dialog,
  DialogTitle,
  Typography,
  IconButton,
  Divider,
  DialogContent,
  Checkbox,
  DialogActions,
  Select,
  MenuItem,
  FormLabel,
  colors,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import {
  LedgerService,
  ILedger,
  ILedgerProcess,
  ILedgerTransport,
} from "./LedgerService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import CloseIcon from "@mui/icons-material/Close";
import { FxDataGrid } from "../../components/FxDataGrid";
import CheckIcon from "@mui/icons-material/Check";
import { CountryDropdown } from "../Country/CountryDropdown";
import { StateDropdown } from "../State/StateDropdown";
import { DistrictDropdown } from "../District/DistrictDropdown";
import { AgentDropdown } from "../Agent/AgentDropDown";
import { CompanyDropdown } from "../../Admin Tools/Company/CompanyDropdown";
import { ProcessService } from "../../InventoryMasters/Process/ProcessService";
import { TransportDropdown } from "../Transport/TransportDropdown";
import { companyService } from "../../Admin Tools/Company/CompanyService";
import { CityDropdown } from "../City/CityDropdown";

interface ILedgerFormProps {
  id?: number;
  onAfterSubmit?(values: ILedger): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const LedgerForm: React.FC<ILedgerFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const ledgerNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [open, setOpen] = useState<boolean>(false);
    const [processLink, setProcessLink] = useState<ILedgerProcess[]>([]);
    const [transOpen, setTransOpen] = useState<boolean>(false);
    const [transport, setTransport] = useState<ILedgerTransport[]>([]);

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
      LedgerService.deleteLedger(values.ledgerID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Ledger "${values.ledgerName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/common-masters/ledgerList`);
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

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setOpen(false);
        setTransOpen(false);
      }
    };

    const editMode = Boolean(id);
    const initialValues: ILedger = {
      ledgerID: 0,
      ledgerName: "",
      alias: "",
      ledgerType: "",
      address: "",
      countryID: 0,
      stateID: 0,
      districtID: 0,
      cityName: "",
      pincode: "",
      mobileNo: "",
      contactNo: "",
      contactPerson: "",
      email: "",
      gstNo: "",
      panNo: "",
      compLinkID: 0,
      isActive: true,
      agentID: 0,
      ledgerProcess: [],
      ledgerTransport: [],
    };
    const validationSchema = Yup.object({
      ledgerName: Yup.string()
        .min(3)
        .max(200)
        .required("Ledger Name is Required!."),
      alias: Yup.string().min(2).max(200).required("alias is Required!."),

      ledgerType: Yup.string().required("Ledger Type is Required!."),
      cityName: Yup.string().when("ledgerType", {
        is: (val: string) => val !== "Branch / Associates",
        then: (schema) => schema.required("City is Required!."),
        otherwise: (schema) => schema.notRequired(),
      }),
      districtID: Yup.number().when("ledgerType", {
        is: (val: string) => val !== "Branch / Associates",
        then: (schema) =>
          schema
            .required("District is Required!.")
            .min(1, "District is Required!."),
        otherwise: (schema) => schema.notRequired(),
      }),
      pincode: Yup.number().min(6).required("Pincode is Required!."),
      agentID: Yup.number()
        .required("Agent is Required!.")
        .min(1, "Agent is Required!."),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? LedgerService.updateLedger(values, reason)
          : LedgerService.createLedger(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `Ledger "${values.ledgerName}" has been  ${
                editMode ? "Updated" : "Added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    formik.resetForm();
                    processDetail();
                    transportDetail();
                    setTimeout(() => {
                      ledgerNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/common-masters/ledgerList`);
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
        LedgerService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
            setTransport(response.data.ledgerTransport);
            setProcessLink(response.data.ledgerProcess);
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
        processDetail();
        transportDetail();
      }
      ledgerNameRef.current?.focus();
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
          navigate(`/common-masters/ledgerList`);
        } else {
          formik.resetForm();
          ledgerNameRef.current?.focus();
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

    const handleCheckboxChange = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: ILedgerProcess
    ) => {
      const updatedProcessLink = processLink.map((item) =>
        item.processID === row.processID
          ? { ...item, selected: event.target.checked }
          : item
      );

      setProcessLink(updatedProcessLink);
      formik.setValues({
        ...formik.values,
        ledgerProcess: updatedProcessLink,
      });
    };

    const handleCheckboxChangeBill = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: ILedgerProcess
    ) => {
      const updatedProcessLink = processLink.map((item) =>
        item.processID === row.processID
          ? { ...item, billable: event.target.checked }
          : item
      );
      setProcessLink(updatedProcessLink);
      formik.setValues({
        ...formik.values,
        ledgerProcess: updatedProcessLink,
      });
    };

    useEffect(() => {
      companyService.getCompanyById(values.compLinkID).then((response) => {
        values.address = response.data.address;
        values.countryID = response.data.countryID;
        values.countryID = response.data.countryID;
        values.stateID = response.data.stateID;
        values.districtID = response.data.districtID;
        values.cityName = response.data.cityName;
        values.pincode = String(response.data.pincode);
        values.contactNo = response.data.contactNo;
        values.contactPerson = response.data.contactPerson;
        values.email = response.data.email;
      });
      // CompanyService.getTaxInfo(values.compLinkID).then((res) => {
      //   values.gstNo = res.data.gstiNo;
      //   values.panNo = res.data.panNo;
      // });
    }, [values.compLinkID]);

    useEffect(() => {
      if (values.ledgerType !== "Branch / Associates") {
        setFieldValue("compLinkID", 0);
      }
    }, [values.ledgerType]);

    const processDetail = () => {
      ProcessService.getProcessDropdown().then((response) => {
        const mappedData: ILedgerProcess[] = response.data.map((item) => ({
          ledgerProcessID: 0,
          processID: item.id,
          processName: item.name,
          ledgerID: values.ledgerID,
          selected: false,
          billable: false,
          alerts: [],
        }));
        setProcessLink(mappedData);
      });
    };

    const transportDetail = () => {
      companyService.getGroupCompany().then((response) => {
        const mappedData: ILedgerTransport[] = response.data.map((item) => ({
          ledgerTransportID: 0,
          transportID: 0,
          transportName: "",
          companyName: item.name,
          compID: item.id,
          ledgerID: values.ledgerID,
          alerts: [],
        }));
        setTransport(mappedData);
      });
    };

    useEffect(() => {
      if (!id) {
        processDetail();
        transportDetail();
      }
    }, []);

    const handleCloseTransport = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setTransOpen(false);
        formik.setFieldValue("ledgertransport", transport);
      }
    };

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
              setProcessLink((prev) =>
                prev.map((item) => ({
                  ...item,
                  selected: false,
                  billable: false,
                }))
              );
              setTransport((prev) =>
                prev.map((item) => ({
                  ...item,
                  transportID: 0,
                  transportName: "",
                }))
              );
              ledgerNameRef.current?.focus();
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
                navigate(`/common-masters/ledgerList`);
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
                label="Ledger Name"
                name="ledgerName"
                placeholder="Enter the Ledger Name"
                inputRef={ledgerNameRef}
                autoFocus
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.ledgerName}
                error={touched.ledgerName && Boolean(errors.ledgerName)}
                helperText={touched.ledgerName ? errors.ledgerName : ""}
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
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <FormLabel>Ledger Type</FormLabel>
                <Select
                  value={values.ledgerType}
                  onChange={handleChange}
                  name="ledgerType"
                >
                  <MenuItem value={"Branch / Associates"}>
                    Branch / Associates
                  </MenuItem>
                  <MenuItem value={"Sundry Creators"}>Sundry Creators</MenuItem>
                  <MenuItem value={"Sundry Debitors"}>Sundry Debitors</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => setOpen(true)}
                sx={{ mt: 6, ml: 6 }}
              >
                Process Link
              </Button>
            </Grid>
            <Grid>
              <Button
                variant="contained"
                color="warning"
                onClick={() => {
                  setTransOpen(true);
                }}
                sx={{ mt: 6, ml: 6 }}
              >
                Transport
              </Button>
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
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <CompanyDropdown
                showLabel={true}
                value={values.compLinkID}
                error={touched.compLinkID && Boolean(errors.compLinkID)}
                onChange={(_event, value) => {
                  setFieldValue("compLinkID", value?.id);
                }}
                helperText={touched.compLinkID ? errors.compLinkID : ""}
                onBlur={handleBlur}
                label={"Company Link"}
                disabled={values.ledgerType !== "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <CountryDropdown
                showLabel={true}
                value={values.countryID}
                error={touched.countryID && Boolean(errors.countryID)}
                onChange={(_event, value) => {
                  formik.setFieldValue("countryID", value?.id);
                }}
                helperText={touched.countryID ? errors.countryID : ""}
                onBlur={handleBlur}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <StateDropdown
                showLabel={true}
                value={values.stateID}
                error={touched.stateID && Boolean(errors.stateID)}
                onChange={(_event, value) => {
                  setFieldValue("stateID", value?.id);
                }}
                helperText={touched.stateID ? errors.stateID : ""}
                onBlur={handleBlur}
                disabled={values.ledgerType == "Branch / Associates"}
                countryID={values.countryID}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <DistrictDropdown
                showLabel={true}
                value={values.districtID}
                error={touched.districtID && Boolean(errors.districtID)}
                onChange={(_event, value) => {
                  setFieldValue("districtID", value?.id);
                }}
                helperText={touched.districtID ? errors.districtID : ""}
                onBlur={handleBlur}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <CityDropdown
                value={values.cityName}
                showLabel={true}
                error={touched.cityName && Boolean(errors.cityName)}
                helperText={touched.cityName ? errors.cityName : ""}
                onChange={(_event, newValue) => {
                  formik.setFieldValue(
                    "cityName",
                    newValue ? newValue.name : ""
                  );
                }}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="Pincode"
                name="pincode"
                placeholder="Enter the Pincode"
                onChange={(event) => {
                  const value = event.target.value;
                  if (/^\d*$/.test(value)) {
                    handleChange(event);
                  }
                }}
                onBlur={handleBlur}
                value={values.pincode}
                error={touched.pincode && Boolean(errors.pincode)}
                helperText={touched.pincode ? errors.pincode : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="Mobile No"
                name="mobileNo"
                placeholder="Enter the Mobile No"
                onChange={(event) => {
                  const value = event.target.value;
                  if (/^\d*$/.test(value)) {
                    handleChange(event);
                  }
                }}
                onBlur={handleBlur}
                value={values.mobileNo}
                error={touched.mobileNo && Boolean(errors.mobileNo)}
                helperText={touched.mobileNo ? errors.mobileNo : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="Phone No"
                name="contactNo"
                placeholder="Enter the Phone No"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.contactNo}
                error={touched.contactNo && Boolean(errors.contactNo)}
                helperText={touched.contactNo ? errors.contactNo : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="Contact Person"
                name="contactPerson"
                placeholder="Enter the Contact Person"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.contactPerson}
                error={touched.contactPerson && Boolean(errors.contactPerson)}
                helperText={touched.contactPerson ? errors.contactPerson : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="Email"
                name="email"
                placeholder="Enter the Email"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.email}
                error={touched.email && Boolean(errors.email)}
                helperText={touched.email ? errors.email : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="GST No"
                name="gstNo"
                placeholder="Enter the GST No"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.gstNo}
                error={touched.gstNo && Boolean(errors.gstNo)}
                helperText={touched.gstNo ? errors.gstNo : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxOutlinedInput
                label="PAN No"
                name="panNo"
                placeholder="Enter the PAN No"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.panNo}
                error={touched.panNo && Boolean(errors.panNo)}
                helperText={touched.panNo ? errors.panNo : ""}
                disabled={values.ledgerType == "Branch / Associates"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <AgentDropdown
                value={values.agentID}
                error={touched.agentID && Boolean(errors.agentID)}
                onChange={(_event, value) => {
                  setFieldValue("agentID", value?.id);
                }}
                helperText={touched.agentID ? errors.agentID : ""}
                showLabel={true}
                onBlur={handleBlur}
              />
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
          question="Are you sure you want to update this Ledger?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Ledger?"
          isEdit={false}
        />
        <Dialog open={open} onClose={handleClose}>
          <DialogTitle
            sx={{
              display: "flex",
              p: 1,
              justifyContent: "space-between",
              bgcolor: colors.pink[700],
              color: "white",
            }}
          >
            <Typography fontSize={"22px"}>Process Link</Typography>
            <IconButton onClick={handleClose} color="inherit">
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 1 }}>
            <FxDataGrid
              stickyHeader
              showCellBorders
              columns={[
                {
                  field: "processName",
                  headerName: "Process",
                },
                {
                  field: "selected",
                  headerName: "Select",
                  align: "center",
                  headerAlign: "center",
                  width: 100,
                  renderCell: (row, index) => {
                    if (index === undefined) return null;
                    return (
                      <Checkbox
                        sx={{
                          padding: 0,
                        }}
                        checked={row.selected}
                        onChange={(event) => {
                          handleCheckboxChange(event, row);
                        }}
                      />
                    );
                  },
                },
                {
                  field: "billable",
                  headerName: "Billable",
                  align: "center",
                  headerAlign: "center",
                  width: 100,
                  renderCell: (row, index) => {
                    if (index === undefined) return null;
                    return (
                      <Checkbox
                        sx={{
                          padding: 0,
                        }}
                        checked={row.billable}
                        onChange={(event) => {
                          handleCheckboxChangeBill(event, row);
                        }}
                      />
                    );
                  },
                },
              ]}
              rows={processLink}
            />
          </DialogContent>
          <DialogActions>
            <Button
              color="success"
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={handleClose}
            >
              Ok
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog open={transOpen} onClose={handleClose}>
          <DialogTitle
            sx={{
              display: "flex",
              p: 1,
              justifyContent: "space-between",
              bgcolor: colors.orange[800],
              color: "white",
            }}
          >
            <Typography fontSize={"22px"}>Transport</Typography>
            <IconButton onClick={handleClose} color="inherit">
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 1 }}>
            {Array.isArray(transport) && (
              <FxDataGrid
                stickyHeader
                showCellBorders
                columns={[
                  {
                    field: "companyName",
                    headerName: "Company",
                  },
                  {
                    field: "transportID",
                    headerName: "Transport",
                    align: "center",
                    headerAlign: "center",
                    width: 300,
                    renderCell: (row, index) => {
                      if (index === undefined) return null;
                      return (
                        <TransportDropdown
                          value={row.transportID}
                          onBlur={handleBlur}
                          onChange={(_, value) => {
                            if (value) {
                              row.transportID = value?.id ?? 0;
                              row.transportName = value?.name ?? "";
                            }
                          }}
                        />
                      );
                    },
                  },
                ]}
                rows={transport}
              />
            )}
          </DialogContent>
          <DialogActions>
            <Button
              color="success"
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={handleCloseTransport}
            >
              Ok
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }
);

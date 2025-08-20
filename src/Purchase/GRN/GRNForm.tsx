/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { IGRNHeader, GRNService } from "./GRNService";
import React, { useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { useFormik } from "formik";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import {
  Alert,
  AlertTitle,
  Button,
  CircularProgress,
  FormControl,
  FormLabel,
  MenuItem,
  Select,
  Tooltip,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Grid } from "@mui/system";
import { Cancel, Delete, Print, Save } from "@mui/icons-material";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { FxDatePicker } from "../../components/FxDatePicker";
import { StockTypeDropdown } from "../../InventoryMasters/StockType/StockTypeDropdown";
import { LedgerDropdown } from "../../masters/Ledger/LedgerDropdown";
import { GRNYarnDtl } from "./GRNYarnDtl";
import { GRNFabricDtl } from "./GRNFabricDtl";
import GRNAccDtl from "./GRNAccDtl";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface IGRNFormProps {
  date: string;
  id?: number;
  onAfterSubmit?(values: IGRNHeader): void;
  onOrderDateChange?: (newDate: string) => void;
}

export const GRNForm: React.FC<IGRNFormProps> = React.memo(
  ({ date, id, onAfterSubmit }) => {
    const firstFocusRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [currentDate, setCurrentDate] = useState<string>(
      dayjs(date).format("YYYY-MM-DD")
    );

    const navigate = useNavigate();
    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const [printBtnLoading, setprintBtnLoading] = useState<boolean>(false);
    const InvoiceNoRef = useRef<HTMLInputElement>(null);
    const location = useLocation();

    const handleFocus = () => {
      InvoiceNoRef.current?.focus();
    };

    useEffect(() => {
      handleFocus();
    }, [location]);

    const editMode = Boolean(id);

    const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
    const minDate = sessionData.booksBeginsFrom
      ? dayjs(sessionData.booksBeginsFrom)
      : null;
    const maxDate = dayjs();

    const initialValues: IGRNHeader = {
      grnID: 0,
      grnNo: "",
      grnDate: dayjs(currentDate).format("YYYY-MM-DD"),
      grnType: "Purchase - With PO",
      deptID: 0,
      deptName: "",
      ledgerID: 0,
      ledgerName: "",
      refNo: 0,
      poNo: 0,
      lotNo: 0,
      location: "Main Location",
      deliveryAt: "",
      remarks: "",
      alerts: [],
      yarnDtl: [],
      fabricDtl: [],
      accDtl: [],
    };

    const validationSchema = Yup.object({
      grnNo: Yup.string().required("GRN No is Required.!").min(1).max(75),
      grnDate: Yup.date()
        .typeError("GRN Date must be a valid date")
        .required("GRN Date is required")
        .min(dayjs(minDate).toDate(), "Date must be on or after " + minDate)
        .max(
          dayjs(maxDate).toDate(),
          "Date must be on or before " + maxDate.format("YYYY-MM-DD")
        ),
      deptID: Yup.number()
        .min(1, "Department Name is Required!.")
        .required("Department Name is Required!"),
      grnType: Yup.string().required("GRN Type is Required!"),
      ledgerID: Yup.number()
        .required("Ledger Name is Required.!")
        .min(1, "Ledger Name is Required.!"),
    });

    const resetForm = () => {
      formik.resetForm({
        values: {
          ...initialValues,
          grnDate: values.grnDate,
        },
      });
      firstFocusRef.current?.focus();
    };

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        (editMode
          ? GRNService.updateGRN(values, reason)
          : GRNService.createGRN(values)
        )
          .then(() => {
            showMessageBox(
              "Success",
              `GRN "${values.grnNo}" has been ${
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
                      InvoiceNoRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/purchase/grnList`);
                  }
                }
              }
            );
          })
          .catch((reason) => {
            console.error(reason);
            if (reason.alerts) {
              const errorMessage = reason.alerts
                .map((err: any) => err.errorMessage)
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

    const {
      values,
      errors,
      handleChange,
      handleBlur,
      handleSubmit,
      setFieldValue,
    } = formik;

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      formik.handleSubmit();
      setDialogOpen(false);
    };

    const preventEdit = values.alerts?.some((alert) => alert.prevent_Edit);
    const preventDelete = values.alerts?.some((alert) => alert.prevent_Delete);

    useEffect(() => {
      if (id) {
        setLoading(true);
        GRNService.getByID(id)
          .then((response) => {
            formik.setValues({ ...response.data });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
    }, [id]);

    useEffect(() => {
      const handleKeyPress = (event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === "s") {
          event.preventDefault();
          if (editMode) {
            formik.validateForm().then((errors) => {
              if (Object.keys(errors).length === 0) {
                setDialogOpen(true);
              }
            });
          } else {
            formik.handleSubmit();
          }
        }
        if (event.altKey && event.key.toLowerCase() === "x") {
          if (editMode) {
            navigate(`/grnList?&currentDate=${currentDate}`);
          } else {
            resetForm();
          }
        }
        if (event.altKey && event.key.toLowerCase() === "d") {
          if (editMode) {
            setDeleteDialog(true);
          }
        }
        if (event.ctrlKey && event.key === "p") {
          event.preventDefault();
          if (id) {
            setprintBtnLoading(true);
          }
        }
      };
      document.addEventListener("keydown", handleKeyPress);
      return () => {
        document.removeEventListener("keydown", handleKeyPress);
      };
    }, [currentDate, editMode, formik, navigate]);

    const enterKeyNavigation = useEnterKeyNavigation();

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      GRNService.deleteGRN(values.grnID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `GRN "${formik.values.grnNo}" deleted successfully!`,
            "success",
            () => {
              navigate(`/grnList?currentDate=${currentDate}`);
            }
          );
        })
        .catch((reason) => {
          showAlert(reason.toString(), "error");
        })
        .finally(() => setDelBtnLoading(false));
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
              resetForm();
              handleFocus();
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
        <Tooltip title="Click to Delete [Alt+D]" arrow>
          <Button
            disabled={delBtnLoading || preventDelete}
            type="button"
            variant="contained"
            color="error"
            startIcon={<Delete />}
            endIcon={delBtnLoading ? <CircularProgress size={15} /> : null}
            onClick={() => setDeleteDialog(true)}
          >
            Delete
          </Button>
        </Tooltip>
        <Tooltip title="Click to Print" arrow>
          <Button
            color="secondary"
            variant="contained"
            disabled={printBtnLoading}
            sx={{ ml: 1 }}
            startIcon={<Print />}
            endIcon={printBtnLoading ? <CircularProgress size={15} /> : null}
            onClick={() => {}}
          >
            Print
          </Button>
        </Tooltip>
        <Tooltip title="Click to Close the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              navigate(`/grnList?currentDate=${currentDate}`);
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
        height="500px"
        width="100%"
      >
        <CircularProgress />
      </Box>
    ) : (
      <>
        <form onKeyDown={enterKeyNavigation} onSubmit={handleSubmit}>
          {values.alerts && values.alerts.length > 0 && (
            <Alert severity="warning">
              <AlertTitle>Alerts :</AlertTitle>
              {values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1} : ${alert.errorMessage}`}
                  {values.alerts?.length !== index && <br />}
                </span>
              ))}
            </Alert>
          )}

          <Grid container spacing={1} size={12}>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="GRN No"
                name="grnNo"
                onChange={handleChange}
                value={values.grnNo}
                error={Boolean(errors.grnNo)}
                helperText={errors.grnNo}
                inputRef={InvoiceNoRef}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxDatePicker
                label="GRN Date"
                onChange={(_value) => {
                  setFieldValue("grnDate", _value?.format("YYYY-MM-DD") || "");
                  setCurrentDate(_value?.format("YYYY-MM-DD") || "");
                }}
                value={dayjs(values.grnDate)}
                error={Boolean(errors.grnDate)}
                helperText={errors.grnDate}
                minDate={minDate!}
                maxDate={maxDate}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3 }}>
              <FormControl fullWidth>
                <FormLabel>GRN Type</FormLabel>
                <Select
                  onChange={handleChange}
                  name="grnType"
                  value={values.grnType}
                >
                  <MenuItem value={"Purchase - With PO"}>
                    Purchase - With PO
                  </MenuItem>
                  <MenuItem value={"Purchase - Without PO"}>
                    Purchase - Without PO
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3 }}>
              <StockTypeDropdown
                error={Boolean(errors.deptID)}
                label="Department"
                showLabel
                value={values.deptID}
                onChange={(_event, value) => {
                  setFieldValue("deptID", value?.id);
                  setFieldValue("deptName", value?.name);
                }}
                onBlur={handleBlur}
                helperText={errors.deptID}
                placeHolder={"Select the Department"}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3 }}>
              <LedgerDropdown
                error={Boolean(errors.ledgerID)}
                label="Party"
                showLabel
                value={values.ledgerID}
                onChange={(_event, value) => {
                  setFieldValue("ledgerID", value?.id);
                  setFieldValue("ledgerName", value?.name);
                }}
                onBlur={handleBlur}
                helperText={errors.ledgerID}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="Ref No"
                name="refNo"
                onChange={handleChange}
                value={values.refNo}
                error={Boolean(errors.refNo)}
                helperText={errors.refNo}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="PO No"
                name="poNo"
                onChange={handleChange}
                value={values.poNo}
                error={Boolean(errors.poNo)}
                helperText={errors.poNo}
              />
            </Grid>
            {values.deptName === "Fabric" && (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <FxOutlinedInput
                  fullWidth
                  label="Lot No"
                  name="lotNo"
                  onChange={handleChange}
                  value={values.lotNo}
                  error={Boolean(errors.lotNo)}
                  helperText={errors.lotNo}
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3 }}>
              <FormControl fullWidth>
                <FormLabel>Location</FormLabel>
                <Select
                  onChange={handleChange}
                  name="location"
                  value={values.location}
                >
                  <MenuItem value={"Main Location"}>Main Location</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
              <FxOutlinedInput
                fullWidth
                label="Delivery At"
                name="deliveryAt"
                onChange={handleChange}
                value={values.deliveryAt}
                error={Boolean(errors.deliveryAt)}
                helperText={errors.deliveryAt}
              />
            </Grid>

            <Grid size={12} sx={{ mt: 1 }}>
              {values.deptName === "Yarn" && <GRNYarnDtl formik={formik} />}
              {values.deptName === "Fabric" && <GRNFabricDtl formik={formik} />}
              {values.deptName === "Accessory" && <GRNAccDtl formik={formik} />}
            </Grid>
          </Grid>

          <Grid container size={12} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Remarks"
                name="remarks"
                value={values.remarks}
                onChange={handleChange}
                onBlur={handleBlur}
                multiline
                rows={3}
              />
            </Grid>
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
          question="Are you sure you want to update this GRN?"
          isEdit={true}
        />

        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this GRN?"
          isEdit={false}
        />
      </>
    );
  }
);

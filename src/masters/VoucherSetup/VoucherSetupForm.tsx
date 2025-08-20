/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  FormControl,
  FormControlLabel,
  CircularProgress,
  Alert,
  AlertTitle,
  FormLabel,
  Select,
  MenuItem,
  RadioGroup,
  Radio,
  FormHelperText,
  Switch,
  Typography,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { VoucherSetupService, IVoucherSetup } from "./VoucherSetupService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import dayjs from "dayjs";
import VoucherClass from "./VoucherClass";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import VoucherConfigType from "./VoucherConfigType";

interface IVoucherSetupFormProps {
  id?: number;
  onAfterSubmit?(values: IVoucherSetup): void;
  isDialogMode?: boolean;
  onClose?: () => void;
  currentDate?: string;
}

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

export const VoucherSetupForm: React.FC<IVoucherSetupFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode, currentDate }) => {
    const voucherSetupNameRef = useRef<HTMLInputElement>(null);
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
      VoucherSetupService.deleteVoucherSetup(values.voucherConfigID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `VoucherSetup "${values.voucherName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(
                `/common-masters/voucherConfigurationList?currentDate=${currentDate}`
              );
            }
          );
        })
        .catch((reason: any) => {
          if (reason.validationErrors) {
            const validationErrors = reason.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error.!", `${validationErrors}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
    const minDate = sessionData.booksBeginsFrom
      ? dayjs(sessionData.booksBeginsFrom)
      : null;
    const maxDate = dayjs();

    const editMode = Boolean(id);
    const initialValues: IVoucherSetup = {
      voucherConfigID: 0,
      under: "GRN",
      isDefault: false,
      voucherName: "",
      isActive: true,
      voucherConfigTypeAdd: [],
      voucherClsAdd: [],
    };
    const validationSchema = Yup.object({
      voucherName: Yup.string()
        .min(3)
        .max(200)
        .required("Voucher Name is Required!."),
      under: Yup.string().required("Under is Required!."),
      voucherConfigTypeAdd: Yup.array().of(
        Yup.object().shape({
          applicableFrom: Yup.string()
            .required("Applicable From is required")
            .test(
              "minDate",
              `Applicable From cannot be before ${minDate?.format(
                "DD-MM-YYYY"
              )}`,
              (value) => {
                if (!minDate || !value) return true;
                return dayjs(value).isSameOrAfter(minDate, "day");
              }
            )
            .test(
              "maxDate",
              `Applicable From cannot be after ${maxDate.format("DD-MM-YYYY")}`,
              (value) => {
                if (!maxDate || !value) return true;
                return dayjs(value).isSameOrBefore(maxDate, "day");
              }
            ),
          startNo: Yup.number()
            .required("Start No is required")
            .positive("Start No must be greater than zero"),
          periodicity: Yup.string().required("Periodicity is required!."),
          showZeros: Yup.boolean().required("Show Zeros is Required!."),
          numbering: Yup.string().required("Numbering is required!."),
          numberOfDigits: Yup.number().required(
            "Number Of Digits is required!."
          ),
        })
      ),
      voucherClsAdd: Yup.array().test(
        "unique-voucherClsName",
        "Voucher Class must be unique!",
        (voucherCls) => {
          if (!voucherCls) return true;
          const names = voucherCls.map((v) => v.voucherClsName);
          const unique = new Set(names);
          return unique.size === names.length;
        }
      ),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? VoucherSetupService.updateVoucherSetup(values, reason)
          : VoucherSetupService.createVoucherSetup(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `VoucherSetup "${values.voucherName}" has been  ${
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
                      voucherSetupNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(
                      `/common-masters/voucherConfigurationList?currentDate=${currentDate}`
                    );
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

    const { values, errors, handleChange, handleBlur, handleSubmit, touched } =
      formik;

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
        VoucherSetupService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      voucherSetupNameRef.current?.focus();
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
          navigate(
            `/common-masters/voucherConfigurationList?currentDate=${currentDate}`
          );
        } else {
          formik.resetForm();
          voucherSetupNameRef.current?.focus();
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

    const saveActions = (
      <>
        <Tooltip title="Click to Save [Ctrl+S]" arrow>
          <Button
            disabled={
              btnLoading ||
              Boolean(errors.voucherConfigTypeAdd) ||
              Boolean(errors.voucherClsAdd)
            }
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
              voucherSetupNameRef.current?.focus();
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
            disabled={
              btnLoading ||
              preventEdit ||
              Boolean(errors.voucherConfigTypeAdd) ||
              Boolean(errors.voucherClsAdd)
            }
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
                navigate(
                  `/common-masters/voucherConfigurationList?currentDate=${currentDate}`
                );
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
        height="550px"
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
            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }}>
              <FxOutlinedInput
                label="Voucher Name"
                name="voucherName"
                placeholder="Enter the Voucher Name"
                inputRef={voucherSetupNameRef}
                autoFocus
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.voucherName}
                error={touched.voucherName && Boolean(errors.voucherName)}
                helperText={touched.voucherName ? errors.voucherName : ""}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }}>
              <FormControl fullWidth>
                <FormLabel>Under</FormLabel>
                <Select
                  name="under"
                  value={values.under}
                  onChange={handleChange}
                >
                  <MenuItem value={"Goods Receipt Note"}>
                    Goods Receipt Note
                  </MenuItem>
                  <MenuItem value={"Purchase Invoice"}>
                    Purchase Invoice
                  </MenuItem>
                  <MenuItem value={"Purchase Invoice - Yarn"}>
                    Purchase Invoice - Yarn
                  </MenuItem>
                  <MenuItem value={"Purchase Order"}>Purchase Order</MenuItem>
                  <MenuItem value={"Purchase Order - Yarn"}>
                    Purchase Order - Yarn
                  </MenuItem>
                  <MenuItem value={"Purchase Return"}>Purchase Return</MenuItem>
                  <MenuItem value={"Purchase"}>Purchase</MenuItem>
                  <MenuItem value={"Debit/Credit Note"}>
                    Debit/Credit Note
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 3, lg: 3 }}>
              <FormControl
                component="fieldset"
                sx={{
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  pl: 2,
                  pr: 2,
                }}
                fullWidth
              >
                <FormLabel component="legend">Default Voucher?</FormLabel>
                <RadioGroup
                  name="isDefault"
                  value={String(values.isDefault)}
                  onChange={(e) => {
                    formik.setFieldValue(
                      "isDefault",
                      e.target.value === "true"
                    );
                  }}
                  onBlur={formik.handleBlur}
                  sx={{ display: "flex", flexDirection: "row" }}
                >
                  <FormControlLabel
                    value="true"
                    control={<Radio />}
                    label="Yes"
                  />
                  <FormControlLabel
                    value="false"
                    control={<Radio />}
                    label="No"
                  />
                </RadioGroup>
                {touched.isDefault && errors.isDefault && (
                  <FormHelperText>{errors.isDefault}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={12} sx={{ mt: 1 }}>
              <VoucherConfigType
                formik={formik}
                minDate={minDate}
                maxDate={maxDate}
              />
            </Grid>
            <Grid size={6} sx={{ mt: 1 }}>
              <VoucherClass formik={formik} />
              {formik.errors.voucherClsAdd &&
                typeof formik.errors.voucherClsAdd === "string" && (
                  <Typography color="error" variant="body1" sx={{ mt: 1 }}>
                    {formik.errors.voucherClsAdd}
                  </Typography>
                )}
            </Grid>
          </Grid>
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
          question="Are you sure you want to update this Voucher Configuration?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Voucher Configuration?"
          isEdit={false}
        />
      </>
    );
  }
);

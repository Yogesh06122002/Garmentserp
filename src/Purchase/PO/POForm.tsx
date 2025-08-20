/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { IPOHeader, POService } from "./POService";
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { useFormik } from "formik";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import {
  Alert,
  AlertTitle,
  Button,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { Grid, Box } from "@mui/system";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { FxDatePicker } from "../../components/FxDatePicker";

import { Cancel, Delete, Print, Save } from "@mui/icons-material";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { LedgerDropdown } from "../../masters/Ledger/LedgerDropdown";
import POAccDtl from "./POAccDtl";
import { POFabricDtl } from "./POFabricDtl";
import { POYarnDtl } from "./POYarnDtl";
import { StockTypeDropdown } from "../../InventoryMasters/StockType/StockTypeDropdown";
import TransactionDate from "../../components/TransactionDate";
import { useSelector } from "react-redux";
import { RootState } from "../../layout/Store";
import { VoucherSetupService } from "../../masters/VoucherSetup/VoucherSetupService";
import {
  IDropdownOptions,
  Round,
  VoucherSetup,
} from "../../shared/shared.models";
import { StockTypeService } from "../../InventoryMasters/StockType/StockTypeService";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface IPOFormProps {
  id?: number;
  onAfterSubmit?(values: IPOHeader): void;
  onOrderDateChange?: (newDate: string) => void;
  voucherConfigID: number;
}

export const POForm: React.FC<IPOFormProps> = React.memo(
  ({ id, onAfterSubmit, voucherConfigID }) => {
    const firstFocusRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [uomDtl, setUomDtl] = useState<IDropdownOptions>({
      id: 0,
      name: "",
    });
    const [voucherSetup, setVoucherSetup] = useState<VoucherSetup>();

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

    const { startDate, endDate, currentDate } = useSelector(
      (state: RootState) => state.date
    );

    const minDate = dayjs(startDate);
    const maxDate = dayjs(endDate);

    const initialValues: IPOHeader = {
      poid: 0,
      pono: "",
      poDate: dayjs(currentDate).format("YYYY-MM-DD"),
      stockTypeID: 0,
      stockType: "",
      ledgerID: 0,
      ledgerName: "",
      transNo: 0,
      voucherConfigID: voucherConfigID,
      delDueDate: dayjs(currentDate).format("YYYY-MM-DD"),
      deleveryAt: "",
      remarks: "",
      totalPoQty: 0,
      grossAmount: 0,
      assessableValue: 0,
      roundOff: 0,
      netAmount: 0,
      alerts: [],
      yarnDtl: [],
      fabricDtl: [],
      accDtl: [],
      finID: 0,
      isOptional: false,
    };

    const validationSchema = Yup.object({
      pono: Yup.string()
        .required("Purchase Order No is Required.!")
        .min(1)
        .max(75),
      poDate: Yup.date()
        .typeError("Purchase Order Date must be a valid date")
        .required("Purchase Order Date is required")
        .min(
          minDate,
          "Date must be on or after " + minDate?.format("YYYY-MM-DD")
        )
        .max(
          maxDate,
          "Date must be on or before " + maxDate?.format("YYYY-MM-DD")
        ),
      stockType: Yup.string().required("Department Name is Required!"),
      ledgerID: Yup.number().required("Ledger Name is Required.!"),
      yarnDtl: Yup.array()
        .of(
          Yup.object().shape({
            countID: Yup.number()
              .required("Count is Required!.")
              .min(1, "Count is Required!."),
            colourID: Yup.number()
              .required("Colour is Required!.")
              .min(1, "Colour is Required!."),
            hsnid: Yup.number()
              .required("HSN is Required!.")
              .min(1, "HSN is Required!."),
            bagWt: Yup.number()
              .required("BagWgt is Required!.")
              .positive("BagWgt must be greater than zero"),
            bagCount: Yup.number()
              .required("Bag Count is Required!.")
              .positive("Bag Count must be greater than zero"),
            qty: Yup.number()
              .required("Qty is Required!.")
              .positive("Qty must be greater than zero"),
            rate: Yup.number()
              .required("Rate is required")
              .positive("Rate must be greater than zero"),
          })
        )
        .when("stockType", {
          is: (val: string) => val === "Yarn",
          then: (schema) =>
            schema.required(
              "Yarn details are required for the Yarn department."
            ),
          otherwise: (schema) => schema.notRequired(),
        })
        .test("unique-items", function (rows) {
          if (!rows) return true;
          const seen = new Map<string, number>();
          const duplicates: string[] = [];

          rows.forEach((row, index) => {
            const key = `${row.hsnid}-${row.rate}`;
            if (seen.has(key)) {
              duplicates.push(`Row ${index + 1}: ${row.hsnid}- ${row.rate}`);
            } else {
              seen.set(key, index);
            }
          });

          if (duplicates.length > 0) {
            return this.createError({
              path: "yarnDtl",
              message: `Duplicate entries found:\n${duplicates.join("\n")}`,
            });
          }
          return true;
        }),
      fabricDtl: Yup.array()
        .of(
          Yup.object().shape({
            brandID: Yup.number()
              .required("Brand is Required!.")
              .min(1, "Brand is Required!."),
            styleID: Yup.number()
              .required("Style is Required!.")
              .min(1, "Style is Required!."),
            fabricTypeID: Yup.number()
              .required("Fabric Type is Required!.")
              .min(1, "Fabric Type is Required!."),
            countID: Yup.number()
              .required("Count is Required!.")
              .min(1, "Count is Required!."),
            colourID: Yup.number()
              .required("Colour is Required!.")
              .min(1, "Colour is Required!."),
            hsnid: Yup.number()
              .required("HSN is Required!.")
              .min(1, "HSN is Required!."),
            gsm: Yup.number()
              .required("Gsm is Required!.")
              .positive("Gsm must be greater than zero"),
            gaugeID: Yup.number()
              .required("Gauge is Required!.")
              .min(1, "Gauge is Required!."),
            gaugeName: Yup.string()
              .required("Gauge is Required!."),
            ll: Yup.number()
              .required("LL is Required!.")
              .positive("LL must be greater than zero"),
            diaID: Yup.number()
              .required("Dia is Required!.")
              .min(1, "Dia is Required!."),
            uomId: Yup.number()
              .required("Uom is Required!.")
              .min(1, "Uom is Required!."),
            qty: Yup.number()
              .required("Qty is Required!.")
              .positive("Qty must be greater than zero"),
            rate: Yup.number()
              .required("Rate is required")
              .positive("Rate must be greater than zero"),
          })
        )
        .when("stockType", {
          is: (val: string) => val === "Fabric",
          then: (schema) =>
            schema.required(
              "Yarn details are required for the Yarn department."
            ),
          otherwise: (schema) => schema.notRequired(),
        })
        .test("unique-items", function (rows) {
          if (!rows) return true;
          const seen = new Map<string, number>();
          const duplicates: string[] = [];

          rows.forEach((row, index) => {
            const key = `${row.hsnid}-${row.rate}`;
            if (seen.has(key)) {
              duplicates.push(`Row ${index + 1}: ${row.hsnid}- ${row.rate}`);
            } else {
              seen.set(key, index);
            }
          });

          if (duplicates.length > 0) {
            return this.createError({
              path: "fabricDtl",
              message: `Duplicate entries found:\n${duplicates.join("\n")}`,
            });
          }
          return true;
        }),
      accDtl: Yup.array()
        .of(
          Yup.object().shape({
            accTypeID: Yup.number()
              .required("AccType is Required!.")
              .min(1, "AccType is Required!."),
            brandID: Yup.number()
              .required("Brand is Required!.")
              .min(1, "Brand is Required!."),
            accDescID: Yup.number()
              .required("AccDesc is Required!.")
              .min(1, "AccDesc is Required!."),
            sizeID: Yup.number()
              .required("Size is Required!.")
              .min(1, "Size is Required!."),
            colourID: Yup.number()
              .required("Colour is Required!.")
              .min(1, "Colour is Required!."),
            hsnid: Yup.number()
              .required("HSN is Required!.")
              .min(1, "HSN is Required!."),
            uomId: Yup.number()
              .required("Uom is Required!.")
              .min(1, "Uom is Required!."),
            qty: Yup.number()
              .required("Qty is Required!.")
              .positive("Qty must be greater than zero"),
            rate: Yup.number()
              .required("Rate is required")
              .positive("Rate must be greater than zero"),
          })
        )
        .when("stockType", {
          is: (val: string) => val === "Accessories",
          then: (schema) =>
            schema.required(
              "Yarn details are required for the Yarn department."
            ),
          otherwise: (schema) => schema.notRequired(),
        })
        .test("unique-items", function (rows) {
          if (!rows) return true;
          const seen = new Map<string, number>();
          const duplicates: string[] = [];

          rows.forEach((row, index) => {
            const key = `${row.hsnid}-${row.rate}`;
            if (seen.has(key)) {
              duplicates.push(`Row ${index + 1}: ${row.hsnid}- ${row.rate}`);
            } else {
              seen.set(key, index);
            }
          });

          if (duplicates.length > 0) {
            return this.createError({
              path: "accDtl",
              message: `Duplicate entries found:\n${duplicates.join("\n")}`,
            });
          }
          return true;
        }),
    });

    const resetForm = () => {
      formik.resetForm({
        values: {
          ...initialValues,
          poDate: values.poDate,
        },
      });
      fetchVoucherSetup();
      fetchTransNo();
      firstFocusRef.current?.focus();
    };

    const fetchVoucherSetup = useCallback(() => {
      VoucherSetupService.getVoucherConfigDtlByID(voucherConfigID)
        .then((response) => {
          setVoucherSetup(response.data);
        })
        .catch((err) => {
          console.error(err);
        });
    }, [voucherConfigID]);

    useEffect(() => {
      console.log(voucherConfigID);
    }, [voucherConfigID]);

    const fetchTransNo = useCallback(async () => {
      try {
        const response = await POService.getPONo();
        if (response && response.data) {
          setFieldValue(`pono`, response.data);
        } else {
          setFieldValue(`pono`, "");
        }
      } catch (err) {
        console.error(err);
      }
    }, []);

    const onDateChange = useCallback(async () => {
      const date = dayjs(currentDate).format("YYYY-MM-DD");
      if (isValidDateString(date)) {
        if (voucherSetup?.numbering === "AUTOMATIC" && !id) {
          fetchTransNo();
        } else if (!id) {
          setFieldValue(`pono`, "");
        }
      }
    }, [currentDate, fetchTransNo, id]);

    function isValidDateString(dateString: string): boolean {
      const parsedDate = new Date(dateString);
      return !isNaN(parsedDate.getTime());
    }

    useEffect(() => {
      fetchVoucherSetup();
    }, [fetchVoucherSetup]);

    useEffect(() => {
      onDateChange();
    }, [onDateChange]);

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        values.voucherConfigID = voucherConfigID;
        (editMode
          ? POService.createOrUpdatePO(values, values.poid, reason)
          : POService.createOrUpdatePO(values, values.poid)
        )
          .then(() => {
            showMessageBox(
              "Success",
              `PO "${values.pono}" has been  ${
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
                    navigate(`/purchase/poList`);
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
        POService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => {
            setLoading(false);
          });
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
              } else {
                setDialogOpen(false);
              }
            });
          } else {
            formik.handleSubmit();
          }
        }
        if (event.altKey && event.key.toLowerCase() === "x") {
          if (editMode) {
            navigate(`/poList`);
          } else {
            resetForm();
          }
        }
        if (event.altKey && event.key.toLocaleLowerCase() === "d") {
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
    }, [editMode, formik, navigate]);

    const enterKeyNavigation = useEnterKeyNavigation();

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      POService.deletePO(values.poid, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Purchase Order "${formik.values.pono}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/purchase/poList`);
            }
          );
        })
        .catch((reason) => {
          if (reason.validationErrors) {
            const validationErrors =
              reason.validationErrors as Yup.ValidationError[];
            showMessageBox("Error.!", `${validationErrors}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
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
                } else {
                  setDialogOpen(false);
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
            onClick={() => {
              setDeleteDialog(true);
            }}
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
              navigate(`/poList`);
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

    const getUomDtl = (id: number) => {
      StockTypeService.getStockTypeDtlByID(id).then((res) =>
        setUomDtl({
          id: res.data.uomID,
          name: res.data.uom,
        })
      );
    };

    const totalAmount = formik.values.yarnDtl.reduce(
      (sum, row) => sum + Round(row.qty * row.rate, 2),
      0
    );

    const assessableAmount = totalAmount;
    const actNetAmount = assessableAmount;
    const roundOffAmount = Math.round(actNetAmount) - actNetAmount;
    const totalNetAmount = actNetAmount + roundOffAmount;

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
                  {values.alerts?.length != index && <br />}
                </span>
              ))}
            </Alert>
          )}
          <Grid container spacing={1} size={12}>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="PO No"
                name="pono"
                onChange={handleChange}
                readOnly={voucherSetup?.numbering === "AUTOMATIC"}
                value={values.pono}
                error={Boolean(errors.pono)}
                helperText={errors.pono}
                inputRef={InvoiceNoRef}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <TransactionDate
                label="PO Date"
                onChange={(_value) => {
                  setFieldValue("poDate", _value?.format("YYYY-MM-DD") || "");
                }}
                error={Boolean(errors.poDate)}
                helperText={errors.poDate}
                setFieldValue={setFieldValue}
                fieldName={"poDate"}
                value={values.poDate}
                editMode={editMode}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 3 }}>
              <StockTypeDropdown
                error={Boolean(errors.stockTypeID)}
                label="Department"
                showLabel
                value={values.stockTypeID}
                onChange={(_event, value) => {
                  setFieldValue("stockTypeID", value?.id);
                  setFieldValue("stockType", value?.name);
                  getUomDtl(value?.id!);
                }}
                onBlur={handleBlur}
                helperText={errors.stockTypeID}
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
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
              <FxDatePicker
                label="Del Due Date"
                onChange={(_value) => {
                  setFieldValue(
                    "delDueDate",
                    _value?.format("YYYY-MM-DD") || ""
                  );
                }}
                value={dayjs(values.delDueDate)}
                error={Boolean(errors.delDueDate)}
                helperText={errors.delDueDate}
                minDate={minDate!}
                maxDate={maxDate}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
              <FxOutlinedInput
                fullWidth
                label="Delivery At"
                name="deleveryAt"
                onChange={handleChange}
                value={values.deleveryAt}
                error={Boolean(errors.deleveryAt)}
                helperText={errors.deleveryAt}
              />
            </Grid>
            <Grid size={12} sx={{ mt: 1 }}>
              {values.stockType === "Yarn" && (
                <POYarnDtl
                  formik={formik}
                  totalNetAmount={totalNetAmount}
                  uomDtl={uomDtl}
                />
              )}
              {values.stockType === "Fabric" && (
                <POFabricDtl
                  formik={formik}
                  totalNetAmount={totalNetAmount}
                  uomDtl={uomDtl}
                />
              )}
              {values.stockType === "Accessories" && (
                <POAccDtl
                  formik={formik}
                  totalNetAmount={totalNetAmount}
                  uomDtl={uomDtl}
                />
              )}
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
          question="Are you sure you want to update this Purchase Order?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Purchase Order?"
          isEdit={false}
        />
      </>
    );
  }
);

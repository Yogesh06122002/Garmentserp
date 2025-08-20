/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  CircularProgress,
  Alert,
  AlertTitle,
  Tabs,
  Tab,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { ConstructionService, IConstruction } from "./ConstructionService";
import { BrandDropdown } from "../StockItem/Brand/BrandDropdown";
import ConstructionStyles from "./ConstructionStyles";
import ConstructionBrandYarns from "./ConstructionBrandYarns";
import ConstructionFabricRates from "./ConstructionFabricRates";
import ConstructionBrandProcRate from "./ConstructionFabricProcRate";
import ConstructionComboPack from "./ConstructionComboPack";
import dayjs from "dayjs";

export const ConstructionForm: React.FC = React.memo(() => {
  const brandNameRef = useRef<HTMLInputElement>(null);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [horizontalTabIndex, setHorizontalTabIndex] = useState(0);

  const navigate = useNavigate();
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
  const minDate = sessionData.booksBeginsFrom
    ? dayjs(sessionData.booksBeginsFrom).format("YYYY-MM-DD")
    : null;
  const maxDate = dayjs();

  const handleDelete = (reason: string) => {
    setDelBtnLoading(true);
    ConstructionService.deleteConstruction(values.brandID, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `Construction of "${values.brandName}" Deleted  successfully!`,
          "success",
          () => {
            formik.resetForm();
            brandNameRef.current?.focus();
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

  const initialValues: IConstruction = {
    brandID: 0,
    brandName: "",
    styles: [],
    yarnRates: [],
    fabricRates: [],
    fabricProcessRates: [],
    comboPackingTypes: [],
    constID: 0,
  };

  const processRateSchema = Yup.object().shape({
    processID: Yup.number()
      .min(1, "Select a process")
      .required("Process is required"),
    processName: Yup.string().required("Process name is required"),
    rate: Yup.number()
      .typeError("Rate must be a number")
      .min(1, "Rate must be non-negative")
      .required("Rate is required"),
  });

  const sizewiseConsumeSchema = Yup.object().shape({
    sizeID: Yup.number().required("Size is required").min(1, "Invalid size"),
    consumeQty: Yup.number()
      .required("Qty is required")
      .moreThan(0, "Sizewise Qty Must be greater than 0"),
    consumePer: Yup.number()
      .required("Per is required")
      .moreThan(0, "Sizewise Per Pcs Must be greater than 0"),
  });

  const accessorySchema = Yup.object().shape({
    accTypeID: Yup.number()
      .required("Accessory type is required")
      .min(1, "Accessory type is required"),

    accBrandID: Yup.number()
      .required("Brand is required")
      .min(1, "Brand is required"),

    accDescID: Yup.number()
      .required("Description is required")
      .min(1, "Description is required"),

    consumeType: Yup.string()
      .oneOf(["Flat", "Sizewise"], "Consum Type is required")
      .required("Consum Type is required"),

    consumeQty: Yup.number()
      .required("Qty is required")
      .moreThan(0, "Qty Must be greater than 0"),

    consumePer: Yup.number()
      .required("Per is required")
      .moreThan(0, "Per Must be greater than 0"),

    colorwisePartyStock: Yup.boolean().required(),

    sizewiseConsume: Yup.array()
      .of(sizewiseConsumeSchema)
      .when("consumeType", {
        is: "Sizewise",
        then: (schema) =>
          schema
            .min(1, "At least one sizewise row is required")
            .required("Sizewise data required"),
        otherwise: (schema) => schema.notRequired(),
      }),
    processGrp: Yup.array()
      .of(
        Yup.object().shape({
          processID: Yup.number().required("Process is required"),
          processName: Yup.string().required("Process is Required!."),
        })
      )
      .min(1, "At least one process is required"),
    effectFrom: Yup.date()
      .typeError("Effect From must be a valid date")
      .required("Effect From is required")
      .min(dayjs(minDate).toDate(), "Date must be on or after " + minDate)
      .max(
        dayjs(maxDate).toDate(),
        "Date must be on or before " + maxDate.format("YYYY-MM-DD")
      ),
  });

  const packingSchema = Yup.object().shape({
    colorwiseStock: Yup.boolean().required(),
    noOfPcsInBox: Yup.number()
      .min(1, "Minimum 1 Pcs is Required")
      .required("No of Pcs in Box is required"),
    exportUomID: Yup.number()
      .required("Export UOM ID is required")
      .min(1, "Export UOM ID is required"),
    secondsRate: Yup.number().min(0).required("Seconds Rate is required"),
    sizeGroups: Yup.array()
      .of(
        Yup.object().shape({
          sizeGroupID: Yup.number().required(),
          sizeGroupName: Yup.string().required(),
        })
      )
      .required("Size Groups are required"),
  });

  const measurementSchema = Yup.object().shape({
    seqNo: Yup.string().required(),
    mesurementID: Yup.number().required("Measurement Name is required"),
    mesurementName: Yup.string().required("Measurement Name is required"),
    mesDtl: Yup.array()
      .of(
        Yup.object().shape({
          sizeID: Yup.number().required("Size is Required"),
          mesurementQty: Yup.number()
            .required("Qty is Required")
            .min(1, "Qty is Minimum greater than 0!"),
        })
      )
      .required("Size Groups are required"),
  });

  const pieceWgtSchema = Yup.object().shape({
    sizeID: Yup.number()
      .min(1, "Size is Required!")
      .required("Size is Required!"),

    partWgts: Yup.array().of(
      Yup.object().shape({
        partID: Yup.number()
          .required("Part is Required!")
          .min(1, "Part is Required!"),
        knitDiaID: Yup.number()
          .min(1, "KnitDia is Required!")
          .required("KnitDia is Required!"),
        fDiaID: Yup.number()
          .min(1, "FDia is Required!")
          .required("FDia is Required!"),
        partWgt: Yup.number()
          .min(10, "Pcs Wgt is Minimum 10!")
          .required("Pcs Wgt is Required!"),
      })
    ),
  });

  const styleSchema = Yup.object().shape({
    styleID: Yup.number().required("Style ID is required"),
    styleName: Yup.string().required("Style Name is required"),
    isComboPack: Yup.boolean(),
    comboStyleID: Yup.number().when("isComboPack", {
      is: true,
      then: (schema) =>
        schema
          .required("Combo Style is Required")
          .min(1, "Combo Style is Required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    processRates: Yup.array()
      .of(processRateSchema)
      .nullable()
      .test(
        "no-duplicate-process",
        "Duplicate processes not allowed",
        (list) => {
          if (!list) return true;
          const seen = new Set<number>();
          for (const item of list) {
            if (seen.has(item.processID)) return false;
            seen.add(item.processID);
          }
          return true;
        }
      ),
    accessories: Yup.array()
      .of(accessorySchema)
      .nullable()
      .test(
        "no-duplicate-accTypeID",
        "Duplicate accessory types not allowed",
        (items) => {
          if (!items) return true;
          const seen = new Set<number>();
          for (const item of items) {
            if (seen.has(item.accTypeID)) return false;
            seen.add(item.accTypeID);
          }
          return true;
        }
      ),
    pieceWeights: Yup.array()
      .of(pieceWgtSchema)
      .nullable()
      .test("no-duplicate-sizeID", "Duplicate Sizes not allowed", (sizes) => {
        if (!sizes) return true;
        const seen = new Set<number>();
        for (const s of sizes) {
          if (seen.has(s.sizeID)) return false;
          seen.add(s.sizeID);
        }
        return true;
      }),
    mesurements: Yup.array().of(measurementSchema).nullable(),
    packingTypes: Yup.array().of(packingSchema).nullable(),
  });

  const yarnRateSchema = Yup.object().shape({
    countID: Yup.number()
      .required("Count is Required.!")
      .min(1, "Count is Required.!"),
    rate: Yup.number()
      .required("Rate is Required!.")
      .min(1, "Rate must be Positive!"),
  });

  const fabricRateSchema = Yup.object().shape({
    fabricTypeID: Yup.number()
      .required("Fabric is Required.!")
      .min(1, "Fabric is Required.!"),
    rate: Yup.number()
      .required("Rate is Required!.")
      .min(1, "Rate must be Positive!"),
  });

  const fabricProcessRateSchema = Yup.object().shape({
    processID: Yup.number()
      .required("Process is Required.!")
      .min(1, "Process is Required.!"),
    rate: Yup.number()
      .required("Rate is Required!.")
      .min(1, "Rate must be Positive!"),
  });

  const validationSchema = Yup.object().shape({
    brandName: Yup.string()
      .min(3, "Minimum 3 characters")
      .max(200, "Maximum 200 characters")
      .required("Brand Name is Required!"),
    styles: Yup.array()
      .of(styleSchema)
      .required("At least one style is required"),
    yarnRates: Yup.array()
      .of(yarnRateSchema)
      .nullable()
      .test(
        "no-duplicate-countID",
        "Duplicate Counts are not allowed",
        (yarnRates) => {
          if (!yarnRates) return true;
          const seen = new Set<number>();
          for (const row of yarnRates) {
            if (seen.has(row.countID)) return false;
            seen.add(row.countID);
          }
          return true;
        }
      ),
    fabricRates: Yup.array()
      .of(fabricRateSchema)
      .nullable()
      .test(
        "no-duplicate-fabricTypeID",
        "Duplicate Fabrics are not allowed",
        (fabricType) => {
          if (!fabricType) return true;
          const seen = new Set<number>();
          for (const row of fabricType) {
            if (seen.has(row.fabricTypeID)) return false;
            seen.add(row.fabricTypeID);
          }
          return true;
        }
      ),
    fabricProcessRates: Yup.array()
      .of(fabricProcessRateSchema)
      .nullable()
      .test(
        "no-duplicate-processID",
        "Duplicate Process are not allowed",
        (process) => {
          if (!process) return true;
          const seen = new Set<number>();
          for (const row of process) {
            if (seen.has(row.processID)) return false;
            seen.add(row.processID);
          }
          return true;
        }
      ),
    comboPackingTypes: Yup.array().of(packingSchema).nullable(),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      console.log(errors);

      ConstructionService.createOrUpdateConstruction(values)
        .then(() => {
          showMessageBox(
            "Success",
            `Construction of "${values.brandName}" has been  Saved successfully!`,
            "success",
            () => {
              formik.resetForm();
              brandNameRef.current?.focus();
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
          setBtnLoading(false);
        });
    },
  });

  const preventEdit = formik.values.alerts?.some((alert) => alert.prevent_Edit);
  const preventDelete = formik.values.alerts?.some(
    (alert) => alert.prevent_Delete
  );

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const getByID = (id: number) => {
    setLoading(true);
    ConstructionService.getByID(id)
      .then((response) => {
        formik.setValues({
          ...response.data,
        });
      })
      .finally(() => setLoading(false));
    brandNameRef.current?.focus();
  };

  const horizontalTabs = [
    "Yarn Rates",
    "Fabric Rates",
    "Fabric Process Rates",
    "Combo Packing Types",
  ];

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "s") {
        event.preventDefault();
        if (!preventEdit) {
          handleSubmit();
        }
      }

      if (event.altKey && event.key.toLowerCase() === "x") {
        formik.resetForm();
        setTimeout(() => {
          brandNameRef.current?.focus();
        }, 0);
      }
      if (event.altKey && event.key.toLocaleLowerCase() === "d") {
        event.preventDefault();
        if (!preventDelete) {
          setDeleteDialog(true);
        }
      }
    };
    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [formik, navigate]);

  const { values, errors, handleSubmit, touched } = formik;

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
          tabIndex={-1}
        >
          Save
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
          tabIndex={-1}
        >
          Delete
        </Button>
      </Tooltip>
      <Tooltip title="Click to Clear the Form[Alt+X]" arrow>
        <Button
          onClick={() => {
            formik.resetForm();
            setTimeout(() => {
              brandNameRef.current?.focus();
            }, 0);
          }}
          variant="contained"
          color="warning"
          startIcon={<Cancel />}
          tabIndex={-1}
        >
          Clear
        </Button>
      </Tooltip>
    </>
  );

  return (
    <>
      <form onSubmit={handleSubmit} onKeyDown={handleEnterKeyNavigation}>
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
          <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
            <BrandDropdown
              showLabel
              autoFocus
              inputRef={brandNameRef}
              value={values.brandID}
              onChange={(_e, selected) => {
                formik.setFieldValue("brandName", selected?.name || "");
                formik.setFieldValue("brandID", selected?.id || 0);
                getByID(selected?.id ?? 0);
              }}
              error={touched.brandID && Boolean(errors.brandID)}
              helperText={touched.brandID ? errors.brandID : ""}
            />
          </Grid>
          {loading ? (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              height="400px"
              width="100%"
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Grid size={12}>
                <ConstructionStyles formik={formik} />
              </Grid>
              {(values.styles?.length ?? 0) > 0 && (
                <Grid size={12}>
                  <Grid size={{ sm: 4, md: 4, lg: 8, xl: 8 }} sx={{ mt: 1 }}>
                    <Tabs
                      orientation="horizontal"
                      value={horizontalTabIndex}
                      onChange={(_, newIndex) =>
                        setHorizontalTabIndex(newIndex)
                      }
                      sx={{
                        borderRight: 1,
                        borderColor: "divider",
                        minWidth: 200,
                      }}
                    >
                      {horizontalTabs.map((label, index) => (
                        <Tab key={index} label={label} />
                      ))}
                    </Tabs>
                  </Grid>
                  <Grid size={12} sx={{ mt: 1 }}>
                    {horizontalTabIndex === 0 && (
                      <ConstructionBrandYarns formik={formik} />
                    )}
                    {horizontalTabIndex === 1 && (
                      <ConstructionFabricRates formik={formik} />
                    )}
                    {horizontalTabIndex === 2 && (
                      <ConstructionBrandProcRate formik={formik} />
                    )}
                    {horizontalTabIndex === 3 && (
                      <ConstructionComboPack formik={formik} />
                    )}
                  </Grid>
                </Grid>
              )}
            </>
          )}
        </Grid>
        <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
          {saveActions}
        </Box>
      </form>
      <EditDeleteConfirmDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this Construction?"
        isEdit={false}
      />
    </>
  );
});

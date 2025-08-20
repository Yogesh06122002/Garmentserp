/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  CircularProgress,
  Alert,
  AlertTitle,
  TextField,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { ValidationError } from "../../shared/shared.models";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FxDataGrid } from "../../components/FxDataGrid";
import { FxDatePicker } from "../../components/FxDatePicker";
import dayjs from "dayjs";
import {
  IPriceListDetail,
  IPriceListDetailDtl,
  PriceListDetailService,
} from "./PriceListDetailService";
import { PriceListDropdown } from "../PriceList/PriceListDropdown";

interface IPriceListDtlFormProps {
  onAfterSubmit?(values: IPriceListDetail): void;
  currentDate?: string;
  id?: number;
}

export const PriceListDetailForm: React.FC<IPriceListDtlFormProps> = React.memo(
  ({ id, onAfterSubmit, currentDate }) => {
    const fromDateRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [priceListDtl, setPriceListDtl] = useState<IPriceListDetailDtl[]>([]);
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof IPriceListDetailDtl;
    } | null>(null);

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
      PriceListDetailService.deletePriceListDetail(
        values.priceListSizeGrpDtlID,
        reason
      )
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `PriceList Detail "${values.priceListSizeGrpDtlID}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/priceListDetail`);
            }
          );
        })
        .catch((reason: any) => {
          if (reason.validationErrors) {
            const validationErrors =
              reason.validationErrors as ValidationError[];
            showMessageBox("Error.!", `${validationErrors}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    const editMode = Boolean(id);
    const initialValues: IPriceListDetail = {
      applicableFrom: currentDate
        ? dayjs(currentDate).format("YYYY-MM-DD")
        : "",
      priceListID: 0,
      priceListDetailDtl: [],
      isActive: false,
      priceListSizeGrpDtlID: 0,
    };
    const validationSchema = Yup.object({
      applicableFrom: Yup.string().required("Applicable From is Required!"),
      priceListID: Yup.number().required("PriceList is Required!"),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        console.log(priceListDtl);
        setBtnLoading(true);
        PriceListDetailService.CreateOrUpdatePriceListDetail(values, reason)
          .then((response) => {
            if (response.data.alerts.length > 0) {
              showMessageBox(
                "Alerts",
                response.data.alerts
                  .map((err, index) => `${index + 1}:${err.errorMessage}`)
                  .join("\n"),
                "error"
              );
            } else {
              showMessageBox(
                "Success",
                `PriceList Detail has been  ${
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
                        fromDateRef.current?.focus();
                      }, 0);
                    } else {
                      navigate(`/inventory-masters/priceListDetail`);
                    }
                  }
                }
              );
            }
          })
          .catch((reason: any) => {
            if (reason.validationErrors) {
              const errorMessage = reason.validationErrors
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
        PriceListDetailService.getByID(id)
          .then((response) => {
            const data = response.data;
            PriceListDetailService.getDetail(
              data.applicableFrom,
              data.priceListID
            ).then((res) => {
              const result = { ...data };
              result.applicableFrom = dayjs(data.applicableFrom).format(
                "YYYY-MM-DD"
              );
              result.priceListDetailDtl = [...res.data];
              setPriceListDtl(result.priceListDetailDtl);
              formik.setValues(result);
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      fromDateRef.current?.focus();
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
            handleSubmit();
          }
        }

        if (event.altKey && event.key.toLowerCase() === "x") {
          if (editMode) {
            navigate(`/inventory-masters/priceListDetail`);
          } else {
            formik.resetForm();
            fromDateRef.current?.focus();
          }
        }
        if (event.altKey && event.key.toLocaleLowerCase() === "d") {
          if (editMode) {
            event.preventDefault();
            setDeleteDialog(true);
          }
        }
      };
      document.addEventListener("keydown", handleKeyPress);

      return () => {
        document.removeEventListener("keydown", handleKeyPress);
      };
    }, [editMode, formik, navigate]);

    const { values, errors, handleBlur, handleSubmit, setFieldValue, touched } =
      formik;

    const getDetail = useCallback(() => {
      PriceListDetailService.getDetail(
        values.applicableFrom,
        values.priceListID
      ).then((response) => {
        setPriceListDtl(response.data);
        setFieldValue("priceListDetailDtl", response.data);
      });
    }, []);

    useEffect(() => {
      getDetail();
    }, []);

    const handleEditChange = (
      index: number,
      field: keyof IPriceListDetailDtl,
      value: any
    ) => {
      setFieldValue(`priceListDetailDtl[${index}].${field}`, value);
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
        <Tooltip title="Click to Clear the Form [Alt+X]" arrow>
          <Button
            onClick={() => {
              formik.resetForm();
              fromDateRef.current?.focus();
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
        <Tooltip title="Click to Close the Form [Alt+X]" arrow>
          <Button
            onClick={() => {
              navigate(`/inventory-masters/priceListDetail`);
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
            <Grid size={{ xs: 12, sm: 12, md: 5, lg: 5 }}>
              <PriceListDropdown
                value={values.priceListID}
                onChange={(_, value) => {
                  setFieldValue("priceListID", value?.id);
                }}
                error={touched.priceListID && Boolean(errors.priceListID)}
                helperText={touched.priceListID ? errors.priceListID : ""}
                onBlur={handleBlur}
                showLabel={true}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }}>
              <FxDatePicker
                value={dayjs(values.applicableFrom)}
                onBlur={handleBlur}
                onChange={(value) => {
                  setFieldValue(
                    "applicableFrom",
                    dayjs(value).format("YYYY-MM-DD")
                  );
                }}
                label="Applicable From"
                inputRef={fromDateRef}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4 }} sx={{ mt: 4 }}>
              <FormControl
                component="fieldset"
                sx={{ border: "1px solid #ccc", borderRadius: "4px", px: 2 }}
                fullWidth
              >
                <RadioGroup sx={{ display: "flex", flexDirection: "row" }}>
                  <FormControlLabel
                    value="New"
                    control={<Radio />}
                    label="New"
                  />
                  <FormControlLabel
                    value="Old/Existing"
                    control={<Radio />}
                    label="Old/Existing"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4 }}>
              <FxDatePicker onBlur={handleBlur} label="Last Dates" />
            </Grid>

            <Grid size={12} sx={{ mt: 1 }}>
              <FxDataGrid
                editCell={editCell}
                setEditCell={setEditCell}
                stickyHeader
                showCellBorders
                columns={[
                  {
                    field: "brandName",
                    headerName: "Brand",
                  },
                  {
                    field: "styleName",
                    headerName: "Style",
                  },
                  {
                    field: "sizeGroup",
                    headerName: "Size Group",
                  },
                  {
                    field: "sizeName",
                    headerName: "Size",
                  },
                  {
                    field: "rate",
                    headerName: "Rate",
                    editable: true,
                    renderCell: (row) => row.rate,
                    renderEditCell: (row, i) => (
                      <TextField
                        autoFocus
                        value={row.rate}
                        onChange={(e) => {
                          handleEditChange(i!, "rate", e.target.value);
                        }}
                        onBlur={() => setEditCell(null)}
                      />
                    ),
                  },
                  {
                    field: "lastRate",
                    headerName: "Last Rate",
                  },
                  {
                    field: "lastDate",
                    headerName: "Last Date",
                    renderCell: (row) => (
                      <span>
                        {row.lastDate
                          ? dayjs(row.lastDate).format("DD-MM-YYYY")
                          : ""}
                      </span>
                    ),
                  },
                ]}
                rows={values.priceListDetailDtl}
                height={360}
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
          question="Are you sure you want to update this Price List Detail?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Price List Detail?"
          isEdit={false}
        />
      </>
    );
  }
);

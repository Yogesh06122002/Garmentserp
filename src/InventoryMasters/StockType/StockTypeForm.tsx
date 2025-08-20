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
  FormLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import {
  StockTypeService,
  IStockType,
  IStockTypeParamsAdd,
} from "./StockTypeService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FxDataGrid } from "../../components/FxDataGrid";
import Checkbox from "@mui/material/Checkbox";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { UomDropdown } from "../Uom/UomDropdown";

interface IStockTypeFormProps {
  id?: number;
  onAfterSubmit?(values: IStockType): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const StockTypeForm: React.FC<IStockTypeFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const stockTypeNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();
    const [stockTypeParams, setstockTypeParams] = useState<
      IStockTypeParamsAdd[]
    >([]);

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      StockTypeService.deleteStockType(values.stockTypeID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `StockType "${formik.values.stockType}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/stockTypeList`);
            }
          );
        })
        .catch((reason: any) => {
          if (reason.validationErrors) {
            const errorMessage = reason.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}: ${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", errorMessage, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    const editMode = Boolean(id);
    const initialValues: IStockType = {
      stockTypeID: 0,
      stockType: "",
      uomID: 0,
      isActive: true,
      stockTypeParamAdd: [],
      under: "Yarn",
    };
    const validationSchema = Yup.object({
      stockType: Yup.string()
        .required("Stock Type Name is Required!")
        .min(2)
        .max(200),
      under: Yup.string().required("Under is Required").min(2).max(200),
      uomID: Yup.number().when("under", {
        is: (val: string) => val.toLowerCase() !== "accessories",
        then: (schema) => schema.required("UOM is required"),
        otherwise: (schema) => schema.notRequired(),
      }),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? StockTypeService.UpdateStockType(values, reason)
          : StockTypeService.createStockType(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `StockType "${values.stockType}" has been  ${
                editMode ? "Updated" : "Added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    formik.resetForm();
                    getParams();
                    setTimeout(() => {
                      stockTypeNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/inventory-masters/stockTypeList`);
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
                    `${index + 1}: ${err.errorMessage}`
                )
                .join("\n");
              showMessageBox("Error", errorMessage, "error");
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
        StockTypeService.getByID(id)
          .then((response) => {
            const data = response.data;
            formik.setValues({
              ...data,
            });
            if (data.stockTypeParamAdd) {
              setstockTypeParams(data.stockTypeParamAdd);
            } else {
              setstockTypeParams([]);
            }
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        formik.setValues(initialValues);
        getParams();
      }
      stockTypeNameRef.current?.focus();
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
          navigate(`/inventory-masters/stockTypeList`);
        } else {
          formik.resetForm();
          stockTypeNameRef.current?.focus();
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
      row: any
    ) => {
      const isChecked = event.target.checked;

      setstockTypeParams((prev) => {
        let updatedParams = [...prev];

        if (isChecked) {
          // Find the highest sequence number
          const maxSeqNo = Math.max(
            ...updatedParams.map((item) => (item.isSelected ? item.seqNo : 0))
          );

          // Update the selected item with the next seqNo
          updatedParams = updatedParams.map((item) =>
            item.defParamID === row.defParamID
              ? { ...item, isSelected: true, seqNo: maxSeqNo + 1 }
              : item
          );
        } else {
          // Find the item to be deselected
          const deselectedItem = updatedParams.find(
            (item) => item.defParamID === row.defParamID
          );

          if (deselectedItem) {
            const deselectedSeqNo = deselectedItem.seqNo;

            // Update the deselected item
            updatedParams = updatedParams.map((item) =>
              item.defParamID === row.defParamID
                ? { ...item, isSelected: false, seqNo: 0 }
                : item.seqNo > deselectedSeqNo // Shift down the remaining seqNo values
                ? { ...item, seqNo: item.seqNo - 1 }
                : item
            );
          }
        }

        formik.setFieldValue("stockTypeParamAdd", updatedParams);
        return updatedParams;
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
              formik.resetForm();
              getParams();
              stockTypeNameRef.current?.focus();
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
                navigate(`/inventory-masters/stockTypeList`);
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

    const getParams = (under?: string) => {
      StockTypeService.getUnderParams(under).then((response) => {
        setstockTypeParams(response.data);
        formik.setFieldValue("stockTypeParamAdd", response.data);
      });
    };

    useEffect(() => {
      if (!id) {
        getParams();
      }
    }, []);

    const handleRequiredboxChange = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: IStockTypeParamsAdd
    ) => {
      const updatedData = stockTypeParams.map((item) =>
        item.defParamID === row.defParamID
          ? { ...item, isRequired: event.target.checked }
          : item
      );

      setstockTypeParams(updatedData);
      formik.setValues({
        ...formik.values,
        stockTypeParamAdd: updatedData,
      });
    };

    useEffect(() => {
      if (values.under === "Accessories") {
        formik.setFieldValue("uomID", 0);
      }
    }, [values.under]);

    const underNames = ["Accessories", "Yarn", "Pieces", "Fabric"];
    const isDisabled = underNames.includes(values.under);

    return loading ? (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="570px"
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
          <Grid container spacing={2}>
            <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
              <FxOutlinedInput
                value={values.stockType}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.stockType && Boolean(errors.stockType)}
                helperText={touched.stockType ? errors.stockType : ""}
                label={"Stock Type"}
                name="stockType"
              />
            </Grid>
            <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
              <FormControl fullWidth disabled={!!id}>
                <FormLabel>Under</FormLabel>
                <Select
                  value={values.under}
                  onChange={(e) => {
                    handleChange(e);
                    getParams(e.target.value);
                  }}
                  name="under"
                >
                  <MenuItem value={"Accessories"}>Accessories</MenuItem>
                  <MenuItem value={"Fabric"}>Fabric</MenuItem>
                  <MenuItem value={"Pieces"}>Pieces</MenuItem>
                  <MenuItem value={"Yarn"}>Yarn</MenuItem>
                  <MenuItem value={"Others"}>Others</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {values.under !== "Accessories" && (
              <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
                <UomDropdown
                  showLabel={true}
                  value={values.uomID}
                  onChange={(_, value) =>
                    setFieldValue("uomID", value ? value.id : 0)
                  }
                  onBlur={handleBlur}
                  error={touched.uomID && Boolean(errors.uomID)}
                  helperText={touched.uomID ? errors.uomID : ""}
                />
              </Grid>
            )}

            <Grid size={12} sx={{ mt: 1 }}>
              <FxDataGrid
                stickyHeader
                showCellBorders
                columns={[
                  {
                    field: "defParamName",
                    headerName: "Parameter",
                  },
                  {
                    field: "isSelected",
                    headerName: "Selected",
                    align: "center",
                    headerAlign: "center",
                    renderCell: (row, index) => {
                      if (index === undefined) return null;
                      return (
                        <Checkbox
                          sx={{
                            padding: 0,
                          }}
                          checked={row.isSelected}
                          onChange={(event) => {
                            handleCheckboxChange(event, row);
                          }}
                          disabled={isDisabled}
                        />
                      );
                    },
                  },
                  {
                    field: "isRequired",
                    headerName: "Required",
                    align: "center",
                    headerAlign: "center",
                    renderCell: (row, index) => {
                      if (index === undefined) return null;
                      return (
                        <Checkbox
                          sx={{
                            padding: 0,
                          }}
                          checked={row.isRequired}
                          onChange={(event) => {
                            handleRequiredboxChange(event, row);
                          }}
                          disabled={isDisabled}
                        />
                      );
                    },
                  },
                  {
                    field: "seqNo",
                    headerName: "Seq No",
                    align: "center",
                    headerAlign: "center",
                  },
                ]}
                rows={stockTypeParams}
                height={360}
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
          question="Are you sure you want to update this StockType?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this StockType?"
          isEdit={false}
        />
      </>
    );
  }
);

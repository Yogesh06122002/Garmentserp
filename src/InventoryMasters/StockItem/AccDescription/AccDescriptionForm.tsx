/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  CircularProgress,
  Alert,
  AlertTitle,
  Checkbox,
} from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { AccDescService, IAccDesc, IDescDtl } from "./DescriptionService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../../components/MessageBox";
import { useSnackBar } from "../../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../../components/useEnterKeyNavigation";

import { AccTypeService } from "../AccType/TypeService";
import { FxDataGrid } from "../../../components/FxDataGrid";

interface IAccDescFormProps {
  id?: number;
  onAfterSubmit?(values: IAccDesc): void;
  onEditRow?(id: number): void;
  onFetchList?(): void;
  isDialogOpen?: boolean;
  onClose?: () => void;
}

export const AccDescForm: React.FC<IAccDescFormProps> = React.memo(
  ({ id, onAfterSubmit, onEditRow, onFetchList, isDialogOpen, onClose }) => {
    const accDescNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [descList, setDescList] = useState<IDescDtl[]>([]);

    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      AccDescService.deleteDescription(values.descID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `AccDesc "${values.accDescName}" deleted successfully!`,
            "success",
            () => {
              formik.resetForm();
              onFetchList?.();
              onEditRow?.(0);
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

    const editMode = Boolean(id);

    const initialValues: IAccDesc = {
      descID: 0,
      accDescName: "",
      acctypeDescList: [],
    };

    const validationSchema = Yup.object({
      accDescName: Yup.string()
        .min(3)
        .max(200)
        .required("AccDesc Name is Required!"),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? AccDescService.createOrUpdateDescription(values, reason)
          : AccDescService.createOrUpdateDescription(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `AccDesc "${values.accDescName}" has been ${
                editMode ? "updated" : "added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    formik.resetForm();
                    getDescList();
                    setTimeout(() => {
                      accDescNameRef.current?.focus();
                    }, 0);
                    onFetchList?.();
                  } else {
                    onFetchList?.();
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
      if (id != 0) {
        setLoading(true);
        AccDescService.getByID(id!)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
            setDescList(response.data.acctypeDescList);
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
        getDescList();
      }
      accDescNameRef.current?.focus();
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
            handleSubmit();
            getDescList();
          }
        }
      } else if (event.altKey && event.key.toLowerCase() === "x") {
        event.preventDefault();
        event.stopPropagation();
        if (editMode && isDialogOpen) {
          onClose?.();
        } else {
          formik.resetForm();
          getDescList();
          accDescNameRef.current?.focus();
        }
      } else if (event.altKey && event.key.toLocaleLowerCase() === "d") {
        event.preventDefault();
        event.stopPropagation();
        if (!preventDelete && editMode) {
          setDeleteDialog(true);
        }
      } else {
        handleEnterKeyNavigation(event);
      }
    };

    const { values, errors, handleChange, handleBlur, handleSubmit, touched } =
      formik;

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
              getDescList();
              accDescNameRef.current?.focus();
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
        {!isDialogOpen && (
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
        {isDialogOpen && (
          <Tooltip title={"Click to Close the Form [Alt+X]"} arrow>
            <Button
              onClick={() => {
                if (isDialogOpen) {
                  onClose?.();
                }
              }}
              variant="contained"
              color="secondary"
              startIcon={<Cancel />}
            >
              Close
            </Button>
          </Tooltip>
        )}
      </>
    );

    const getDescList = () => {
      AccTypeService.getDropdownData().then((response) => {
        const mappedData: IDescDtl[] = response.data.map((item) => ({
          accDescID: values.descID,
          accTypeID: item.id,
          accTypeName: item.name,
          selected: false,
          accDescName: values.accDescName,
        }));
        setDescList(mappedData);
      });
    };

    const handleCheckboxChange = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: IDescDtl
    ) => {
      const updatedList = descList.map((item) =>
        item.accTypeID === row.accTypeID
          ? { ...item, selected: event.target.checked }
          : item
      );

      setDescList(updatedList);
      formik.setValues({
        ...formik.values,
        acctypeDescList: updatedList,
      });
    };

    useEffect(() => {
      if (!id) {
        getDescList();
      }
    }, []);

    return loading ? (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="250px"
      >
        <CircularProgress />
      </Box>
    ) : (
      <>
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {values.alerts && values.alerts.length > 0 && (
            <Alert severity="warning">
              <AlertTitle>Alerts :</AlertTitle>
              {formik.values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1} : ${alert.errorMessage}`}
                  {formik.values.alerts?.length !== index + 1 && <br />}
                </span>
              ))}
            </Alert>
          )}
          <FxOutlinedInput
            label="AccDesc Name"
            name="accDescName"
            placeholder="Enter the AccDesc Name"
            inputRef={accDescNameRef}
            autoFocus
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.accDescName}
            error={touched.accDescName && Boolean(errors.accDescName)}
            helperText={touched.accDescName ? errors.accDescName : ""}
          />
          <FxDataGrid
            stickyHeader
            showCellBorders
            columns={[
              {
                field: "accTypeName",
                headerName: "Accessories Type",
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
            ]}
            rows={descList}
          />
          <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
            {editMode ? updateActions : saveActions}
          </Box>
        </form>
        <EditDeleteConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleDialogConfirm}
          headerTitle="Confirm Update"
          question="Are you sure you want to update this AccDesc?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this AccDesc?"
          isEdit={false}
        />
      </>
    );
  }
);

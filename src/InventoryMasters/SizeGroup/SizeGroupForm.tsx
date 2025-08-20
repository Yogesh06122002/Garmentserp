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
  IconButton,
  TableRow,
  TableCell,
  Typography,
} from "@mui/material";
import { Box, styled } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { SizeGroupService, ISizeGroup, ISizeGrpDtl } from "./SizeGroupService";
import { Add, Cancel, Delete, Save, Error } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FxDataGrid } from "../../components/FxDataGrid";
import { SizeDropdown } from "../StockItem/Size/SizeDropdown";

interface ISizeGroupFormProps {
  id?: number;
  onAfterSubmit?(values: ISizeGroup): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const SizeGroupForm: React.FC<ISizeGroupFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const sizeGroupNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("test");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [editCell, setEditCell] = useState<{
      rowIndex: number;
      column?: keyof ISizeGrpDtl;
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
      SizeGroupService.deleteSizeGroup(values.sizeGrpID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Size Group "${values.sizeGrpName}" deleted successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/sizeGroupList`);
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
    const initialValues: ISizeGroup = {
      sizeGrpID: 0,
      sizeGrpName: "",
      isActive: true,
      sizeDetails: [],
      alerts: [],
    };
    const validationSchema = Yup.object({
      sizeGrpName: Yup.string()
        .required("Size Group Name is Required!")
        .min(3)
        .max(200),
      sizeDetails: Yup.array()
        .of(
          Yup.object().shape({
            sizeID: Yup.number()
              .required("Size is required")
              .min(1, "Size is required"),
          })
        )
        .test("unique-items", function (rows) {
          if (!rows) return true;

          const seen = new Map<string, number>();
          const duplicates: string[] = [];

          rows.forEach((row, index) => {
            const key = `${row.sizeID}`;
            if (seen.has(key)) {
              duplicates.push(`Row ${index + 1}: ${row.sizeID}`);
            } else {
              seen.set(key, index);
            }
          });

          if (duplicates.length > 0) {
            return this.createError({
              path: "sizeDetails",
              message: `Duplicate entries found:\n${duplicates.join("\n")}`,
            });
          }
          return true;
        }),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        SizeGroupService.createOrUpdateSizeGroup(values, reason)
          .then(() => {
            showMessageBox(
              "Success",
              `Size Group "${values.sizeGrpName}" has been ${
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
                      sizeGroupNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/inventory-masters/sizeGroupList`);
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
        SizeGroupService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      sizeGroupNameRef.current?.focus();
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
          navigate(`/inventory-masters/sizeGroupList`);
        } else {
          formik.resetForm();
          sizeGroupNameRef.current?.focus();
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
            disabled={btnLoading || Boolean(errors.sizeDetails)}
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
              sizeGroupNameRef.current?.focus();
            }}
            variant="contained"
            color="error"
            startIcon={<Cancel />}
            tabIndex={-1}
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
            disabled={btnLoading || preventEdit || Boolean(errors.sizeDetails)}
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
        {!isDialogMode && (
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
        )}
        <Tooltip title="Click to Close the Form [Alt+X]" arrow>
          <Button
            onClick={() => {
              if (isDialogMode) {
                onClose?.();
              } else {
                navigate(`/inventory-masters/sizeGroupList`);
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

    const sizeDetails = values.sizeDetails;

    const handleEditChange = (
      index: number,
      field: keyof ISizeGrpDtl,
      value: any
    ) => {
      setFieldValue(`sizeDetails[${index}].${field}`, value);
    };

    const BlinkingIcon = styled(Error)(() => ({
      animation: `blink 1s infinite`,
      "@keyframes blink": {
        "50%": {
          opacity: 0,
        },
      },
    }));

    const addRow = () => {
      const newRow: ISizeGrpDtl = {
        sizeGrpDtlID: 0,
        sizeID: 0,
        sizeName: "",
      };

      const newIndex = values.sizeDetails.length;

      const updatedSizeGrpDtl = [...values.sizeDetails, newRow];

      setFieldValue("sizeDetails", updatedSizeGrpDtl);
      setTimeout(() => {
        setEditCell({ rowIndex: newIndex, column: "sizeID" });
      }, 0);
    };

    const handleDeleteRow = (index: number) => {
      const updatedItems = sizeDetails.filter((_, i) => i !== index);
      formik.setFieldValue("sizeDetails", updatedItems);
    };

    return loading ? (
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
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {values.alerts && values.alerts.length > 0 && (
            <Alert severity="warning">
              <AlertTitle>Alerts:</AlertTitle>
              {values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1}: ${alert.errorMessage}`}
                  {values.alerts?.length !== index + 1 && <br />}
                </span>
              ))}
            </Alert>
          )}
          <FxOutlinedInput
            label="Size Group Name"
            name="sizeGrpName"
            placeholder="Enter the Size Group Name"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.sizeGrpName}
            error={touched.sizeGrpName && Boolean(errors.sizeGrpName)}
            inputRef={sizeGroupNameRef}
            autoFocus
            helperText={touched.sizeGrpName ? errors.sizeGrpName : ""}
          />
          <FxDataGrid
            editCell={editCell}
            setEditCell={setEditCell}
            stickyHeader
            showCellBorders
            columns={[
              {
                field: "sizeID",
                headerName: "Size",
                editable: true,
                width: 200,
                renderCell: (row) => row.sizeName,
                renderEditCell: (row, index) => (
                  <SizeDropdown
                    value={row.sizeID}
                    autoFocus
                    onBlur={() => setEditCell(null)}
                    onChange={(_, value) => {
                      if (Array.isArray(value)) {
                        handleEditChange(
                          index!,
                          "sizeID",
                          value.map((x) => x.id)
                        );
                      } else {
                        handleEditChange(index!, "sizeName", value?.name);
                        handleEditChange(index!, "sizeID", value?.id);
                      }
                    }}
                  />
                ),
              },
              {
                headerName: "Action",
                editable: true,
                width: 50,
                align: "center",
                headerAlign: "center",
                renderCell: (_, index) => (
                  <React.Fragment>
                    <IconButton
                      tabIndex={-1}
                      size="small"
                      color="error"
                      onClick={() => handleDeleteRow(index!)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                    {errors.sizeDetails &&
                      index !== undefined &&
                      typeof errors.sizeDetails[index!] === "object" &&
                      errors.sizeDetails[index] !== null && (
                        <Tooltip
                          arrow
                          title={
                            <ol>
                              {typeof errors.sizeDetails[index] === "object" &&
                                "sizeID" in errors.sizeDetails[index] &&
                                Boolean(errors.sizeDetails[index].sizeID) && (
                                  <li>{errors.sizeDetails[index].sizeID}</li>
                                )}
                            </ol>
                          }
                        >
                          <IconButton color="secondary" tabIndex={-1}>
                            <BlinkingIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                  </React.Fragment>
                ),
              },
            ]}
            rows={sizeDetails}
            renderFooterRows={
              <TableRow>
                <TableCell colSpan={1} />
                <TableCell align="right">
                  <Button
                    variant="contained"
                    color="success"
                    disabled={Boolean(
                      errors.sizeDetails && errors.sizeDetails.length > 0
                    )}
                    startIcon={<Add fontSize="small" />}
                    onClick={addRow}
                  >
                    Add
                  </Button>
                </TableCell>
              </TableRow>
            }
          />
          {errors.sizeDetails && typeof errors.sizeDetails === "string" && (
            <Typography color="error">{errors.sizeDetails}</Typography>
          )}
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
          question="Are you sure you want to update this Size Group?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Size Group?"
          isEdit={false}
        />
      </>
    );
  }
);

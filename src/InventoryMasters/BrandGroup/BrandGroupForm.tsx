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
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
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
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { SearchInput } from "../../components/SearchInput";
import {
  BrandGroupService,
  IBrandGroupDtl,
  IBrandGroup,
} from "./BrandGroupService";

interface IBrandGroupFormProps {
  id?: number;
  onAfterSubmit?(values: IBrandGroup): void;
  isDialogMode?: boolean;
  onClose?: () => void;
}

export const BrandGroupForm: React.FC<IBrandGroupFormProps> = React.memo(
  ({ id, onAfterSubmit, onClose, isDialogMode }) => {
    const brandGroupNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [brandGrpDetail, setBrandGrpDetail] = useState<IBrandGroupDtl[]>([]);
    const [filteredText, setFilteredText] = useState("");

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
      BrandGroupService.deleteBrandGroup(values.brandGroupID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Brand Group "${values.brandGroupName}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/inventory-masters/brandGroupList`);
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
    const initialValues: IBrandGroup = {
      brandGroupID: 0,
      brandGroupName: "",
      isActive: false,
      brandGroupDtl: [],
    };
    const validationSchema = Yup.object({
      brandGroupName: Yup.string()
        .required("Brand Group Descrition is Required.!")
        .min(3)
        .max(200),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? BrandGroupService.updateBrandGroup(values, reason)
          : BrandGroupService.addBrandGroup(values);
        action
          .then((response) => {
            if (response.data.alerts.length > 0) {
              showMessageBox(
                "Alerts",
                response.data.alerts
                  .map((err, index) => `${index + 1}:${err.errorMessage}`)
                  .join("\n"),
                "error"
              );
              setTimeout(() => {
                brandGroupNameRef.current?.focus();
                setBrandGrpDetail((prev) =>
                  prev.map((item) => ({
                    ...item,
                    selected: false,
                  }))
                );
              }, 0);
            } else {
              showMessageBox(
                "Success",
                `Brand Group "${values.brandGroupName}" has been  ${
                  editMode ? "Updated" : "Added"
                } successfully!`,
                "success",
                () => {
                  if (onAfterSubmit) {
                    onAfterSubmit(formik.values);
                  } else {
                    if (!editMode) {
                      formik.resetForm();
                      BrandGroupService.getDetail().then((res) => {
                        setFieldValue("brandGroupDtl", res.data);
                        setBrandGrpDetail(res.data);
                      });
                      setTimeout(() => {
                        brandGroupNameRef.current?.focus();
                      }, 0);
                    } else {
                      navigate(`/inventory-masters/brandGroupList`);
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

    const handleCheckboxChange = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: IBrandGroupDtl
    ) => {
      const updated = brandGrpDetail.map((item) =>
        item.brandStyle === row.brandStyle
          ? { ...item, selected: event.target.checked }
          : item
      );

      setBrandGrpDetail(updated);

      formik.setValues({
        ...formik.values,
        brandGroupDtl: updated,
      });
    };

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
        BrandGroupService.getByID(id)
          .then((response) => {
            const data = response.data;
            BrandGroupService.getDetail().then((res) => {
              const result = { ...data };
              result.brandGroupDtl = [...res.data];
              setBrandGrpDetail(result.brandGroupDtl);
              formik.setValues(result);
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
        BrandGroupService.getDetail().then((res) => {
          setFieldValue("brandGroupDtl", res.data);
          setBrandGrpDetail(res.data);
        });
      }
      brandGroupNameRef.current?.focus();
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
          navigate(`/inventory-masters/brandGroupList`);
        } else {
          formik.resetForm();
          brandGroupNameRef.current?.focus();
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

    const filteredRows = values.brandGroupDtl.filter((row) =>
      Object.values(row).some((value) =>
        value?.toString().toLowerCase().includes(filteredText.toLowerCase())
      )
    );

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
              values.brandGroupName = "";
              BrandGroupService.getDetail().then((res) => {
                setFieldValue("brandGroupDtl", res.data);
                setBrandGrpDetail(res.data);
              });
              brandGroupNameRef.current?.focus();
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

        <Tooltip title="Click to Close the Form [Alt+X]" arrow>
          <Button
            onClick={() => {
              if (isDialogMode) {
                onClose?.();
              } else {
                navigate(`/inventory-masters/brandGroupList`);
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
          <FxOutlinedInput
            label="Brand Group Description"
            name="brandGroupName"
            placeholder="Enter the Brand Group Description"
            inputRef={brandGroupNameRef}
            autoFocus
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.brandGroupName}
            error={touched.brandGroupName && Boolean(errors.brandGroupName)}
            helperText={touched.brandGroupName ? errors.brandGroupName : ""}
          />
          <Box width={300}>
            <SearchInput
              onChange={(value) => {
                setFilteredText(value);
              }}
            ></SearchInput>
          </Box>
          <Grid size={12} sx={{ mt: 1 }}>
            <FxDataGrid
              stickyHeader
              showCellBorders
              columns={[
                {
                  field: "brandStyle",
                  headerName: "Brand Style",
                },
                {
                  field: "selected",
                  headerName: "Select",
                  width: 150,
                  renderCell: (row, index) => {
                    if (index === undefined) return null;
                    return (
                      <Checkbox
                        sx={{ padding: 0 }}
                        checked={row.selected}
                        onChange={(event) => {
                          handleCheckboxChange(event, row);
                        }}
                      />
                    );
                  },
                },
              ]}
              rows={filteredRows}
              height={380}
            />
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
          question="Are you sure you want to update this Brand Group?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Brand Group?"
          isEdit={false}
        />
      </>
    );
  }
);

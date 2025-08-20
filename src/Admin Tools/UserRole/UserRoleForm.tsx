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
  Checkbox,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { userRoleService, IUserRole, IMenuRights } from "./UserRoleService";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { UserRoleDropdown } from "./UserRoleDropdown";
import { IMenuTree, MenuService } from "../Menu/MenuService";
import MenuTree from "../../components/MenuTree";

interface IUserRoleFormProps {
  id?: number;
  onAfterSubmit?(values: IUserRole): void;
}

export const UserRoleForm: React.FC<IUserRoleFormProps> = React.memo(
  ({ id, onAfterSubmit }) => {
    const userRoleNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [menuRights, setMenuRights] = useState<IMenuRights[]>([]);
    const [filteredMenuRights, setFilteredMenuRights] = useState<IMenuRights[]>(
      []
    );
    const [menuItem, setmenuItem] = useState<IMenuTree[]>([]);
    const [selectedMenuID, setSelectedMenuID] = useState<number | null>(null);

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
      userRoleService
        .deleteUserRole(values.userRoleID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `User Role "${values.userRole}" Deleted  successfully!`,
            "success",
            () => {
              navigate(`/adminpanel/user_role-list`);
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
    const initialValues: IUserRole = {
      userRoleID: 0,
      userRole: "",
      isActive: true,
      userRoleMenu: [],
      underID: 0,
    };
    const validationSchema = Yup.object({
      userRole: Yup.string()
        .required("user Role Name is Required!")
        .min(2)
        .max(200),
      userRoleMenu: Yup.array()
        .of(
          Yup.object({
            can_Create: Yup.boolean(),
            can_Edit: Yup.boolean(),
            can_Delete: Yup.boolean(),
            can_Print: Yup.boolean(),
            can_View: Yup.boolean(),
            can_Import: Yup.boolean(),
          })
        )
        .test(
          "at-least-one-Rights",
          "At least one Rights must be selected.",
          (userRoleMenu) =>
            userRoleMenu?.some(
              (rights) =>
                rights.can_Create ||
                rights.can_Edit ||
                rights.can_Delete ||
                rights.can_Print ||
                rights.can_View ||
                rights.can_Import
            ) ?? false
        ),
    });
    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? userRoleService.updateUserRole(values, reason)
          : userRoleService.addUserRole(values);
        action
          .then(() => {
            showMessageBox(
              "Success",
              `User Role "${values.userRole}" has been  ${
                editMode ? "Updated" : "Added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(formik.values);
                } else {
                  if (!editMode) {
                    resetForm();
                    setTimeout(() => {
                      userRoleNameRef.current?.focus();
                    }, 0);
                  } else {
                    navigate(`/adminpanel/user_role-list`);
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

    const resetForm = () => {
      formik.resetForm();
      userRoleService.getMenuRights(0).then((response) => {
        setMenuRights(response.data);
        setFilteredMenuRights(response.data);
      });
    };

    const handleCheckboxChangeDynamic = (
      event: React.ChangeEvent<HTMLInputElement>,
      row: IMenuRights,
      field: keyof IMenuRights
    ) => {
      const { checked } = event.target;

      const updateItem = (item: IMenuRights) =>
        item.menuID === row.menuID ? { ...item, [field]: checked } : item;

      const updatedMenuRightsGrid = filteredMenuRights.map(updateItem);
      const updatedMenuRights = menuRights.map(updateItem);

      setFilteredMenuRights(updatedMenuRightsGrid);
      setMenuRights(updatedMenuRights);
      formik.setFieldValue("userRoleMenu", updatedMenuRights);
    };

    const handleUnderRoleChange = (value: number) => {
      if (value) {
        userRoleService.getMenuRights(value).then((response) => {
          setMenuRights(response.data);
          setFilteredMenuRights(response.data);
        });
      }
    };

    useEffect(() => {
      MenuService.getTree(true).then((res) => setmenuItem(res.data));
    }, []);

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
        userRoleService
          .getUserRoleById(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
            setMenuRights(response.data.userRoleMenu);
            setFilteredMenuRights(response.data.userRoleMenu);
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
        userRoleService.getMenuRights(0).then((response) => {
          setMenuRights(response.data);
          setFilteredMenuRights(response.data);
        });
      }
      userRoleNameRef.current?.focus();
    }, [id]);

    useEffect(() => {
      if (!id) {
        setFilteredMenuRights((prev) =>
          prev.map((item) => ({
            ...item,
            can_Create: false,
            can_Edit: false,
            can_Delete: false,
            can_View: false,
            can_Print: false,
            can_Import: false,
          }))
        );
      }
    }, []);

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
            setFilteredMenuRights((prev) =>
              prev.map((item) => ({
                ...item,
                can_Create: false,
                can_Edit: false,
                can_Delete: false,
                can_View: false,
                can_Print: false,
                can_Import: false,
              }))
            );
          }
        }

        if (event.altKey && event.key.toLowerCase() === "x") {
          if (editMode) {
            navigate(`/adminpanel/user_role-list`);
          } else {
            resetForm();
            userRoleNameRef.current?.focus();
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

    const {
      values,
      errors,
      handleChange,
      handleBlur,
      handleSubmit,
      setFieldValue,
      touched,
    } = formik;

    const permissionColumns = [
      { key: "can_Create", label: "Create" },
      { key: "can_Edit", label: "Edit" },
      { key: "can_Delete", label: "Delete" },
      { key: "can_View", label: "Search" },
      { key: "can_Print", label: "Preview" },
      { key: "can_Import", label: "Excel Import" },
    ] as const;

    type PermissionKey = (typeof permissionColumns)[number]["key"];

    const isAllChecked = (rows: IMenuRights[], key: PermissionKey) =>
      rows.length > 0 && rows.every((row) => row[key]);

    const isSomeChecked = (rows: IMenuRights[], key: PermissionKey) =>
      rows.some((row) => row[key]) && !isAllChecked(rows, key);

    const handleSelectAll = (
      permission: keyof (typeof menuRights)[0],
      checked: boolean
    ) => {
      const updatedRights = menuRights.map((menuRight) => {
        const isFiltered = filteredMenuRights.some(
          (item) => item.menuID === menuRight.menuID
        );
        if (isFiltered) {
          return { ...menuRight, [permission]: checked };
        }
        return menuRight;
      });

      const newFiltered =
        selectedMenuID != null
          ? updatedRights.filter((item) => item.parentMenuID === selectedMenuID)
          : updatedRights.filter((item) =>
              filteredMenuRights.some((f) => f.menuID === item.menuID)
            );

      setMenuRights(updatedRights);
      setFilteredMenuRights(newFiltered);
      formik.setFieldValue("userRoleMenu", updatedRights);
    };

    const saveActions = (
      <>
        <Tooltip title={"Click to Save [Ctrl+S]"} arrow>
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
        <Tooltip title={"Click to Clear the Form[Alt+X]"} arrow>
          <Button
            onClick={() => {
              resetForm();
              userRoleNameRef.current?.focus();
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
        <Tooltip title={"Click to Update [Ctrl+S]"} arrow>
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

        <Tooltip title={"Click to Close the Form[Alt+X]"} arrow>
          <Button
            onClick={() => {
              navigate(`/adminpanel/user_role-list`);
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
          <Grid container spacing={1} size={12}>
            <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
              <FxOutlinedInput
                label="User Role"
                name="userRole"
                placeholder="Enter the User Role Name"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.userRole}
                error={touched.userRole && Boolean(errors.userRole)}
                inputRef={userRoleNameRef}
                autoFocus
                helperText={touched.userRole ? errors.userRole : ""}
              />
            </Grid>
            <Grid size={{ sm: 12, md: 12, lg: 4, xl: 4 }}>
              <UserRoleDropdown
                value={values.underID}
                onChange={(_, newValue) => {
                  setFieldValue("underID", newValue?.id);
                  if (newValue?.id) {
                    handleUnderRoleChange(newValue?.id);
                  }
                }}
                onBlur={handleBlur}
                error={formik.touched.underID && Boolean(formik.errors.underID)}
                helperText={formik.touched.underID ? formik.errors.underID : ""}
                label={"Use Basic Facilities of"}
              />
            </Grid>
            <Grid size={{ sm: 12, md: 12, lg: 3, xl: 3 }}>
              <Typography>Parent Menu Details</Typography>
              <Box
                mt={2}
                sx={{
                  border: "1px solid",
                  borderColor: "grey.500",
                  borderRadius: 1,
                  p: 1,
                }}
              >
                <MenuTree
                  data={menuItem}
                  onSelect={(menuID) => {
                    const data = menuRights.filter(
                      (item) => item.parentMenuID == menuID
                    );
                    setSelectedMenuID(menuID);
                    setFilteredMenuRights(data);
                  }}
                />
              </Box>
            </Grid>
            <Grid size={9} sx={{ mt: 1 }}>
              <Typography>Child Menu Details</Typography>
              <TableContainer component={Paper} sx={{ maxHeight: 360, mt: 2 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ minWidth: 100 }}>MenuName</TableCell>
                      {permissionColumns.map((col) => (
                        <TableCell align="center" key={col.key}>
                          <Box
                            display="flex"
                            flexDirection="column"
                            alignItems="center"
                            gap={1}
                          >
                            <Box display="flex" alignItems="center">
                              <Checkbox
                                size="small"
                                sx={{ p: 0, mr: 0.5 }}
                                checked={isAllChecked(
                                  filteredMenuRights,
                                  col.key
                                )}
                                indeterminate={isSomeChecked(
                                  filteredMenuRights,
                                  col.key
                                )}
                                onChange={(e) =>
                                  handleSelectAll(col.key, e.target.checked)
                                }
                              />
                              <Typography variant="caption">
                                Select All
                              </Typography>
                            </Box>
                            <Typography variant="body2">{col.label}</Typography>
                          </Box>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredMenuRights.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.menuName}</TableCell>
                        {permissionColumns.map((col) => (
                          <TableCell align="center" key={col.key}>
                            <Checkbox
                              sx={{ padding: 0 }}
                              checked={row[col.key]}
                              onChange={(event) =>
                                handleCheckboxChangeDynamic(event, row, col.key)
                              }
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {formik.touched.userRoleMenu && formik.errors.userRoleMenu && (
                <Typography color="error.main" mt={1}>
                  {typeof formik.errors.userRoleMenu === "string"
                    ? formik.errors.userRoleMenu
                    : ""}
                </Typography>
              )}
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
          question="Are you sure you want to update this User Role?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this User Role?"
          isEdit={false}
        />
      </>
    );
  }
);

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
  FormHelperText,
  Checkbox,
  colors,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { MenuService, IMenu, IMenuTree } from "./MenuService";
import {
  ArrowDownward,
  ArrowUpward,
  Cancel,
  Delete,
  Save,
} from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { MenuDropdown } from "./MenuDropdown";
import MenuTree from "../../components/MenuTree";

interface IMenuFormProps {
  id?: number;
  onAfterSubmit?(values: IMenu): void;
  onEditRow(id: number): void;
}

export const MenuForm: React.FC<IMenuFormProps> = React.memo(
  ({ id, onAfterSubmit, onEditRow }) => {
    const menuNameRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [reason, setReason] = useState("");
    const [delBtnLoading, setDelBtnLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);
    const [menuItem, setmenuItem] = useState<IMenuTree[]>([]);
    const [selectedRow, setSelectedRow] = useState<number>();

    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      MenuService.deleteMenu(values.menuID, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Menu "${values.menuName}" deleted successfully!`,
            "success",
            () => {
              formik.resetForm();
              fetchMenus();
            }
          );
        })
        .catch((err: any) => {
          if (err.validationErrors) {
            const errorMessage = err.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", `${errorMessage}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => setDelBtnLoading(false));
    };

    const editMode = Boolean(id);

    const initialValues: IMenu = {
      menuName: "",
      menuID: 0,
      isActive: true,
      parentMenuID: 0,
      menuType: "",
      icon: "",
      path: "",
      dividerBefore: false,
      dividerAfter: false,
      subheader: "",
    };

    const validationSchema = Yup.object({
      menuName: Yup.string().min(3).max(200).required("Menu Name is Required!"),
    });

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        const action = editMode
          ? MenuService.updateMenu(values, reason)
          : MenuService.addMenu(values);

        action
          .then(() => {
            showMessageBox(
              "Success",
              `Menu "${values.menuName}" ${
                editMode ? "updated" : "added"
              } successfully!`,
              "success",
              () => {
                if (onAfterSubmit) {
                  onAfterSubmit(values);
                } else {
                  formik.resetForm();
                  fetchMenus();
                  onEditRow(0);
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
          .finally(() => setBtnLoading(false));
      },
    });

    const preventEdit = formik.values.alerts?.some((a) => a.prevent_Edit);
    const preventDelete = formik.values.alerts?.some((a) => a.prevent_Delete);
    const handleEnterKeyNavigation = useEnterKeyNavigation();

    useEffect(() => {
      if (id && id !== 0) {
        setLoading(true);
        MenuService.getMenuById(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
          })
          .finally(() => setLoading(false));
      } else {
        formik.setValues(initialValues);
      }
      menuNameRef.current?.focus();
    }, [id]);

    useEffect(() => {
      const onKey = (event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === "s") {
          event.preventDefault();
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
            }
          }
        }
        if (event.altKey && event.key.toLowerCase() === "x") {
          if (!editMode) {
            formik.resetForm();
            menuNameRef.current?.focus();
          }
        }
        if (
          event.altKey &&
          event.key.toLowerCase() === "d" &&
          editMode &&
          !preventDelete
        ) {
          event.preventDefault();
          setDeleteDialog(true);
        }
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [editMode, preventEdit, preventDelete]);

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
        <Tooltip title="Save [Ctrl+S]" arrow>
          <Button
            disabled={btnLoading}
            type="submit"
            variant="contained"
            color="success"
            startIcon={<Save />}
          >
            {btnLoading ? <CircularProgress size={15} /> : "Save"}
          </Button>
        </Tooltip>
        <Tooltip title="Clear Form[Alt+X]">
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              formik.resetForm();
              menuNameRef.current?.focus();
            }}
            startIcon={<Cancel />}
          >
            Clear
          </Button>
        </Tooltip>
      </>
    );

    const updateActions = (
      <>
        <Tooltip title="Update [Ctrl+S]">
          <Button
            disabled={btnLoading || preventEdit}
            variant="contained"
            color="success"
            startIcon={<Save />}
            onClick={() =>
              formik
                .validateForm()
                .then((e) => !Object.keys(e).length && setDialogOpen(true))
            }
          >
            Update
          </Button>
        </Tooltip>
        <Tooltip title="Delete [Alt+D]">
          <Button
            disabled={delBtnLoading || preventDelete}
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={() => setDeleteDialog(true)}
          >
            Delete
          </Button>
        </Tooltip>
      </>
    );

    const fetchMenus = () => {
      MenuService.getTree(false).then((res) => setmenuItem(res.data));
    };

    useEffect(() => {
      fetchMenus();
    }, []);

    const promoteClick = () => {
      MenuService.promoteOrDemote(selectedRow!, "Promote").then(() => {
        if (!selectedRow) return;
        setmenuItem((prev) => {
          const updated = promoteNode(prev, selectedRow);
          const { parent } = findNodeAndParent(updated, selectedRow);
          const siblings = parent ? parent.children : updated;
          const index = siblings.findIndex((n) => n.menuID === selectedRow);
          if (index > 0) {
            setSelectedRow(selectedRow);
          }
          return updated;
        });
      });
    };

    const demoteClick = () => {
      MenuService.promoteOrDemote(selectedRow!, "Demote").then(() => {
        if (!selectedRow) return;
        setmenuItem((prev) => {
          const updated = demoteNode(prev, selectedRow);
          const { parent } = findNodeAndParent(updated, selectedRow);
          const siblings = parent ? parent.children : updated;
          const index = siblings.findIndex((n) => n.menuID === selectedRow);
          if (index < siblings.length - 1) {
            setSelectedRow(selectedRow);
          }
          return updated;
        });
      });
    };

    function findNodeAndParent(
      nodes: IMenuTree[],
      id: number,
      parent: IMenuTree | null = null
    ): { node: IMenuTree | null; parent: IMenuTree | null } {
      for (const node of nodes) {
        if (node.menuID === id) return { node, parent };
        if (node.children.length) {
          const res = findNodeAndParent(node.children, id, node);
          if (res.node) return res;
        }
      }
      return { node: null, parent: null };
    }

    function promoteNode(tree: IMenuTree[], id: number): IMenuTree[] {
      const newTree = structuredClone(tree);

      const { node, parent } = findNodeAndParent(newTree, id);
      if (!node) {
        console.log(`Node ${id} not found.`);
        return newTree;
      }

      const siblings = parent ? parent.children : newTree;
      const index = siblings.findIndex((n) => n.menuID === id);

      if (index > 0) {
        // Swap with previous sibling
        [siblings[index], siblings[index - 1]] = [
          siblings[index - 1],
          siblings[index],
        ];
        console.log(`Promoted node ${id} to index ${index - 1}`);
      } else {
        console.log(`Node ${id} is already first, can't promote.`);
      }

      return newTree;
    }

    function demoteNode(tree: IMenuTree[], id: number): IMenuTree[] {
      const newTree = structuredClone(tree);

      const { node, parent } = findNodeAndParent(newTree, id);
      if (!node) {
        console.log(`Node ${id} not found.`);
        return newTree;
      }

      const siblings = parent ? parent.children : newTree;
      const index = siblings.findIndex((n) => n.menuID === id);

      if (index >= 0 && index < siblings.length - 1) {
        // Swap with next sibling
        [siblings[index], siblings[index + 1]] = [
          siblings[index + 1],
          siblings[index],
        ];
        console.log(`Demoted node ${id} to index ${index + 1}`);
      } else {
        console.log(`Node ${id} is already last, can't demote.`);
      }

      return newTree;
    }

    return (
      <Grid container gap={10} display={"flex"}>
        <Grid size={{ sm: 12, md: 12, lg: 3, xl: 3 }}>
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
                onEditRow(menuID);
                setSelectedRow(menuID);
              }}
              selectedID={selectedRow}
            />
          </Box>
        </Grid>

        <Grid size={{ sm: 12, md: 12, lg: 1, xl: 1 }}>
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            height="calc(100vh - 340px)"
            sx={{ mt: 2 }}
          >
            <Button
              sx={{
                backgroundColor: colors.pink[600],
                color: "white",
                width: "4px",
                minWidth: "40px",
                height: "30px",
                padding: "2px",
              }}
              onClick={() => promoteClick()}
              disabled={!selectedRow}
            >
              <ArrowUpward />
            </Button>
            <Button
              sx={{
                backgroundColor: colors.pink[600],
                color: "white",
                width: "4px",
                minWidth: "40px",
                height: "30px",
                padding: "2px",
              }}
              onClick={() => demoteClick()}
              disabled={!selectedRow}
            >
              <ArrowDownward />
            </Button>
          </Box>
        </Grid>

        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          {loading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="420px"
              width="100%"
            >
              <CircularProgress />
            </Box>
          ) : (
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
              <Grid container size={12} spacing={2}>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <FxOutlinedInput
                    label="Menu Name"
                    name="menuName"
                    placeholder="Enter Menu Name"
                    inputRef={menuNameRef}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.menuName}
                    error={touched.menuName && Boolean(errors.menuName)}
                    helperText={touched.menuName ? errors.menuName : ""}
                  />
                </Grid>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <FormControl fullWidth>
                    <FormLabel>Menu Type</FormLabel>
                    <Select
                      disabled={editMode}
                      name="menuType"
                      value={formik.values.menuType}
                      onChange={(event) => {
                        formik.setFieldValue("menuType", event.target.value);
                      }}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.menuType &&
                        Boolean(formik.errors.menuType)
                      }
                    >
                      <MenuItem value="Page">Page</MenuItem>
                      <MenuItem value="Menu Group">Menu Group</MenuItem>
                    </Select>
                    {formik.touched.menuType && formik.errors.menuType && (
                      <FormHelperText error>
                        {formik.errors.menuType}
                      </FormHelperText>
                    )}
                  </FormControl>
                </Grid>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <MenuDropdown
                    value={formik.values.parentMenuID}
                    error={
                      formik.touched.parentMenuID &&
                      Boolean(formik.errors.parentMenuID)
                    }
                    onChange={(_event, value) => {
                      formik.setFieldValue("parentMenuID", value?.id);
                    }}
                    helperText={
                      formik.touched.parentMenuID
                        ? formik.errors.parentMenuID
                        : ""
                    }
                    excludeID={formik.values.menuID}
                  />
                </Grid>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <FxOutlinedInput
                    label="Icon"
                    name="icon"
                    placeholder="Enter Icon Name"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.icon}
                    error={touched.icon && Boolean(errors.icon)}
                    helperText={touched.icon ? errors.icon : ""}
                  />
                </Grid>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <FxOutlinedInput
                    label="Path"
                    name="path"
                    placeholder="Enter Path Name"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.path}
                    error={touched.path && Boolean(errors.path)}
                    helperText={touched.path ? errors.path : ""}
                  />
                </Grid>
                <Grid size={{ sm: 12, md: 12, xl: 6, lg: 6 }}>
                  <FxOutlinedInput
                    label="Sub Header"
                    name="subheader"
                    placeholder="Enter Sub Header"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.subheader}
                    error={touched.subheader && Boolean(errors.subheader)}
                    helperText={touched.subheader ? errors.subheader : ""}
                  />
                </Grid>
              </Grid>
              <FormControl>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={values.dividerAfter}
                      onChange={(e) =>
                        setFieldValue("dividerAfter", e.target.checked)
                      }
                    />
                  }
                  label="Divider After"
                />
              </FormControl>
              <FormControl>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={values.dividerBefore}
                      onChange={(e) =>
                        setFieldValue("dividerBefore", e.target.checked)
                      }
                    />
                  }
                  label="Divider Before"
                />
              </FormControl>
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
              <Box display="flex" justifyContent="flex-end" mt={20} gap={1}>
                {editMode ? updateActions : saveActions}
              </Box>
            </form>
          )}

          <EditDeleteConfirmDialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            onConfirm={handleDialogConfirm}
            headerTitle="Confirm Update"
            question="Are you sure you want to update this Menu?"
            isEdit
          />
          <EditDeleteConfirmDialog
            open={deleteDialog}
            onClose={() => setDeleteDialog(false)}
            onConfirm={handleDelete}
            headerTitle="Confirm Delete"
            question="Are you sure you want to delete this Menu?"
            isEdit={false}
          />
        </Grid>
      </Grid>
    );
  }
);

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Tooltip,
  Button,
  FormControl,
  FormControlLabel,
  Switch,
  CircularProgress,
  Grid2,
  Typography,
  Paper,
  Alert,
  AlertTitle,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { userService, IUser } from "./UserServices";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { FxDatePicker } from "../../components/FxDatePicker";
import dayjs from "dayjs";
import { FxPasswordInput } from "../../components/PasswordInput";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";

interface UserFormProps {
  id?: number;
  onAfterSubmit?(values: IUser): void;
}

export const UserForm = ({ id, onAfterSubmit }: UserFormProps) => {
  const firstNameRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [reason, setReason] = useState<string>("");
  const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);

  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();
  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const handleDialogConfirm = (reason: string) => {
    setReason(reason);
    formik.handleSubmit();
    setDialogOpen(false);
  };

  const handleDelete = (reason: string) => {
    setDelBtnLoading(true);
    userService
      .deleteUser(formik.values.userID!, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `User "${formik.values.firstName} ${formik.values.lastName}" Deleted  successfully!`,
          "success",
          () => {
            navigate("/adminpanel/user-list");
          }
        );
      })
      .catch((reason) => {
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
  const initialValues: IUser = {
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    email: "",
    password: "",
    mobileNo: "",
    isActive: true,
    img: "",
    fileName: "",
    userID: 0,
  };

  const handleClearImage = () => {
    formik.setFieldValue("img", "");
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        formik.setFieldValue("img", base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .required("User Name is Required!")
      .min(3, "Must be at least 3 characters")
      .max(100, "Must not exceed 100 characters"),
    lastName: Yup.string()
      .required("Last Name is Required!")
      .min(2, "Must be at least 2 characters")
      .max(100, "Must not exceed 100 characters"),
    dateOfBirth: Yup.string().required("Date of Birth is Required!"),
    mobileNo: Yup.string().required("Mobile Number is Required!"),
    email: Yup.string()
      .email("Invalid email format")
      .required("Email is Required!"),
    ...(editMode
      ? {}
      : {
          password: Yup.string()
            .required("Password is Required!")
            .min(6, "Password must be at least 6 characters long")
            .max(100, "Password must not exceed 100 characters"),
        }),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      const action = editMode
        ? userService.updateUser(values, reason)
        : userService.addUser(values);
      console.log(values);
      action
        .then(() => {
          showMessageBox(
            "Success",
            `User "${values.firstName} ${values.lastName}" has been ${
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
                    firstNameRef.current?.focus();
                  }, 0);
                } else {
                  navigate("/adminpanel/user-list");
                }
              }
            }
          );
        })
        .catch((reason) => {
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

  useEffect(() => {
    if (id) {
      setLoading(true);
      userService
        .getUserById(id)
        .then((response) => {
          formik.setValues({
            ...response.data,
            userID: response.data.userID,
          });
        })
        .finally(() => setLoading(false));
    } else {
      formik.setValues(initialValues);
    }
    firstNameRef.current?.focus();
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
          navigate("/adminpanel/user-list");
        } else {
          formik.resetForm();
          firstNameRef.current?.focus();
        }
      }

      if (event.altKey && event.key.toLocaleLowerCase() === "d") {
        if (editMode) {
          setDeleteDialog(true);
        }
      }
    };
    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [editMode, formik, navigate]);

  const preventEdit = formik.values.alerts?.some((alert) => alert.prevent_Edit);
  const preventDelete = formik.values.alerts?.some(
    (alert) => alert.prevent_Delete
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
            formik.resetForm();
            firstNameRef.current?.focus();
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
              console.log(errors);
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
            navigate("/adminpanel/user-list");
          }}
          variant="contained"
          color="error"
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
      height="390px"
      width="800px"
    >
      <CircularProgress />
    </Box>
  ) : (
    <>
      <form onSubmit={formik.handleSubmit} onKeyDown={handleEnterKeyNavigation}>
        {formik.values.alerts && formik.values.alerts.length > 0 && (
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
        <Grid2 container spacing={1}>
          <Grid2 size={{ sm: 12, md: 8, lg: 8 }}>
            <FxOutlinedInput
              label="First Name"
              name="firstName"
              placeholder="First Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.firstName}
              error={
                formik.touched.firstName && Boolean(formik.errors.firstName)
              }
              inputRef={firstNameRef}
              autoFocus
              helperText={
                formik.touched.firstName ? formik.errors.firstName : ""
              }
            />
            <FxOutlinedInput
              label="Last Name"
              name="lastName"
              placeholder="Last Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.lastName}
              error={formik.touched.lastName && Boolean(formik.errors.lastName)}
              helperText={formik.touched.lastName ? formik.errors.lastName : ""}
            />
            <FxDatePicker
              label="Date of Birth"
              onChange={(date) => {
                formik.setFieldValue(
                  "dateOfBirth",
                  date ? dayjs(date).format("YYYY-MM-DD") : null
                );
              }}
              onBlur={formik.handleBlur}
              value={
                formik.values.dateOfBirth
                  ? dayjs(formik.values.dateOfBirth)
                  : null
              }
              error={
                formik.touched.dateOfBirth && Boolean(formik.errors.dateOfBirth)
              }
              helperText={
                formik.touched.dateOfBirth ? formik.errors.dateOfBirth : ""
              }
            />
            <FxOutlinedInput
              label="Email"
              name="email"
              placeholder="Enter the Email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email ? formik.errors.email : ""}
            />
            {!editMode && (
              <FxPasswordInput
                label="Password"
                name="password"
                placeholder="Password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                helperText={
                  formik.touched.password ? formik.errors.password : ""
                }
              />
            )}

            <FxOutlinedInput
              label="Mobile Number"
              name="mobileNo"
              placeholder="Mobile Number"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.mobileNo}
              error={formik.touched.mobileNo && Boolean(formik.errors.mobileNo)}
              helperText={formik.touched.mobileNo ? formik.errors.mobileNo : ""}
            />
          </Grid2>
          <Grid2
            display={"flex"}
            justifyContent={"center"}
            alignItems={"center"}
            size={{ sm: 12, md: 4, lg: 4 }}
          >
            <Stack>
              <Typography align="center" variant="caption">
                User Image
              </Typography>
              <Paper
                elevation={2}
                sx={{
                  height: 200,
                  width: 200,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {formik.values.img ? (
                  <img
                    src={formik.values.img}
                    alt="Selected"
                    style={{
                      height: "100%",
                      width: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <></>
                )}
              </Paper>
              <Box sx={{ m: 1 }} display="flex" justifyContent="center" gap={1}>
                <Button variant="contained" component="label">
                  Choose
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageChange}
                  />
                </Button>
                <Button
                  variant="contained"
                  onClick={handleClearImage}
                  disabled={!formik.values.img}
                >
                  Clear
                </Button>
              </Box>
            </Stack>
          </Grid2>
        </Grid2>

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
        question="Are you sure you want to update this User?"
        isEdit={true}
      />
      <EditDeleteConfirmDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this User?"
        isEdit={false}
      />
    </>
  );
};

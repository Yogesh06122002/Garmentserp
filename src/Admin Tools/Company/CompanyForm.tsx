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
  Stack,
  Paper,
  FormLabel,
  Select,
  MenuItem,
  Alert,
  AlertTitle,
} from "@mui/material";
import { Box } from "@mui/system";
import { useEffect, useRef, useState } from "react";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { useFormik } from "formik";
import { Cancel, Delete, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { StateDropdown } from "../../masters/State/StateDropdown";
import { companyService, ICompany } from "./CompanyService";
import { CountryDropdown } from "../../masters/Country/CountryDropdown";
import { DistrictDropdown } from "../../masters/District/DistrictDropdown";
import { FxDatePicker } from "../../components/FxDatePicker";
import dayjs from "dayjs";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { CompanyDropdown } from "./CompanyDropdown";

interface CompanyFormProps {
  id?: number;
  onAfterSubmit?(values: ICompany): void;
  formDropdown?: boolean;
  onClose?: () => void;
  companyDropdownRef?: React.RefObject<HTMLInputElement>;
}

export const CompanyForm = ({
  id,
  onAfterSubmit,
  formDropdown,
  onClose,
  companyDropdownRef,
}: CompanyFormProps) => {
  const companyNameRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [reason, setReason] = useState<string>("");
  const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        const base64String = reader.result as string;
        formik.setFieldValue("companyLogo", base64String);
      };

      reader.readAsDataURL(file);
    }
  };

  const handleClearImage = () => {
    formik.setFieldValue("companyLogo", "");
  };

  const handleDialogConfirm = (reason: string) => {
    setReason(reason);
    formik.handleSubmit();
    setDialogOpen(false);
  };

  const handleDelete = (reason: string) => {
    setDelBtnLoading(true);
    companyService
      .deleteCompany(formik.values.compID!, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `Company "${formik.values.companyName}" Deleted  successfully!`,
          "success",
          () => {
            navigate("/adminpanel/companyList");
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

  const initialValues: ICompany = {
    parentID: 0,
    companyName: "",
    compCode: "",
    mailingName: "",
    companyType: "",
    address: "",
    countryID: 0,
    stateID: 0,
    districtID: 0,
    cityName: "",
    pincode: 0,
    contactPerson: "",
    contactNo: "",
    email: "",
    website: "",
    finyear_Begins_From: null,
    books_Begins_From: null,
    companyLogo: "",
    compID: 0,
    isActive: true,
    alerts: [],
  };

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const validationSchema = Yup.object({
    finyear_Begins_From: Yup.string().required(
      "Fin Year Begins From is Required!"
    ),
    books_Begins_From: Yup.string().required("Books Begins From is Required!"),
    contactPerson: Yup.string().required("Contact Person is Required!"),
    contactNo: Yup.string().required("Contact Number is Required!"),
    companyType: Yup.string().required("Company Type is Required!"),
    companyName: Yup.string()
      .required("Company Name is Required.!")
      .min(3)
      .max(200),
    compCode: Yup.string().required("Company Code is Required!").min(2).max(6),
    mailingName: Yup.string().required("Mailing Name is Required!"),
    address: Yup.string().required("Address is Required!").min(2).max(1000),
    stateID: Yup.number()
      .required("State is Required!")
      .min(1, "Please Select a State"),
    countryID: Yup.number()
      .required("Country is Required!")
      .min(1, "Please Select a Country"),
    districtID: Yup.number()
      .required("District is Required!")
      .min(1, "Please Select a District"),
    pincode: Yup.number()
      .required("Pincode is Required!")
      .min(100000, "Invalid Pincode")
      .max(999999, "Invalid Pincode"),
    email: Yup.string().email("Invalid Email!").required("Email is Required!"),
    cityName: Yup.string().required("city is Required!").min(2).max(100),
    website: Yup.string().required("Website is Required!"),
    parentID: Yup.number().when("companyType", {
      is: "BRANCH OFFICE",
      then: (schema) =>
        schema
          .required("Head Office is Required!.")
          .min(1, "Head Office is Required!. "),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      const action = editMode
        ? companyService.updateCompany(values, reason)
        : companyService.addCompany(values);
      action
        .then(() => {
          showMessageBox(
            "Success",
            `Company "${values.companyName}" has been ${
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
                    companyNameRef.current?.focus();
                  }, 0);
                } else {
                  navigate("/adminpanel/companyList");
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
      companyService
        .getCompanyById(id)
        .then((response) => {
          formik.setValues(response.data);
        })
        .finally(() => setLoading(false));
    } else {
      formik.setValues(initialValues);
    }
    companyNameRef.current?.focus();
  }, [id]);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "s") {
        if (formDropdown) {
          return;
        }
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
        if (formDropdown) {
          return;
        }
        if (editMode) {
          navigate("/adminpanel/companyList");
        } else {
          formik.resetForm();
          companyNameRef.current?.focus();
        }
      }

      if (event.altKey && event.key.toLocaleLowerCase() === "d") {
        if (formDropdown) {
          return;
        }
        if (editMode) {
          event.preventDefault();
          if (!preventDelete) {
            setDeleteDialog(true);
          }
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
      <Tooltip
        title={formDropdown ? "Click to Save" : "Click to Save [Ctrl+S]"}
        arrow
      >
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
      <Tooltip
        title={
          formDropdown
            ? "Click to Clear the Form"
            : "Click to Clear the Form[Alt+X]"
        }
        arrow
      >
        <Button
          onClick={() => {
            formik.resetForm();
            companyNameRef.current?.focus();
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
      <Tooltip
        title={formDropdown ? "Click to Update" : "Click to Update [Ctrl+S]"}
        arrow
      >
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
      {!formDropdown && (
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

      <Tooltip
        title={
          formDropdown
            ? "Click to Close the Form"
            : "Click to Close the Form[Alt+X]"
        }
        arrow
      >
        <Button
          onClick={() => {
            if (formDropdown) {
              if (onClose) onClose();
              setTimeout(() => {
                companyDropdownRef?.current?.focus();
              }, 0);
            } else {
              navigate("/adminpanel/companyList");
            }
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

  useEffect(() => {
    if (formik.values.companyType === "Registered Office") {
      formik.setFieldValue("parentID", 0);
    }
  }, [formik.values.companyType]);

  return loading ? (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="600px"
      width="100%"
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
          <Grid2 size={{ xs: 12, sm: 12, md: 8, lg: 8 }}>
            <FxOutlinedInput
              label="Company Name"
              name="companyName"
              placeholder="Enter the Company Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.companyName}
              error={
                formik.touched.companyName && Boolean(formik.errors.companyName)
              }
              inputRef={companyNameRef}
              autoFocus
              helperText={
                formik.touched.companyName ? formik.errors.companyName : ""
              }
            />
            <FxOutlinedInput
              label="Mailing Name"
              name="mailingName"
              placeholder="Enter the Mailing Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.mailingName}
              error={
                formik.touched.mailingName && Boolean(formik.errors.mailingName)
              }
              helperText={
                formik.touched.mailingName ? formik.errors.mailingName : ""
              }
            />
            <FxOutlinedInput
              label="Company Code"
              name="compCode"
              placeholder="Enter the Company Code"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.compCode}
              error={formik.touched.compCode && Boolean(formik.errors.compCode)}
              helperText={formik.touched.compCode ? formik.errors.compCode : ""}
            />
            <FxOutlinedInput
              multiline
              rows={4}
              label="Address"
              name="address"
              placeholder="Enter the Address"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.address}
              error={formik.touched.address && Boolean(formik.errors.address)}
              helperText={formik.touched.address ? formik.errors.address : ""}
            />
          </Grid2>
          <Grid2
            display="flex"
            justifyContent="center"
            size={{ xs: 12, sm: 12, md: 4, lg: 4 }}
          >
            <Stack>
              <Typography align="center" variant="caption">
                Company Logo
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
                {formik.values.companyLogo ? (
                  <img
                    src={formik.values.companyLogo}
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
                  disabled={!formik.values.companyLogo}
                >
                  Clear
                </Button>
              </Box>
            </Stack>
          </Grid2>
          <Grid2 size={12} container>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <FormLabel>Company Type</FormLabel>
                <Select
                  name="companyType"
                  value={formik.values.companyType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  tabIndex={1}
                >
                  <MenuItem value="Registered Office">
                    Registered Office
                  </MenuItem>
                  <MenuItem value="Branch">Branch</MenuItem>
                  <MenuItem value="Division">Division</MenuItem>
                </Select>
              </FormControl>
            </Grid2>
            {(formik.values.companyType === "Branch" ||
              formik.values.companyType === "Division") && (
              <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
                <CompanyDropdown
                  value={formik.values.parentID}
                  onChange={(_, newValue) => {
                    formik.setFieldValue(
                      "parentID",
                      newValue ? newValue.id : ""
                    );
                  }}
                  label="Head Office"
                  error={
                    formik.touched.parentID && Boolean(formik.errors.parentID)
                  }
                  helperText={
                    formik.touched.parentID ? formik.errors.parentID : ""
                  }
                  excludeID={formik.values.compID}
                />
              </Grid2>
            )}
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <CountryDropdown
                showLabel={true}
                value={formik.values.countryID}
                error={
                  formik.touched.countryID && Boolean(formik.errors.countryID)
                }
                onChange={(_event, value) => {
                  formik.setFieldValue("countryID", value?.id || 0);
                }}
                helperText={
                  formik.touched.countryID ? formik.errors.countryID : ""
                }
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <StateDropdown
                countryID={formik.values.countryID}
                value={formik.values.stateID}
                error={formik.touched.stateID && Boolean(formik.errors.stateID)}
                onChange={(_, value) => {
                  formik.setFieldValue("stateID", value?.id || 0);
                }}
                helperText={formik.touched.stateID ? formik.errors.stateID : ""}
                showLabel={true}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <DistrictDropdown
                stateID={formik.values.stateID}
                value={formik.values.districtID}
                error={
                  formik.touched.districtID && Boolean(formik.errors.districtID)
                }
                onChange={(_, value) => {
                  formik.setFieldValue("districtID", value?.id || 0);
                }}
                helperText={
                  formik.touched.districtID ? formik.errors.districtID : ""
                }
                showLabel={true}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="City Name"
                name="cityName"
                placeholder="Enter the City Name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.cityName}
                error={
                  formik.touched.cityName && Boolean(formik.errors.cityName)
                }
                helperText={
                  formik.touched.cityName ? formik.errors.cityName : ""
                }
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Pincode"
                name="pincode"
                placeholder="Pincode"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.pincode}
                error={formik.touched.pincode && Boolean(formik.errors.pincode)}
                helperText={formik.touched.pincode ? formik.errors.pincode : ""}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Contact Person"
                name="contactPerson"
                placeholder="Enter the Contact Person"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.contactPerson}
                error={
                  formik.touched.contactPerson &&
                  Boolean(formik.errors.contactPerson)
                }
                helperText={
                  formik.touched.contactPerson
                    ? formik.errors.contactPerson
                    : ""
                }
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Contact No"
                name="contactNo"
                placeholder="Contact No"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.contactNo}
                error={
                  formik.touched.contactNo && Boolean(formik.errors.contactNo)
                }
                helperText={
                  formik.touched.contactNo ? formik.errors.contactNo : ""
                }
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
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
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxOutlinedInput
                label="Website"
                name="website"
                placeholder="Website"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.website}
                error={formik.touched.website && Boolean(formik.errors.website)}
                helperText={formik.touched.website ? formik.errors.website : ""}
              />
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <FxDatePicker
                label="Books Begins From  "
                onChange={(date) => {
                  formik.setFieldValue(
                    "books_Begins_From",
                    date ? date.format("YYYY-MM-DD") : null
                  );
                }}
                onBlur={formik.handleBlur}
                value={
                  formik.values.books_Begins_From
                    ? dayjs(formik.values.books_Begins_From)
                    : null
                }
                error={
                  formik.touched.books_Begins_From &&
                  Boolean(formik.errors.books_Begins_From)
                }
                helperText={
                  formik.touched.books_Begins_From
                    ? formik.errors.books_Begins_From
                    : ""
                }
              />
            </Grid2>
            <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
              <FxDatePicker
                label="Finyear Begins From "
                onChange={(date) => {
                  formik.setFieldValue(
                    "finyear_Begins_From",
                    date ? date.format("YYYY-MM-DD") : null
                  );
                }}
                onBlur={formik.handleBlur}
                value={
                  formik.values.finyear_Begins_From
                    ? dayjs(formik.values.finyear_Begins_From)
                    : null
                }
                error={
                  formik.touched.finyear_Begins_From &&
                  Boolean(formik.errors.finyear_Begins_From)
                }
                helperText={
                  formik.touched.finyear_Begins_From
                    ? formik.errors.finyear_Begins_From
                    : ""
                }
              />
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
        </Grid2>

        <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
          {editMode ? updateActions : saveActions}
        </Box>
      </form>
      <EditDeleteConfirmDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleDialogConfirm}
        headerTitle="Confirm Update"
        question="Are you sure you want to update this Company?"
        isEdit={true}
      />
      <EditDeleteConfirmDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this Company?"
        isEdit={false}
      />
    </>
  );
};

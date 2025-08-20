/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tooltip,
  Button,
  CircularProgress,
  FormLabel,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  Grid2,
  OutlinedInput,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import {
  passwordPolicyService,
  IPasswordPolicy,
} from "./PasswordPolicyService";
import { Cancel, Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import { useNavigate } from "react-router-dom";

interface PasswordPolicyFormProps {
  onAfterSubmit?(values: IPasswordPolicy): void;
}

export const PasswordPolicyForm = ({
  onAfterSubmit,
}: PasswordPolicyFormProps) => {
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const navigate = useNavigate();

  const initialValues: IPasswordPolicy = {
    pswdPolicyID: 0,
    actualPasswordPolicy: "Yes",
    minimumPasswordLength: 0,
    passwordStrength: "",
    minimumAlphabeticChar: 0,
    minimumNumericChar: 0,
    minimumSpecialChar: 0,
    passwordExpiryDays: 0,
    notifyPassword: "",
    notifyDays: 0,
    restrictPassword: "",
    restrictPasswordNos: 0,
    changePasswordFirstLogin: "",
    allowUsersChangePassword: "",
  };

  const validationSchema = Yup.object({
    actualPasswordPolicy: Yup.string().required(
      "Password policy status is required!"
    ),
    minimumPasswordLength: Yup.number().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Minimum password length is required!");
        }
        return schema.notRequired();
      }
    ),
    passwordStrength: Yup.string().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Specify Advance Parameter is required!");
        }
        return schema.notRequired();
      }
    ),
    minimumAlphabeticChar: Yup.number().when(
      "passwordStrength",
      (passwordStrength, schema) => {
        if (passwordStrength.includes("Yes")) {
          return schema.required(
            "Minimum No Of Alphabetic Charecters is required!"
          );
        }
        return schema.notRequired();
      }
    ),
    minimumNumericChar: Yup.number().when(
      "passwordStrength",
      (passwordStrength, schema) => {
        if (passwordStrength.includes("Yes")) {
          return schema.required(
            "Minimum No Of Numeric Charecters is required!"
          );
        }
        return schema.notRequired();
      }
    ),
    minimumSpecialChar: Yup.number().when(
      "passwordStrength",
      (passwordStrength, schema) => {
        if (passwordStrength.includes("Yes")) {
          return schema.required(
            "Minimum No Of Special Charecters is required!"
          );
        }
        return schema.notRequired();
      }
    ),
    passwordExpiryDays: Yup.number().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Password expiry days is required!");
        }
        return schema.notRequired();
      }
    ),
    notifyPassword: Yup.string().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Notify password is required!");
        }
        return schema.notRequired();
      }
    ),
    notifyDays: Yup.number().when(
      "notifyPassword",
      (notifyPassword, schema) => {
        if (notifyPassword.includes("Yes")) {
          return schema.required("Notify Before is required");
        }
        return schema.notRequired();
      }
    ),
    restrictPassword: Yup.string().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Restrict password is required!");
        }
        return schema.notRequired();
      }
    ),
    restrictPasswordNos: Yup.number().when(
      "restrictPassword",
      (restrictPassword, schema) => {
        if (restrictPassword.includes("Yes")) {
          return schema.required(
            "No of old password to be restricted is required!"
          );
        }
        return schema.notRequired();
      }
    ),
    changePasswordFirstLogin: Yup.string().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Change password on first login is required!");
        }
        return schema.notRequired();
      }
    ),
    allowUsersChangePassword: Yup.string().when(
      "actualPasswordPolicy",
      (actualPasswordPolicy, schema) => {
        if (actualPasswordPolicy.includes("Yes")) {
          return schema.required("Allow user to change password is required!");
        }
        return schema.notRequired();
      }
    ),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      passwordPolicyService
        .addPasswordPolicy(values)
        .then(() => {
          showMessageBox(
            "Success",
            `Password Policy  has been added successfully!`,
            "success",
            () => {
              if (onAfterSubmit) {
                onAfterSubmit(values);
              } else {
                navigate("/adminpanel");
              }
            }
          );
        })
        .catch((reason) => {
          showAlert(reason.toString(), "error");
        })
        .finally(() => {
          setBtnLoading(false);
        });
    },
  });

  useEffect(() => {
    passwordPolicyService.getPasswordPolicy().then((response) => {
      formik.setValues({
        ...response.data,
      });
    });
  }, []);

  useEffect(() => {
    if (formik.values.passwordStrength === "No") {
      formik.setFieldValue("minimumAlphabeticChar", 0);
      formik.setFieldValue("minimumNumericChar", 0);
      formik.setFieldValue("minimumSpecialChar", 0);
    }
  }, []);

  const IsPolicyActive = formik.values.actualPasswordPolicy === "Yes";
  const IsPasswordStrength = formik.values.passwordStrength === "Yes";
  const IsRestrictPassword = formik.values.restrictPassword === "Yes";
  const IsNotifyPassword = formik.values.notifyPassword === "Yes";

  const handlePasswordStrength = (event: any) => {
    const value = event.target.value;
    formik.setFieldValue("passwordStrength", value);
  };

  const handleRestrictPassword = (event: any) => {
    const value = event.target.value;
    formik.setFieldValue("restrictPassword", value);
  };

  const handleNotifyPassword = (event: any) => {
    const value = event.target.value;
    formik.setFieldValue("notifyPassword", value);
  };

  const handlePolicyChange = (event: any) => {
    const value = event.target.value;
    formik.setFieldValue("actualPasswordPolicy", value);

    if (value === "No") {
      formik.setValues({
        ...initialValues,
        actualPasswordPolicy: "No",
      });
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid2 container sx={{ alignItems: "center" }}>
        <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
          <FormLabel sx={{ fontSize: "14px" }}>
            Activate Password Policy
          </FormLabel>
        </Grid2>
        <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
          <FormControl
            fullWidth
            error={
              formik.touched.actualPasswordPolicy &&
              Boolean(formik.errors.actualPasswordPolicy)
            }
          >
            <Select
              name="actualPasswordPolicy"
              value={formik.values.actualPasswordPolicy}
              onBlur={formik.handleBlur}
              onChange={(e) => {
                formik.handleChange(e);
                handlePolicyChange(e);
              }}
            >
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </Select>
            {formik.touched.actualPasswordPolicy &&
              formik.errors.actualPasswordPolicy && (
                <FormHelperText>
                  {formik.errors.actualPasswordPolicy}
                </FormHelperText>
              )}
          </FormControl>
        </Grid2>
      </Grid2>
      <Box component="fieldset" sx={{ borderRadius: "6px" }}>
        <Typography component="legend" fontWeight={"bold"}>
          Password Strength
        </Typography>

        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Minimum password Length
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.minimumPasswordLength &&
                Boolean(formik.errors.minimumPasswordLength)
              }
            >
              <OutlinedInput
                name="minimumPasswordLength"
                value={formik.values.minimumPasswordLength}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsPolicyActive}
              />
              {formik.touched.minimumPasswordLength &&
                formik.errors.minimumPasswordLength && (
                  <FormHelperText>
                    {formik.errors.minimumPasswordLength}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Specify Advance Parameter
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              fullWidth
              error={
                formik.touched.passwordStrength &&
                Boolean(formik.errors.passwordStrength)
              }
            >
              <Select
                name="passwordStrength"
                value={formik.values.passwordStrength}
                onBlur={formik.handleBlur}
                onChange={(e) => {
                  formik.handleChange(e);
                  handlePasswordStrength(e);
                }}
                disabled={!IsPolicyActive}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
              {formik.touched.passwordStrength &&
                formik.errors.passwordStrength && (
                  <FormHelperText>
                    {formik.errors.passwordStrength}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Minimum No Of Alphabetic Chanrecters
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.minimumAlphabeticChar &&
                Boolean(formik.errors.minimumAlphabeticChar)
              }
            >
              <OutlinedInput
                name="minimumAlphabeticChar"
                value={formik.values.minimumAlphabeticChar}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsPasswordStrength}
              />
              {formik.touched.minimumAlphabeticChar &&
                formik.errors.minimumAlphabeticChar && (
                  <FormHelperText>
                    {formik.errors.minimumAlphabeticChar}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Minimum No Of Numeric Charecters
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.minimumNumericChar &&
                Boolean(formik.errors.minimumNumericChar)
              }
            >
              <OutlinedInput
                name="minimumNumericChar"
                value={formik.values.minimumNumericChar}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsPasswordStrength}
              />
              {formik.touched.minimumNumericChar &&
                formik.errors.minimumNumericChar && (
                  <FormHelperText>
                    {formik.errors.minimumNumericChar}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Minimum No Of Special Charecters
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.minimumSpecialChar &&
                Boolean(formik.errors.minimumSpecialChar)
              }
            >
              <OutlinedInput
                name="minimumSpecialChar"
                value={formik.values.minimumSpecialChar}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsPasswordStrength}
              />
              {formik.touched.minimumSpecialChar &&
                formik.errors.minimumSpecialChar && (
                  <FormHelperText>
                    {formik.errors.minimumSpecialChar}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
      </Box>
      <Box component="fieldset" sx={{ borderRadius: "6px" }}>
        <Typography component="legend" fontWeight={"bold"}>
          Password Expiry
        </Typography>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Password Expires After
              <br />
              <span>(set 0 to disable password expiry)</span>
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.passwordExpiryDays &&
                Boolean(formik.errors.passwordExpiryDays)
              }
            >
              <OutlinedInput
                name="passwordExpiryDays"
                value={formik.values.passwordExpiryDays}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsPolicyActive}
              />
              {formik.touched.passwordExpiryDays &&
                formik.errors.passwordExpiryDays && (
                  <FormHelperText>
                    {formik.errors.passwordExpiryDays}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Notify User Before Password Expiry
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              fullWidth
              error={
                formik.touched.notifyPassword &&
                Boolean(formik.errors.notifyPassword)
              }
            >
              <Select
                name="notifyPassword"
                value={formik.values.notifyPassword}
                onBlur={formik.handleBlur}
                onChange={(e) => {
                  formik.handleChange(e);
                  handleNotifyPassword(e);
                }}
                disabled={!IsPolicyActive}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
              {formik.touched.notifyPassword &&
                formik.errors.notifyPassword && (
                  <FormHelperText>
                    {formik.errors.notifyPassword}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>Notify Before</FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.notifyDays && Boolean(formik.errors.notifyDays)
              }
            >
              <OutlinedInput
                name="notifyDays"
                value={formik.values.notifyDays}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsNotifyPassword}
              />
              {formik.touched.notifyDays && formik.errors.notifyDays && (
                <FormHelperText>{formik.errors.notifyDays}</FormHelperText>
              )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Restrict The Use Of Old Passwords
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              fullWidth
              error={
                formik.touched.restrictPassword &&
                Boolean(formik.errors.restrictPassword)
              }
            >
              <Select
                name="restrictPassword"
                value={formik.values.restrictPassword}
                onBlur={formik.handleBlur}
                onChange={(e) => {
                  formik.handleChange(e);
                  handleRestrictPassword(e);
                }}
                disabled={!IsPolicyActive}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
              {formik.touched.restrictPassword &&
                formik.errors.restrictPassword && (
                  <FormHelperText>
                    {formik.errors.restrictPassword}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              No of old password to be restricted
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              error={
                formik.touched.restrictPasswordNos &&
                Boolean(formik.errors.restrictPasswordNos)
              }
            >
              <OutlinedInput
                name="restrictPasswordNos"
                value={formik.values.restrictPasswordNos}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                type="number"
                disabled={!IsRestrictPassword}
              />
              {formik.touched.restrictPasswordNos &&
                formik.errors.restrictPasswordNos && (
                  <FormHelperText>
                    {formik.errors.restrictPasswordNos}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
      </Box>
      <Box component="fieldset" sx={{ borderRadius: "6px" }}>
        <Typography component="legend" fontWeight={"bold"}>
          Other Options
        </Typography>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Change password on first login
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              fullWidth
              error={
                formik.touched.changePasswordFirstLogin &&
                Boolean(formik.errors.changePasswordFirstLogin)
              }
            >
              <Select
                name="changePasswordFirstLogin"
                value={formik.values.changePasswordFirstLogin}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                disabled={!IsPolicyActive}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
              {formik.touched.changePasswordFirstLogin &&
                formik.errors.changePasswordFirstLogin && (
                  <FormHelperText>
                    {formik.errors.changePasswordFirstLogin}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
        <Grid2 container sx={{ alignItems: "center", marginBottom: "6px" }}>
          <Grid2 size={{ sm: 12, md: 6, lg: 6 }}>
            <FormLabel sx={{ fontSize: "14px" }}>
              Allow user to change password
            </FormLabel>
          </Grid2>
          <Grid2 size={{ sm: 12, md: 3, lg: 3 }}>
            <FormControl
              fullWidth
              error={
                formik.touched.allowUsersChangePassword &&
                Boolean(formik.errors.allowUsersChangePassword)
              }
            >
              <Select
                name="allowUsersChangePassword"
                value={formik.values.allowUsersChangePassword}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                disabled={!IsPolicyActive}
              >
                <MenuItem value="Yes">Yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </Select>
              {formik.touched.allowUsersChangePassword &&
                formik.errors.allowUsersChangePassword && (
                  <FormHelperText>
                    {formik.errors.allowUsersChangePassword}
                  </FormHelperText>
                )}
            </FormControl>
          </Grid2>
        </Grid2>
      </Box>

      <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
        <Tooltip title="Click to Save" arrow>
          <Button
            disabled={btnLoading}
            type="submit"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
          >
            {formik.values ? "Update" : "Save"}
          </Button>
        </Tooltip>

        <Tooltip title="Click to Close" arrow>
          <Button
            onClick={() => {
              navigate("/adminpanel");
            }}
            variant="contained"
            color="error"
            startIcon={<Cancel />}
          >
            Close
          </Button>
        </Tooltip>
      </Box>
    </form>
  );
};

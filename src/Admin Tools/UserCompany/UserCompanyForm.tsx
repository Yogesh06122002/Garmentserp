/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tooltip,
  Button,
  CircularProgress,
  Grid2,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  Checkbox,
  TableBody,
  Typography,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import {
  userCompanyService,
  IUserCompany,
  IUser,
} from "./UserCompanyMapService";
import { Save } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import { CompanyDropdown } from "../../Admin Tools/Company/CompanyDropdown";

interface UserCompanyFormProps {
  onAfterSubmit?(values: IUserCompany): void;
}

export const UserCompanyForm = ({ onAfterSubmit }: UserCompanyFormProps) => {
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();
  const [users, setUsers] = useState<IUser[]>([]);
  const [selectAll, setSelectAll] = useState<boolean>(false);
  const [companySelected, setCompanySelected] = useState<number | null>(null);

  const initialValues: IUserCompany = {
    compID: 0,
    userDetail: [],
  };

  const validationSchema = Yup.object({
    compID: Yup.number()
      .required("CompanyID is required!")
      .min(1, "Please Select a Company"),
    userDetail: Yup.array()
      .of(
        Yup.object({
          selected: Yup.boolean(),
        })
      )
      .test(
        "at-least-one-selected",
        "At least one user must be selected.",
        (userDetail) => userDetail?.some((user) => user.selected) ?? false
      ),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: () => {
      if (!formik.values.compID) {
        showAlert("Please select a valid company.", "error");
        return;
      }
      setBtnLoading(true);
      const payload = {
        compID: formik.values.compID,
        userDetail: users.map((user) => ({
          email: user.email,
          userID: user.userID,
          selected: user.selected,
        })),
      };
      userCompanyService
        .addUserCompany(payload)
        .then(() => {
          showMessageBox(
            "Success",
            `User Company Mapping has been updated successfully!`,
            "success",
            () => {
              if (onAfterSubmit) {
                onAfterSubmit(payload);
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
    if (companySelected !== null) {
      userCompanyService
        .getUserCompanyById(companySelected)
        .then((response) => {
          const fetchedUsers = response.data.map((user: any) => ({
            ...user,
            selected: user.selected || false,
          }));
          setUsers(fetchedUsers);
          formik.setFieldValue("userDetail", fetchedUsers);
          setSelectAll(response.data.every((user: any) => user.selected));
        })
        .catch((err) => {
          showAlert(err.toString(), "error");
          setUsers([]);
        });
    } else {
      setUsers([]);
    }
  }, [companySelected]);

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setUsers((prevUsers) =>
      prevUsers.map((user) => ({ ...user, selected: newSelectAll }))
    );
    formik.setFieldValue(
      "userDetail",
      users.map((user) => ({ ...user, selected: newSelectAll }))
    );
  };

  const handleUserSelect = (userID: number) => {
    const updatedUsers = users.map((user) =>
      user.userID === userID ? { ...user, selected: !user.selected } : user
    );
    setUsers(updatedUsers);
    formik.setFieldValue("userDetail", updatedUsers);
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid2 container spacing={1}>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <CompanyDropdown
            showLabel={true}
            value={formik.values.compID}
            error={formik.touched.compID && Boolean(formik.errors.compID)}
            onChange={(_event, value) => {
              formik.setFieldValue("compID", value?.id);
              setCompanySelected(value?.id || null);
            }}
            onBlur={formik.handleBlur}
            helperText={formik.touched.compID ? formik.errors.compID : ""}
          />
        </Grid>
        <Grid2 size={{ sm: 12, md: 12, lg: 12 }} sx={{ mt: 2 }}>
          <TableContainer component={Paper}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell align="center">
                    <Checkbox
                      checked={selectAll}
                      onChange={handleSelectAll}
                      sx={{ padding: 0 }}
                    />
                    Select All
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.userID}>
                    <TableCell>{user.email}</TableCell>
                    <TableCell align="center">
                      <Checkbox
                        checked={user.selected}
                        onChange={() => handleUserSelect(user.userID)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {formik.touched.userDetail && formik.errors.userDetail && (
              <Typography color="error.main" mt={1}>
                {typeof formik.errors.userDetail === "string"
                  ? formik.errors.userDetail
                  : ""}
              </Typography>
            )}
          </TableContainer>
        </Grid2>
      </Grid2>

      <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
        <Tooltip title="Click to Save" arrow>
          <Button
            type="submit"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
            disabled={btnLoading || formik.values.userDetail.length === 0}
          >
            Save
          </Button>
        </Tooltip>
      </Box>
    </form>
  );
};

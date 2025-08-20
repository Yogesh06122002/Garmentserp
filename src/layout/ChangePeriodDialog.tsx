/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Check from "@mui/icons-material/Check";
import dayjs from "dayjs";
import { useFormik } from "formik";
import * as Yup from "yup";
import { changeFinyear, Finyear, getFinyear } from "./FinyearService";
import { useMessageBox } from "../components/MessageBox";
import { useSnackBar } from "../components/SnackBarContext";
import { FxDatePicker } from "../components/FxDatePicker";

import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./Store";
import { setStartDate, setEndDate } from "./Store/GlobalDateSlice";
import useEnterKeyNavigation from "../components/useEnterKeyNavigation";

interface ChangePeriodDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChangePeriodDialog: React.FC<ChangePeriodDialogProps> = React.memo(
  ({ isOpen, onClose }) => {
    const [btnLoading, setBtnLoading] = useState(false);
    const datePickerRef = useRef<HTMLInputElement>(null);

    const dispatch = useDispatch();
    const startDate = useSelector((state: RootState) => state.date.startDate);
    const endDate = useSelector((state: RootState) => state.date.endDate);

    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        onClose();
      }
    };

    useEffect(() => {
      getFinyear().then((response) => {
        const { startDate, endDate } = response.data;
        formik.setFieldValue("startDate", startDate);
        formik.setFieldValue("endDate", endDate);
        dispatch(setStartDate(startDate));
        dispatch(setEndDate(endDate));
      });
    }, [dispatch]);

    const initialValues: Finyear = {
      startDate: startDate || "",
      endDate: endDate || "",
    };

    const validationSchema = Yup.object({
      startDate: Yup.string().required("Start date is required!"),
      endDate: Yup.string().required("End date is required!"),
    });

    const formik = useFormik({
      enableReinitialize: true,
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);

        dispatch(setStartDate(values.startDate));
        dispatch(setEndDate(values.endDate));

        changeFinyear(values)
          .then(() => {
            onClose();
          })
          .catch((reason) => {
            console.log(reason);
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

    const handleKeyDown = useEnterKeyNavigation();

    return (
      <Dialog
        open={isOpen}
        maxWidth="xs"
        onClose={handleClose}
        onKeyDown={handleKeyDown}
        TransitionProps={{
          onEntered: () => {
            datePickerRef.current?.focus();
          },
        }}
      >
        <DialogTitle
          sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
        >
          <Typography fontSize={"22px"}>Change Period</Typography>
          <IconButton onClick={handleClose} color="inherit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <form onSubmit={formik.handleSubmit}>
            <FxDatePicker
              label="Start Date"
              value={
                formik.values.startDate ? dayjs(formik.values.startDate) : null
              }
              onChange={(date) =>
                formik.setFieldValue("startDate", date?.format("YYYY-MM-DD"))
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.startDate && Boolean(formik.errors.startDate)
              }
              autoFocus
              helperText={
                formik.touched.startDate ? formik.errors.startDate : ""
              }
              inputRef={datePickerRef}
            />
            <FxDatePicker
              label="End Date"
              value={
                formik.values.endDate ? dayjs(formik.values.endDate) : null
              }
              onChange={(date) =>
                formik.setFieldValue("endDate", date?.format("YYYY-MM-DD"))
              }
              onBlur={formik.handleBlur}
              error={formik.touched.endDate && Boolean(formik.errors.endDate)}
              helperText={formik.touched.endDate ? formik.errors.endDate : ""}
            />
            <DialogActions>
              <Button
                type="submit"
                color="success"
                variant="contained"
                startIcon={<Check />}
                endIcon={btnLoading ? <CircularProgress size={15} /> : null}
                disabled={btnLoading}
              >
                Ok
              </Button>
              <Button
                onClick={handleClose}
                color="error"
                variant="contained"
                startIcon={<CloseIcon />}
              >
                Close
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
);

export default ChangePeriodDialog;

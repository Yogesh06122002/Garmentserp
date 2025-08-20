import React, { useEffect, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  Box,
  OutlinedInput,
  FormLabel,
  FormControl,
  IconButton,
  FormHelperText,
} from "@mui/material";
import updated from "../assets/images/updateImg.jpg";
import deleted from "../assets/images/deleted.svg";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import * as Yup from "yup";
import { useFormik } from "formik";
import useEnterKeyNavigation from "./useEnterKeyNavigation";

interface EditDeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isEdit: boolean;
  question: string;
  headerTitle: string;
}

const validationSchema = Yup.object({
  reason: Yup.string().required("Reason is Required.!").min(2).max(100),
});

const EditDeleteConfirmDialog: React.FC<EditDeleteConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isEdit,
  question,
  headerTitle,
}) => {
  const handleEnterKeyNavigation = useEnterKeyNavigation(); //Change Add for handleEnterKey

  const handleClose = (
    _event: React.MouseEvent<HTMLButtonElement>,
    reason: string = ""
  ) => {
    if (reason !== "backdropClick") {
      formik.setFieldValue("reason", "");
      onClose();
    }
  };

  const formik = useFormik({
    initialValues: { reason: "" },
    validationSchema,
    onSubmit: (values) => {
      onConfirm(values.reason);

      formik.setFieldValue("reason", "");
      onClose();
    },
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle
        sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
      >
        <Typography fontSize={"22px"}> {headerTitle}</Typography>
        <IconButton onClick={handleClose} color="inherit">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box display="flex" justifyContent="center">
          <img
            src={isEdit ? updated : deleted}
            alt={isEdit ? "Update Icon" : "Delete Icon"}
            style={{ width: 150, height: 120 }}
          />
        </Box>
        <Typography textAlign={"center"} my={2}>
          {question}
        </Typography>
        <form
          onSubmit={formik.handleSubmit}
          onKeyDown={handleEnterKeyNavigation}
        >
          <FormControl fullWidth>
            <FormLabel>Reason</FormLabel>
            <OutlinedInput
              placeholder="Enter the Reason"
              name="reason"
              value={formik.values.reason}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              inputRef={inputRef}
            />
            {formik.errors.reason && formik.touched.reason && (
              <FormHelperText error>{formik.errors.reason}</FormHelperText>
            )}
          </FormControl>
          <DialogActions>
            <Button
              type="submit"
              color="success"
              variant="contained"
              startIcon={<CheckIcon />}
            >
              Confirm
            </Button>
            <Button
              onClick={handleClose}
              color="error"
              variant="contained"
              startIcon={<CloseIcon />}
            >
              Cancel
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDeleteConfirmDialog;

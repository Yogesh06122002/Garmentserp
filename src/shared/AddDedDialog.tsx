/* eslint-disable react-hooks/exhaustive-deps */
import {
  Dialog,
  DialogTitle,
  Typography,
  IconButton,
  Divider,
  DialogContent,
  FormControl,
  FormLabel,
  OutlinedInput,
  FormHelperText,
  DialogActions,
  Button,
} from "@mui/material";
import { useFormik } from "formik";
import React, { useEffect } from "react";
import * as Yup from "yup";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { IAddDed, Round } from "./shared.models";
import { AccLedgerDropdown } from "../StatutoryMasters/AccLedger/AccLedgerDropdown";

interface AddDedDialogProps {
  open: boolean;
  grossAmount: number;
  data?: IAddDed;
  onClose?: () => void;
  onSubmit: (data: IAddDed) => void;
  selectedNames?: string[];
  newAddDed?: boolean;
}

export const AddExpenseDialog: React.FC<AddDedDialogProps> = ({
  open,
  grossAmount,
  data,
  onClose,
  onSubmit,
  selectedNames,
  newAddDed,
}) => {
  const initialValues: IAddDed = {
    slNo: 1,
    addDedName: "",
    isPercentage: false,
    flg: "",
    calcMethod: "",
    value: 0,
    amount: 0,
  };

  const addDedForm = useFormik<IAddDed>({
    initialValues: initialValues,
    validationSchema: Yup.object({
      addDedName: Yup.string()
        .required("Name is required")
        .min(2, "Name must be at least 2 characters"),
      value: Yup.number()
        .min(-100, "Value must be min -100%")
        .max(100, "Value must be max 100%"),
      amount: Yup.number().required("Amount is required"),
    }),
    onSubmit: (value) => {
      onSubmit(value);
    },
  });

  useEffect(() => {
    if (data) {
      addDedForm.setValues(data);
    }
  }, [data]);

  return (
    <Dialog
      maxWidth="sm"
      open={open}
      onClose={onClose}
      aria-labelledby="dialog-title"
    >
      <DialogTitle
        sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
      >
        <Typography fontSize="22px">Add Expense</Typography>
        <IconButton onClick={onClose} color="inherit">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <form onSubmit={addDedForm.handleSubmit}>
        <DialogContent sx={{ overflow: "hidden" }}>
          <AccLedgerDropdown
            label="Add / Ded"
            value={addDedForm.values.accLedgerID}
            onChange={(_, value) => {
              addDedForm.setFieldValue("addDedName", value?.name);
            }}
            excludeNames={selectedNames}
            newAddDed={newAddDed}
          />
          <FormControl fullWidth>
            <FormLabel>Perc (%)</FormLabel>
            <OutlinedInput
              fullWidth
              type="number"
              value={addDedForm.values.value}
              slotProps={{
                input: {
                  min: -100.0,
                  max: 100.0,
                  step: 0.01,
                },
              }}
              onChange={(e) => {
                const percentage = Number(e.target.value);
                addDedForm.setFieldValue("isPercentage", percentage !== 0);
                addDedForm.setFieldValue("value", e.target.value);

                let amount = (grossAmount * percentage) / 100;

                if (data?.roundingMethod === "Normal Rounding") {
                  amount = Math.round(amount);
                } else if (data?.roundingMethod === "Upward Rounding") {
                  amount = Math.ceil(amount);
                } else if (data?.roundingMethod === "Downward Rounding") {
                  amount = Math.floor(amount);
                } else {
                  amount = Round(amount, 2);
                }

                addDedForm.setFieldValue("amount", amount);
              }}
              onBlur={addDedForm.handleBlur}
              error={
                addDedForm.touched.value && Boolean(addDedForm.errors.value)
              }
            />
            {addDedForm.touched.value && addDedForm.errors.value && (
              <FormHelperText error>{addDedForm.errors?.value}</FormHelperText>
            )}
          </FormControl>
          <FormControl
            fullWidth
            disabled={Number(addDedForm.values.value) !== 0}
          >
            <FormLabel>Amount</FormLabel>
            <OutlinedInput
              fullWidth
              name="amount"
              type="number"
              value={addDedForm.values.amount}
              onChange={addDedForm.handleChange}
              onBlur={addDedForm.handleBlur}
              error={
                addDedForm.touched.amount && Boolean(addDedForm.errors.amount)
              }
            />
            {addDedForm.touched.amount && addDedForm.errors.amount && (
              <FormHelperText error>{addDedForm.errors.amount}</FormHelperText>
            )}
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button
            type="submit"
            variant="contained"
            color="success"
            startIcon={<AddIcon />}
          >
            Add
          </Button>
          <Button
            onClick={onClose}
            variant="contained"
            color="error"
            startIcon={<CloseIcon />}
          >
            Close
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

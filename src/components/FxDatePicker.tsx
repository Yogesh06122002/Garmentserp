import React from "react";
import { FormControl, FormLabel } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";

interface IDatePickerProps {
  value?: Dayjs | null;
  label?: string;
  error?: boolean;
  disabled?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  onChange?: (date: Dayjs | null) => void;
  onBlur?: (
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  minDate?: Dayjs;
  maxDate?: Dayjs;
}

export const FxDatePicker: React.FC<IDatePickerProps> = React.memo(
  ({
    value,
    label,
    error,
    disabled,
    helperText,
    autoFocus,
    onChange,
    inputRef,
    onBlur,
    minDate,
    maxDate,
  }) => {
    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <FormControl fullWidth error={error}>
          {label && <FormLabel>{label}</FormLabel>}
          <DatePicker
            format="DD/MM/YYYY"
            value={value}
            disabled={disabled}
            minDate={minDate}
            maxDate={maxDate}
            onChange={(date) => onChange?.(date)}
            slotProps={{
              openPickerButton: {
                tabIndex: -1,
              },
              textField: {
                autoFocus,
                error,
                onBlur,
                size: "small",
                helperText,
                inputRef: inputRef
              },
            }}
          />
        </FormControl>
      </LocalizationProvider>
    );
  }
);

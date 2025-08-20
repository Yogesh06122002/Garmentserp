import React, { useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../layout/Store";
import { setCurrentDate } from "../layout/Store/GlobalDateSlice";
import dayjs, { Dayjs } from "dayjs";
import { FxDatePicker } from "../components/FxDatePicker";

interface TransactionDateProps {
  onChange: (date: Dayjs | null) => void;
  error?: boolean;
  helperText?: string;
  label?: string;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  value: string | null | Dayjs;
  editMode?: boolean;
}

const TransactionDate: React.FC<TransactionDateProps> = React.memo(
  ({
    onChange,
    error,
    helperText,
    label = "Transaction Date",
    setFieldValue,
    fieldName,
    value,
    editMode,
  }) => {
    const {
      currentDate: reduxDate,
      startDate,
      endDate,
    } = useSelector((state: RootState) => state.date);
    const dispatch = useDispatch();

    const selectedDate = reduxDate ? dayjs(reduxDate) : null;

    const handleChange = (newValue: Dayjs | null) => {
      const formatted = newValue?.format("YYYY-MM-DD") || null;
      if (!editMode) {
        dispatch(setCurrentDate(formatted));
        setFieldValue(fieldName, formatted);
        onChange?.(newValue);
      } else {
        setFieldValue(fieldName, formatted);
        onChange?.(newValue);
      }
    };

    const syncReduxDate = useCallback(() => {
      if (reduxDate && reduxDate !== value) {
        setFieldValue(fieldName, reduxDate);
      }
    }, []);

    useEffect(() => {
      if (!editMode) {
        syncReduxDate();
      }
    }, [syncReduxDate]);

    return (
      <FxDatePicker
        label={label}
        value={editMode ? dayjs(value) : selectedDate}
        onChange={handleChange}
        error={error}
        helperText={helperText}
        minDate={startDate ? dayjs(startDate) : undefined}
        maxDate={endDate ? dayjs(endDate) : undefined}
      />
    );
  }
);

export default React.memo(TransactionDate);

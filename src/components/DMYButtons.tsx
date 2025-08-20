import { useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormLabel,
  IconButton,
  MenuItem,
  Select,
} from "@mui/material";
import dayjs, { Dayjs } from "dayjs";
import CloseIcon from "@mui/icons-material/Close";

interface DMYButtonsProps {
  setFromDate: (date: Dayjs | null) => void;
  setToDate: (date: Dayjs | null) => void;
  getData: (fromDt: string, toDt: string) => void;
}

const DMYButtons: React.FC<DMYButtonsProps> = ({
  setFromDate,
  setToDate,
  getData,
}) => {
  const currentMonth = dayjs().month();

  const getFiscalQuarter = (month: number): number => {
    if (month >= 3 && month <= 5) return 1;
    if (month >= 6 && month <= 8) return 2;
    if (month >= 9 && month <= 11) return 3;
    return 4;
  };
  const fiscalMonthOrder = Array.from({ length: 12 }, (_, i) => (i + 3) % 12);

  const [monthDialogOpen, setMonthDialogOpen] = useState(false);
  const [quarterDialogOpen, setQuarterDialogOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedQuarter, setSelectedQuarter] = useState<number>(
    getFiscalQuarter(currentMonth)
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = (
    _event: React.MouseEvent<HTMLButtonElement>,
    reason: string = ""
  ) => {
    if (reason !== "backdropClick") {
      setMonthDialogOpen(false);
      setQuarterDialogOpen(false);
    }
  };

  const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
  const minDate = sessionData.booksBeginsFrom
    ? dayjs(sessionData.booksBeginsFrom)
    : null;
  const maxDate = dayjs();

  const handleDateChange = (type: string) => {
    const today = dayjs();
    let fromDt = today;
    let toDt = today;

    switch (type) {
      case "T":
        fromDt = today;
        break;
      case "W":
        fromDt = today.subtract(7, "day");
        break;
      case "M":
        setMonthDialogOpen(true);
        return;
      case "Q":
        setQuarterDialogOpen(true);
        return;
      case "Y": {
        const year = today.month() < 3 ? today.year() - 1 : today.year();
        fromDt = dayjs(`${year}-04-01`);
        toDt = dayjs(`${year + 1}-03-31`);
        break;
      }
      default:
        break;
    }
    setFromDate(fromDt);
    setToDate(toDt);
    getData(fromDt.format("YYYY-MM-DD"), toDt.format("YYYY-MM-DD"));
  };

  const getColor = (type: string) => {
    switch (type) {
      case "T":
        return "primary";
      case "W":
        return "success";
      case "M":
        return "warning";
      case "Q":
        return "secondary";
      case "Y":
        return "error";
      default:
        return "inherit";
    }
  };

  const handleQuarterConfirm = () => {
    let fromDt, toDt;
    const today = dayjs();
    const financialYear = today.month() < 3 ? today.year() - 1 : today.year();

    switch (selectedQuarter) {
      case 1:
        fromDt = dayjs(`${financialYear}-04-01`);
        toDt = dayjs(`${financialYear}-06-30`);
        break;
      case 2:
        fromDt = dayjs(`${financialYear}-07-01`);
        toDt = dayjs(`${financialYear}-09-30`);
        break;
      case 3:
        fromDt = dayjs(`${financialYear}-10-01`);
        toDt = dayjs(`${financialYear}-12-31`);
        break;
      case 4:
        fromDt = dayjs(`${financialYear + 1}-01-01`);
        toDt = dayjs(`${financialYear + 1}-03-31`);
        break;
      default:
        return;
    }

    setFromDate(fromDt);
    setToDate(toDt);
    getData(fromDt.format("YYYY-MM-DD"), toDt.format("YYYY-MM-DD"));
    setQuarterDialogOpen(false);
  };

  const handleMonthConfirm = () => {
    if (!minDate || !maxDate) return;

    const month = selectedMonth + 1;
    const fromYear = minDate.year();
    const toYear = maxDate.year();

    const year = month < 4 ? toYear : fromYear;

    const fromDt = dayjs(`${year}-${month}-01`);
    const toDt = fromDt.endOf("month");

    setFromDate(fromDt);
    setToDate(toDt);
    getData(fromDt.format("YYYY-MM-DD"), toDt.format("YYYY-MM-DD"));

    setMonthDialogOpen(false);
  };

  return (
    <>
      <Box display={"flex"} sx={{ m: "auto", mt: 6 }} gap={1}>
        {["T", "W", "M", "Q", "Y"].map((btn) => (
          <Button
            key={btn}
            variant="contained"
            color={getColor(btn)}
            sx={{
              width: "30px",
              height: "30px",
              minWidth: "30px",
              borderRadius: "50%",
              fontSize: "14px",
              textAlign: "center",
              padding: 0,
            }}
            onClick={() => handleDateChange(btn)}
          >
            {btn}
          </Button>
        ))}
      </Box>
      <Dialog open={monthDialogOpen} onClose={handleClose}>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          Select a Month
          <IconButton onClick={handleClose} color="inherit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ overflow: "hidden", width: "300px" }}>
          <FormControl fullWidth>
            <FormLabel>Month</FormLabel>
            <Select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value as number);
              }}
              inputRef={inputRef}
              autoFocus
            >
              {fiscalMonthOrder.map((monthIndex) => (
                <MenuItem key={monthIndex} value={monthIndex}>
                  {dayjs().month(monthIndex).format("MMMM")}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleMonthConfirm}
            variant="contained"
            color="success"
          >
            Confirm
          </Button>
          <Button onClick={handleClose} variant="contained" color="error">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Quarter Picker Dialog */}
      <Dialog open={quarterDialogOpen} onClose={handleClose}>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          Select a Quarter
          <IconButton onClick={handleClose} color="inherit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ overflow: "hidden", width: "300px" }}>
          <FormControl fullWidth>
            <FormLabel>Quarter</FormLabel>
            <Select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(e.target.value as number)}
              inputRef={inputRef}
              autoFocus
            >
              <MenuItem value={1}>Q1 (Apr - Jun)</MenuItem>
              <MenuItem value={2}>Q2 (Jul - Sep)</MenuItem>
              <MenuItem value={3}>Q3 (Oct - Dec)</MenuItem>
              <MenuItem value={4}>Q4 (Jan - Mar)</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleQuarterConfirm}
            variant="contained"
            color="success"
          >
            Confirm
          </Button>
          <Button onClick={handleClose} variant="contained" color="error">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DMYButtons;

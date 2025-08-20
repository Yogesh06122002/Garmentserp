import React, { useRef, useState } from "react";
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
import { FxDatePicker } from "../components/FxDatePicker";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./Store";
import { setCurrentDate } from "./Store/GlobalDateSlice";
import useEnterKeyNavigation from "../components/useEnterKeyNavigation";

interface ChangeDateDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChangeDateDialog: React.FC<ChangeDateDialogProps> = React.memo(
  ({ isOpen, onClose }) => {
    const [btnLoading, setBtnLoading] = useState(false);
    const datePickerRef = useRef<HTMLInputElement>(null);

    const dispatch = useDispatch();
    const date = useSelector((state: RootState) => state.date.currentDate);

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        onClose();
      }
    };

    const handleOkClick = async () => {
      setBtnLoading(true);
      try {
        await new Promise((res) => setTimeout(res, 1000));
        onClose();
      } finally {
        setBtnLoading(false);
      }
    };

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
          <Typography fontSize={"22px"}>Change Date</Typography>
          <IconButton onClick={handleClose} color="inherit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <FxDatePicker
            autoFocus
            inputRef={datePickerRef}
            label="Change Date"
            onChange={(date) => {
              dispatch(setCurrentDate(date ? date.format("YYYY-MM-DD") : null));
            }}
            value={dayjs(date)}
          />
          <DialogActions>
            <Button
              color="success"
              variant="contained"
              startIcon={<Check />}
              endIcon={btnLoading ? <CircularProgress size={15} /> : null}
              onClick={handleOkClick}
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
        </DialogContent>
      </Dialog>
    );
  }
);

export default ChangeDateDialog;

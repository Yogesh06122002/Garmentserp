import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import useEnterKeyNavigation from "./useEnterKeyNavigation";
import { VoucherConfigChangeDropdown } from "../masters/VoucherSetup/VoucherConfigChangeDropdown";

interface ChangeVoucherDialogProps {
  open: boolean;
  onClose: () => void;
  onOk: (voucherConfigID: number) => void;
  under?: string;
}

const ChangeVoucherDialog: React.FC<ChangeVoucherDialogProps> = React.memo(
  ({ open, onClose, onOk, under }) => {
    const [voucherConfigID, setvoucherConfigID] = useState<number>(0);
    const handleKeyDown = useEnterKeyNavigation();

    const handleClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        onClose();
      }
    };

    const inputRef = useRef<HTMLInputElement>(null);

    const handleConfirm = () => {
      if (voucherConfigID > 0) {
        onOk(voucherConfigID);
        onClose();
      } else {
        console.warn("No voucher selected");
      }
    };

    return (
      <Dialog
        open={open}
        onClose={handleClose}
        onKeyDown={handleKeyDown}
        TransitionProps={{
          onEntered: () => {
            inputRef.current?.focus();
          },
        }}
      >
        <DialogTitle
          sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
        >
          <Typography fontSize={"22px"}>Change Voucher</Typography>
          <IconButton onClick={handleClose} color="inherit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ minWidth: 400 }}>
          <VoucherConfigChangeDropdown
            label="Voucher"
            value={voucherConfigID}
            onChange={(_, value) => {
              if (value) {
                setvoucherConfigID(value?.id);
              } else {
                setvoucherConfigID(0);
              }
            }}
            autoFocus
            ref={inputRef}
            under={under!}
          />
          <DialogActions>
            <Button
              onClick={handleConfirm}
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
        </DialogContent>
      </Dialog>
    );
  }
);

export default ChangeVoucherDialog;

/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  ReactNode,
  FC,
  useRef,
  useEffect,
} from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Alert,
  Divider,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
type MessageType = "success" | "info" | "error" | "warning";

interface MessageBoxContextProps {
  showMessageBox: (
    title: string,
    content: string,
    type?: MessageType,
    onOk?: () => void
  ) => void;
}

const MessageBoxContext = createContext<MessageBoxContextProps | undefined>(
  undefined
);

export const MessageBoxProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<MessageType>("info");
  const [onOkCallback, setOnOkCallback] = useState<(() => void) | undefined>();
  const okButtonRef = useRef<HTMLButtonElement>(null);

  const showMessageBox = (
    title: string,
    content: string,
    type: MessageType = "info",
    onOk?: () => void
  ) => {
    setTitle(title);
    setContent(content);
    setType(type);
    setOpen(true);
    setOnOkCallback(() => onOk);
  };

  const handleClose = (_event?: object, reason?: string) => {
    if (reason !== "backdropClick") {
      setOpen(false);
    }
  };

  const handleOk = () => {
    handleClose();
    if (onOkCallback) {
      onOkCallback();
    }
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        okButtonRef.current?.focus();
      });
      return () => clearTimeout(timer);
    }
  }, [open]);

  const getSeverity = () => type;

  return (
    <MessageBoxContext.Provider value={{ showMessageBox }}>
      {children}
      <Dialog open={open} onClose={handleClose} disableAutoFocus>
        <DialogTitle>
          {title}
          <IconButton
            aria-label="close"
            onClick={handleOk}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ fontSize: "20px" }}>
          <Alert
            severity={getSeverity()}
            sx={{
              border: "none",
              fontSize: "16px",
              whiteSpace: "pre-line"
            }}
          >
            {}
            {content}
          </Alert>
        </DialogContent>
        <Divider />
        <DialogActions>
          <Button ref={okButtonRef} onClick={handleOk} variant="contained">
            Ok
          </Button>
        </DialogActions>
      </Dialog>
    </MessageBoxContext.Provider>
  );
};

export const useMessageBox = (): MessageBoxContextProps => {
  const context = useContext(MessageBoxContext);
  if (!context) {
    throw new Error("useMessageBox must be used within a MessageBoxProvider");
  }
  return context;
};

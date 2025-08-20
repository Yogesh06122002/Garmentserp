import { createContext, useContext, useState, FC, ReactNode } from "react";
import { Snackbar, Alert } from "@mui/material";

export type MessageType = "success" | "error" | "warning" | "info";

interface SnackBarContextProps {
  showAlert: (message: string, type?: MessageType) => void;
}

const SnackBarContext = createContext<SnackBarContextProps | undefined>(
  undefined
);

interface SnackBarProviderProps {
  children: ReactNode;
}

export const SnackBarProvider: FC<SnackBarProviderProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<MessageType>("info");

  const showAlert = (message: string, type: MessageType = "info") => {
    setMessage(message);
    setType(type);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <SnackBarContext.Provider value={{ showAlert }}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert onClose={handleClose} severity={type} variant="filled">
          {message}
        </Alert>
      </Snackbar>
    </SnackBarContext.Provider>
  );
};

export const useSnackBar = (): SnackBarContextProps => {
  const context = useContext(SnackBarContext);
  if (!context) {
    throw new Error("useSnackBar must be used within a SnackBarProvider");
  }
  return context;
};

import {
  FormControl,
  FormHelperText,
  FormLabel,
  OutlinedInput,
  OutlinedInputProps,
  InputAdornment,
  Divider,
  IconButton,
} from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState } from "react";

interface FxOutlinedInputProps extends OutlinedInputProps {
  label?: string;
  helperText?: string;
}

export const FxPasswordInput = ({
  label,
  helperText,
  ...outlinedInputProps
}: FxOutlinedInputProps) => {
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };
  return (
    <FormControl fullWidth error={outlinedInputProps.error}>
      {label && <FormLabel>{label}</FormLabel>}
      <OutlinedInput
        {...outlinedInputProps}
        type={showPassword ? "text" : "password"}
        startAdornment={
          <InputAdornment
            position="start"
            disablePointerEvents
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <LockIcon />
            <Divider
              orientation="vertical"
              flexItem
              sx={{ height: "24px", mx: 1, bgcolor: "divider" }}
            />
          </InputAdornment>
        }
        endAdornment={
          <InputAdornment
            position="end"
            sx={{
              display: "flex",
              alignItems: "center",
            }}
          >
            <Divider
              orientation="vertical"
              flexItem
              sx={{ height: "24px", mx: 1, m: "auto", bgcolor: "divider" }}
            />
            <IconButton edge="end" onClick={togglePasswordVisibility}>
              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          </InputAdornment>
        }
      />
      {helperText && (
        <FormHelperText sx={{ color: "error.main" }}>
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};

import {
  Autocomplete,
  Avatar,
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormLabel,
  IconButton,
  SxProps,
  TextField,
  TextFieldVariants,
  Typography,
} from "@mui/material";
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Close } from "@mui/icons-material";
import { Theme } from "@emotion/react";
import { deepOrange } from "@mui/material/colors";
import { IDropdownWithHSNOptions } from "../../shared/shared.models";
import { ItemHsnService } from "./ItemHsnService";

interface IAccHSNDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number;
  dataSource?: IDropdownWithHSNOptions[];
  variant?: TextFieldVariants;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(
    event: React.SyntheticEvent,
    value: IDropdownWithHSNOptions | null
  ): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  disabled?: boolean;
  includeID?: number;
  inputRef?: React.Ref<HTMLInputElement>;
}

const AccHSNDropdownComp = React.forwardRef<
  HTMLInputElement,
  IAccHSNDropdownProps
>(
  (
    {
      showLabel,
      sx,
      label,
      value,
      dataSource,
      variant,
      error,
      helperText,
      autoFocus,
      onChange,
      onBlur,
      disabled,
      includeID,
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [items, setItems] = useState<IDropdownWithHSNOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchItems = useCallback(() => {
      setLoading(true);
      ItemHsnService.accHSNMapDropdown(includeID)
        .then((response) => {
          setItems(response.data);
        })
        .catch((reason) => console.error(reason))
        .finally(() => setLoading(false));
    }, [includeID]);

    const handleDialogClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setDialogOpen(false);
      }
      setTimeout(() => {
        internalRef.current?.focus();
      }, 0);
      fetchItems();
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchItems();
      } else {
        setItems(dataSource);
      }
    }, [dataSource, fetchItems]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        event.stopPropagation();
        setDialogOpen(true);
      }
    };

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label ?? "Acc HSN"}</FormLabel>}
          <Autocomplete
            options={items}
            getOptionLabel={(option) => option.name || ""}
            value={items.find((c) => c.id === value) || null}
            onChange={(_event, val) => onChange?.(_event, val)}
            openOnFocus
            onBlur={(_event) => onBlur?.(_event)}
            disabled={disabled}
            clearOnEscape
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                inputRef={internalRef}
                placeholder="Select the Acc HSN"
                autoFocus={autoFocus}
                autoComplete="off"
                error={error}
                onKeyDown={handleKeyPress}
                helperText={helperText}
                slotProps={{
                  input: {
                    ...params.InputProps,
                    sx: {
                      "& :focus": {
                        backgroundColor: "moccasin",
                      },
                    },
                    endAdornment: (
                      <React.Fragment>
                        {loading ? <CircularProgress size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </React.Fragment>
                    ),
                  },
                }}
              />
            )}
          />
        </FormControl>
        <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="md">
          <DialogTitle
            sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
          >
            <Box display={"flex"} gap={2}>
              <Avatar sx={{ bgcolor: deepOrange[500] }}>AH</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "Acc HSN Edit" : "Acc HSN Add"}
              </Typography>
            </Box>
            <IconButton
              onClick={(event) => handleDialogClose(event)}
              color="inherit"
            >
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent></DialogContent>
        </Dialog>
      </React.Fragment>
    );
  }
);

export const AccHSNDropdown = React.memo(AccHSNDropdownComp);

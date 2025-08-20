import {
  Autocomplete,
  Avatar,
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
  Theme,
  Typography,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { Close } from "@mui/icons-material";
import { IDropdownOptions } from "../../shared/shared.models";
import { CityService } from "./CityService";
import { deepOrange } from "@mui/material/colors";

interface ICityDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number | string;
  dataSource?: IDropdownOptions[];
  variant?: TextFieldVariants;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IDropdownOptions | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  inputRef?: React.Ref<HTMLInputElement>;
  disabled?: boolean;
  includeID?: number;
}
export const CityDropdown: React.FC<ICityDropdownProps> = React.memo(
  ({
    showLabel,
    value,
    dataSource,
    variant,
    error,
    helperText,
    autoFocus,
    onChange,
    onBlur,
    inputRef,
    disabled,
    includeID,
  }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [citys, setCitys] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);

    const fetchTransports = useCallback(() => {
      setLoading(true);
      CityService.getDropdown(includeID)
        .then((response) => {
          setCitys(response.data);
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
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchTransports();
      } else {
        setCitys(dataSource);
      }
    }, [dataSource, fetchTransports]);

    return (
      <React.Fragment>
        <FormControl fullWidth>
          {showLabel && <FormLabel>City</FormLabel>}
          <Autocomplete
            freeSolo
            options={citys}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name || ""
            }
            value={
              typeof value === "string"
                ? { id: -1, name: value }
                : citys.find((s) => s.id === value) || null
            }
            onChange={(_event, newValue) => {
              if (typeof newValue === "string") {
                onChange?.(_event, { id: -1, name: newValue });
              } else {
                onChange?.(_event, newValue);
              }
            }}
            onBlur={(_event) => onBlur?.(_event)}
            disabled={disabled}
            clearOnEscape
            openOnFocus
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                placeholder="Select the City"
                autoFocus={autoFocus}
                autoComplete="off"
                error={error}
                inputRef={inputRef}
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
          ></Autocomplete>
        </FormControl>
        <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm">
          <DialogTitle
            sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
          >
            <Avatar sx={{ bgcolor: deepOrange[500] }}>CM</Avatar>
            <Typography fontSize={"22px"}>
              {value ? "City Edit" : "City Add"}
            </Typography>
            <IconButton onClick={handleDialogClose} color="inherit">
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

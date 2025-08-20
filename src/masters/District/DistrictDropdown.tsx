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
  Tooltip,
  Typography,
} from "@mui/material";
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Add, Close, Edit, Refresh } from "@mui/icons-material";
import { IDropdownOptions } from "../../shared/shared.models";
import { districtService } from "./DistrictService";
import { Theme } from "@emotion/react";
import { DistrictForm } from "./DistrictForm";
import { deepOrange } from "@mui/material/colors";

interface IDistrictDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number;
  dataSource?: IDropdownOptions[];
  variant?: TextFieldVariants;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IDropdownOptions | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  disabled?: boolean;
  stateID?: number;
  inputRef?: React.Ref<HTMLInputElement>;
}

const DistrictDropdownComp = React.forwardRef<
  HTMLInputElement,
  IDistrictDropdownProps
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
      stateID,
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [districts, setDistricts] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchDistricts = useCallback(() => {
      setLoading(true);
      districtService
        .getDropdownData(stateID)
        .then((response) => {
          setDistricts(response.data);
        })
        .catch((reason) => console.error(reason))
        .finally(() => setLoading(false));
    }, [stateID]);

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
      fetchDistricts();
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchDistricts();
      } else {
        setDistricts(dataSource);
      }
    }, [dataSource, fetchDistricts]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const isAltC = event.altKey && event.key.toLowerCase() === "c";
      if (isAltC) {
        event.preventDefault();
        event.stopPropagation();
        setDialogOpen(true);
      }
    };

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label ? label : "District"}</FormLabel>}
          <Autocomplete
            options={districts}
            getOptionLabel={(option) => option.name || ""}
            value={districts.find((s) => s.id === value) || null}
            onChange={(_event, value) => {
              onChange?.(_event, value);
            }}
            onBlur={(_event) => onBlur?.(_event)}
            disabled={disabled}
            clearOnEscape
            openOnFocus
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                inputRef={internalRef}
                placeholder="Select the District"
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
                    startAdornment: (
                      <React.Fragment>
                        <Tooltip
                          title={
                            value
                              ? "Click to Edit [Alt+C]"
                              : "Click to Add [Alt+C]"
                          }
                        >
                          <IconButton
                            size="small"
                            disabled={loading || disabled}
                            onClick={() => setDialogOpen(true)}
                            tabIndex={-1}
                            sx={{ p: 0 }}
                          >
                            {value ? (
                              <Edit fontSize="small" />
                            ) : (
                              <Add fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                        {dataSource === null ||
                          (dataSource === undefined && (
                            <IconButton
                              sx={{ p: 0 }}
                              size="small"
                              disabled={loading || disabled}
                              onClick={fetchDistricts}
                              tabIndex={-1}
                            >
                              <Refresh fontSize="small" />
                            </IconButton>
                          ))}

                        {params.InputProps.startAdornment}
                      </React.Fragment>
                    ),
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
        <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="md">
          <DialogTitle
            sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
          >
            <Box display={"flex"} gap={2}>
              <Avatar sx={{ bgcolor: deepOrange[500] }}>DT</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "District Edit" : "District Add"}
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
          <DialogContent>
            <DistrictForm
              isDialogMode={true}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              id={value}
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchDistricts();
                setTimeout(() => {
                  internalRef?.current?.focus();
                }, 0);
              }}
            />
          </DialogContent>
        </Dialog>
      </React.Fragment>
    );
  }
);

export const DistrictDropdown = React.memo(DistrictDropdownComp);

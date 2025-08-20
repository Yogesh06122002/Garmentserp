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
  Theme,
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
import { HSNService, IHSNDropdown } from "./HsnService";
import { HSNForm } from "./HSNForm";
import { deepOrange } from "@mui/material/colors";
import dayjs from "dayjs";

interface IHSNDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number;
  dataSource?: IHSNDropdown[];
  variant?: TextFieldVariants;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IHSNDropdown | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  disabled?: boolean;
}
const HSNDropdownCompt = React.forwardRef<HTMLInputElement, IHSNDropdownProps>(
  (
    {
      showLabel,
      value,
      dataSource,
      variant,
      error,
      helperText,
      autoFocus,
      onChange,
      onBlur,
      disabled,
      label,
      sx,
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [hsns, setHsns] = useState<IHSNDropdown[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchTransports = useCallback(() => {
      setLoading(true);
      HSNService.getDropdown(dayjs().format("YYYY-MM-DD"))
        .then((response) => {
          setHsns(response.data);
        })
        .catch((reason) => console.error(reason))
        .finally(() => setLoading(false));
    }, []);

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
      fetchTransports();
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchTransports();
      } else {
        setHsns(dataSource);
      }
    }, [dataSource, fetchTransports]);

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
          {showLabel && <FormLabel>{label ? label : "SAC"}</FormLabel>}
          <Autocomplete
            options={hsns}
            getOptionLabel={(option) => option.hsnCode || ""}
            value={hsns.find((s) => s.hsnId === value) || null}
            onChange={(_event, value) => {
              onChange?.(_event, value);
            }}
            onBlur={(_event) => onBlur?.(_event)}
            openOnFocus
            clearOnEscape
            disabled={disabled}
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                placeholder={label ? `Select the ${label}` : "Select the HSN"}
                autoFocus={autoFocus}
                autoComplete="off"
                error={error}
                inputRef={internalRef}
                helperText={helperText}
                onKeyDown={handleKeyPress}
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
                              ? "Click to Edit[Alt+C]"
                              : "Click to Add[Alt+C]"
                          }
                        >
                          <IconButton
                            size="small"
                            disabled={loading}
                            onClick={() => setDialogOpen(true)}
                            tabIndex={-1}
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
                              size="small"
                              disabled={loading}
                              onClick={fetchTransports}
                              tabIndex={-1}
                              sx={{ p: 0 }}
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
        <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm">
          <DialogTitle
            sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
          >
            <Box display={"flex"} gap={2}>
              <Avatar sx={{ bgcolor: deepOrange[500] }}>HM</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "HSN Edit" : "HSN Add"}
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
            <HSNForm
              isDialogMode={true}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              id={value}
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchTransports();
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
export const HSNDropdown = React.memo(HSNDropdownCompt);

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
import { AccLedgerService } from "./AccLedgerService";
import { Theme } from "@emotion/react";
import { AccLedgerForm } from "./AccLedgerForm";
import { deepOrange } from "@mui/material/colors";

interface IAccLedgerDropdownProps {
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
  includeID?: number;
  inputRef?: React.Ref<HTMLInputElement>;
  excludeNames?: string[];
  newAddDed?: boolean;
}

const AccLedgerDropdownComp = React.forwardRef<
  HTMLInputElement,
  IAccLedgerDropdownProps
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
      excludeNames,
      newAddDed,
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [accLedgers, setAccLedgers] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchAccLedgers = useCallback(() => {
      setLoading(true);
      AccLedgerService.getAccLedgerDropdown(includeID)
        .then((response) => {
          if (excludeNames && newAddDed) {
            const data = response.data.filter(
              (x) => !excludeNames.includes(x.name)
            );
            setAccLedgers(data);
          } else {
            setAccLedgers(response.data);
          }
        })
        .catch((reason) => console.error(reason))
        .finally(() => setLoading(false));
    }, [includeID, excludeNames, newAddDed]);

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
      fetchAccLedgers();
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchAccLedgers();
      } else {
        setAccLedgers(dataSource);
      }
    }, [dataSource, fetchAccLedgers]);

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
          {showLabel && <FormLabel>{label ? label : "Acc Ledger"}</FormLabel>}
          <Autocomplete
            options={accLedgers}
            getOptionLabel={(option) => option.name || ""}
            value={accLedgers.find((c) => c.id === value) || null}
            onChange={(_event, value) => {
              onChange?.(_event, value);
            }}
            openOnFocus
            onBlur={(_event) => onBlur?.(_event)}
            disabled={disabled}
            clearOnEscape
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                inputRef={internalRef}
                placeholder="Select the Acc Ledger"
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
                              onClick={fetchAccLedgers}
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
              <Avatar sx={{ bgcolor: deepOrange[500] }}>AL</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "Acc Ledger Edit" : "Acc Ledger Add"}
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
            <AccLedgerForm
              isDialogMode={true}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              id={value}
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchAccLedgers();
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

export const AccLedgerDropdown = React.memo(AccLedgerDropdownComp);

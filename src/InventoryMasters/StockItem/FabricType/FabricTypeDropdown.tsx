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
import { FabricTypeService } from "./FabricTypeService";
import { Theme } from "@emotion/react";
import { FabricTypeForm } from "./FabricTypeForm";
import { deepOrange } from "@mui/material/colors";
import { IDropdownWithHSNOptions } from "../../../shared/shared.models";

interface IFabricTypeDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number;
  dataSource?: IDropdownWithHSNOptions[];
  variant?: TextFieldVariants;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IDropdownWithHSNOptions | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  disabled?: boolean;
  includeID?: number;
  inputRef?: React.Ref<HTMLInputElement>;
}

const FabricTypeDropdownComp = React.forwardRef<
  HTMLInputElement,
  IFabricTypeDropdownProps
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
      inputRef,
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [fabricTypes, setFabricTypes] = useState<IDropdownWithHSNOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchFabricTypes = useCallback(() => {
      setLoading(true);
      FabricTypeService.getDropdownData(includeID)
        .then((response) => {
          setFabricTypes(response.data);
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
      fetchFabricTypes();
    };

    useEffect(() => {
      if (inputRef) {
        internalRef.current?.focus();
      }
    }, [inputRef]);

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchFabricTypes();
      } else {
        setFabricTypes(dataSource);
      }
    }, [dataSource, fetchFabricTypes]);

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
          {showLabel && <FormLabel>{label ? label : "Fabric Type"}</FormLabel>}
          <Autocomplete
            options={fabricTypes}
            getOptionLabel={(option) => option.name || ""}
            value={fabricTypes.find((c) => c.id === value) || null}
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
                placeholder="Select the Fabric Type"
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
                              onClick={fetchFabricTypes}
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
              <Avatar sx={{ bgcolor: deepOrange[500] }}>FT</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "Fabric Type Edit" : "Fabric Type Add"}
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
            <FabricTypeForm
              isDialogMode={true}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              id={value}
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchFabricTypes();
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

export const FabricTypeDropdown = React.memo(FabricTypeDropdownComp);

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useImperativeHandle,
} from "react";
import {
  Autocomplete,
  TextField,
  IconButton,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  Divider,
  Avatar,
  Typography,
  Box,
  FormControl,
  FormLabel,
} from "@mui/material";
import { Add, Edit, Close, Refresh } from "@mui/icons-material";
import { deepOrange } from "@mui/material/colors";
import { SxProps, Theme } from "@mui/system";
import { SizeService } from "./SizeService";
import { SizeForm } from "./SizeForm";
import { IDropdownOptions } from "../../../shared/shared.models";

interface ISizeDropdownProps {
  showLabel?: boolean;
  label?: string;
  sx?: SxProps<Theme>;
  value?: number | IDropdownOptions[] | null;
  dataSource?: IDropdownOptions[];
  limitTags?: number;
  variant?: "standard" | "outlined" | "filled";
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(
    event: React.SyntheticEvent,
    value: IDropdownOptions | IDropdownOptions[] | null
  ): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  disabled?: boolean;
  includeID?: number;
  multiSelect?: boolean;
}

const SizeDropdownComp = React.forwardRef<
  HTMLInputElement,
  ISizeDropdownProps
>(
  (
    {
      showLabel,
      sx,
      label = "Size",
      value,
      dataSource,
      limitTags,
      variant = "outlined",
      error,
      helperText,
      autoFocus,
      onChange,
      onBlur,
      disabled,
      includeID,
      multiSelect,
    },
    ref
  ) => {
    const [loading, setLoading] = useState(false);
    const [sizes, setSizes] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchSizes = useCallback(() => {
      setLoading(true);
      SizeService.getDropdownData(includeID)
        .then((response) => setSizes(response.data))
        .catch(console.error)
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
      fetchSizes();
    };

    useEffect(() => {
      if (!dataSource) {
        fetchSizes();
      } else {
        setSizes(dataSource);
      }
    }, [dataSource, fetchSizes]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const isAltS = event.altKey && event.key.toLowerCase() === "s";
      if (isAltS) {
        event.preventDefault();
        event.stopPropagation();
        setDialogOpen(true);
      }
    };

    const resolvedValue = multiSelect
      ? sizes.filter((s) =>
          (value as IDropdownOptions[] | undefined)?.some((v) => v.id === s.id)
        )
      : sizes.find((opt) => opt.id === value) ?? null;

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label ? label : "Size"}</FormLabel>}
          <Autocomplete
            multiple={multiSelect}
            options={sizes}
            getOptionLabel={(option) => option.name || ""}
            value={resolvedValue}
            onChange={(_event, selected) => {
              if (multiSelect) {
                let updated = selected as IDropdownOptions[];

                if (limitTags && updated.length > limitTags) {
                  updated = updated.slice(0, limitTags);
                }

                onChange?.(_event, updated ?? []);
              } else {
                onChange?.(_event, selected);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && multiSelect) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            onBlur={onBlur}
            loading={loading}
            disabled={disabled}
            openOnFocus
            limitTags={limitTags}
            filterSelectedOptions={multiSelect}
            sx={sx}
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                placeholder={multiSelect ? "Select Sizes" : "Select Size"}
                autoFocus={autoFocus}
                error={error}
                inputRef={internalRef}
                helperText={helperText}
                onKeyDown={handleKeyPress}
                slotProps={{
                  input: {
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <Tooltip
                          title={value ? "Edit Size [Alt+S]" : "Add Size [Alt+S]"}
                        >
                          <IconButton
                            size="small"
                            disabled={loading || disabled}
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
                        {!dataSource && (
                          <Tooltip title="Refresh Sizes">
                            <IconButton
                              size="small"
                              disabled={loading || disabled}
                              onClick={fetchSizes}
                              tabIndex={-1}
                            >
                              <Refresh fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {params.InputProps.startAdornment}
                      </>
                    ),
                    endAdornment: (
                      <>
                        {loading && <CircularProgress size={20} />}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
          />
        </FormControl>
        <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="md">
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ bgcolor: deepOrange[500] }}>SZ</Avatar>
              <Typography fontSize="22px">
                {value ? "Edit Size" : "Add Size"}
              </Typography>
            </Box>
            <IconButton onClick={() => setDialogOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <SizeForm
              isDialogMode
              id={!multiSelect && typeof value === "number" ? value : undefined}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchSizes();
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

export const SizeDropdown = React.memo(SizeDropdownComp);

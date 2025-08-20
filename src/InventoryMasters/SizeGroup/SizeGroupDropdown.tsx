/* eslint-disable react-hooks/exhaustive-deps */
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
import { SizeGroupService } from "./SizeGroupService";
import { IDropdownOptions } from "../../shared/shared.models";
import { SizeGroupForm } from "./SizeGroupForm";

interface ISizeGroupDropdownProps {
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
  selectedIDs?: number[];
}

const SizeGroupDropdownComp = React.forwardRef<
  HTMLInputElement,
  ISizeGroupDropdownProps
>(
  (
    {
      showLabel,
      sx,
      label = "Size Group",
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
      selectedIDs,
    },
    ref
  ) => {
    const [loading, setLoading] = useState(false);
    const [sizeGroups, setSizeGroups] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchSizeGroups = useCallback(() => {
      setLoading(true);
      SizeGroupService.getDropdownData(
        includeID,
        (selectedIDs || [0]).join(",")
      )
        .then((response) => setSizeGroups(response.data))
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
      fetchSizeGroups();
    };

    useEffect(() => {
      if (!dataSource) {
        fetchSizeGroups();
      } else {
        setSizeGroups(dataSource);
      }
    }, [dataSource, fetchSizeGroups]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const isAltS = event.altKey && event.key.toLowerCase() === "s";
      if (isAltS) {
        event.preventDefault();
        event.stopPropagation();
        setDialogOpen(true);
      }
    };

    const resolvedValue = multiSelect
      ? sizeGroups.filter((s) =>
          (value as IDropdownOptions[] | undefined)?.some((v) => v.id === s.id)
        )
      : sizeGroups.find((opt) => opt.id === value) ?? null;

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label ? label : "Size Group"}</FormLabel>}
          <Autocomplete
            multiple={multiSelect}
            options={sizeGroups}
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
                placeholder={
                  multiSelect ? "Select Size Groups" : "Select Size Group"
                }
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
                          title={
                            value && !multiSelect
                              ? "Edit Size Group [Alt+S]"
                              : "Add Size Group [Alt+S]"
                          }
                        >
                          <IconButton
                            size="small"
                            disabled={loading || disabled}
                            onClick={() => setDialogOpen(true)}
                            tabIndex={-1}
                          >
                            {value && !multiSelect ? (
                              <Edit fontSize="small" />
                            ) : (
                              <Add fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                        {!dataSource && (
                          <Tooltip title="Refresh Size Groups">
                            <IconButton
                              size="small"
                              disabled={loading || disabled}
                              onClick={fetchSizeGroups}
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
              <Avatar sx={{ bgcolor: deepOrange[500] }}>SG</Avatar>
              <Typography fontSize="22px">
                {value && !multiSelect ? "Edit Size Group" : "Add Size Group"}
              </Typography>
            </Box>
            <IconButton onClick={() => setDialogOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <SizeGroupForm
              isDialogMode
              id={!multiSelect && typeof value === "number" ? value : undefined}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchSizeGroups();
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

export const SizeGroupDropdown = React.memo(SizeGroupDropdownComp);

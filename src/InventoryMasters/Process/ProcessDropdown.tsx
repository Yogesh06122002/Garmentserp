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
import { ProcessService } from "./ProcessService";
import { ProcessForm } from "./ProcessForm";
import { IDropdownOptions } from "../../shared/shared.models";

interface IProcessDropdownProps {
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

const ProcessDropdownComp = React.forwardRef<
  HTMLInputElement,
  IProcessDropdownProps
>(
  (
    {
      showLabel,
      sx,
      label = "Process",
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
    const [processes, setProcesses] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const internalRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const fetchProcesses = useCallback(() => {
      setLoading(true);
      ProcessService.getProcessDropdown(includeID)
        .then((response) => setProcesses(response.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }, [includeID]);

    useEffect(() => {
      if (!dataSource) {
        fetchProcesses();
      } else {
        setProcesses(dataSource);
      }
    }, [dataSource, fetchProcesses]);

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
      fetchProcesses();
    };

    const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const isAltC = event.altKey && event.key.toLowerCase() === "c";
      if (isAltC) {
        event.preventDefault();
        event.stopPropagation();
        setDialogOpen(true);
      }
    };

    const resolvedValue = multiSelect
      ? processes.filter((p) =>
          (value as IDropdownOptions[] | undefined)?.some((v) => v.id === p.id)
        )
      : processes.find((opt) => opt.id === value) ?? null;

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label}</FormLabel>}
          <Autocomplete
            multiple={multiSelect}
            options={processes}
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
            openOnFocus
            disabled={disabled}
            limitTags={limitTags}
            filterSelectedOptions={multiSelect}
            loading={loading}
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                placeholder={
                  multiSelect ? "Select Processes" : "Select Process"
                }
                autoFocus={autoFocus}
                autoComplete="off"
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
                              ? "Edit Process [Alt+C]"
                              : "Add Process [Alt+C]"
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
                          <Tooltip title="Refresh Processes">
                            <IconButton
                              size="small"
                              disabled={loading || disabled}
                              onClick={fetchProcesses}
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
              <Avatar sx={{ bgcolor: deepOrange[500] }}>PR</Avatar>
              <Typography fontSize="22px">
                {value && !multiSelect ? "Edit Process" : "Add Process"}
              </Typography>
            </Box>
            <IconButton onClick={() => setDialogOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <ProcessForm
              isDialogMode
              id={!multiSelect && typeof value === "number" ? value : undefined}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchProcesses();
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

export const ProcessDropdown = React.memo(ProcessDropdownComp);

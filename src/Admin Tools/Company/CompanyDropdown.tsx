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
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Add, Close, Edit, Refresh } from "@mui/icons-material";
import { IDropdownOptions } from "../../shared/shared.models";
import { companyService } from "./CompanyService";
import { Theme } from "@emotion/react";
import { CompanyForm } from "./CompanyForm";
import { deepOrange } from "@mui/material/colors";

interface ICompanyDropdownProps {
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
  excludeID?: number;
}

export const CompanyDropdown: React.FC<ICompanyDropdownProps> = React.memo(
  ({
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
    excludeID,
  }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [companies, setCompanies] = useState<IDropdownOptions[]>([]);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const companyDropdownRef = useRef<HTMLInputElement>(null);

    const fetchCompanies = useCallback(() => {
      setLoading(true);
      companyService
        .getDropdownData(excludeID)
        .then((response) => {
          setCompanies(response.data);
        })
        .catch((reason) => console.error(reason))
        .finally(() => setLoading(false));
    }, [excludeID]);

    const handleDialogClose = (
      _event: React.MouseEvent<HTMLButtonElement>,
      reason: string = ""
    ) => {
      if (reason !== "backdropClick") {
        setDialogOpen(false);
      }
      setTimeout(() => {
        companyDropdownRef.current?.querySelector("input")?.focus();
      }, 0);
    };

    useEffect(() => {
      if (dataSource === null || dataSource === undefined) {
        fetchCompanies();
      } else {
        setCompanies(dataSource);
      }
    }, [dataSource, fetchCompanies]);

    useEffect(() => {
      const handleKeyPress = (event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === "c") {
          event.preventDefault();
          setDialogOpen(true);
        }
      };
      document.addEventListener("keydown", handleKeyPress);
      return () => {
        document.removeEventListener("keydown", handleKeyPress);
      };
    }, []);

    return (
      <React.Fragment>
        <FormControl fullWidth sx={sx}>
          {showLabel && <FormLabel>{label ? label : "Company"}</FormLabel>}
          <Autocomplete
            options={companies}
            getOptionLabel={(option) => option.name || ""}
            value={companies.find((s) => s.id === value) || null}
            onChange={(_event, value) => {
              onChange?.(_event, value);
            }}
            onBlur={(_event) => onBlur?.(_event)}
            disabled={disabled}
            clearOnEscape
            ref={companyDropdownRef}
            renderInput={(params) => (
              <TextField
                {...params}
                variant={variant}
                placeholder="Select the Company"
                autoFocus={autoFocus}
                autoComplete="off"
                error={error}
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
                              ? "Click to Edit [Ctrl+C]"
                              : "Click to Add [Ctrl+C]"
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
                              onClick={fetchCompanies}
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
              <Avatar sx={{ bgcolor: deepOrange[500] }}>CO</Avatar>
              <Typography fontSize={"22px"} mt={1}>
                {value ? "Company Edit" : "Company Add"}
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
            <CompanyForm
              formDropdown={true}
              onClose={() =>
                handleDialogClose({} as React.MouseEvent<HTMLButtonElement>)
              }
              companyDropdownRef={companyDropdownRef}
              id={value}
              onAfterSubmit={() => {
                setDialogOpen(false);
                fetchCompanies();
                setTimeout(() => {
                  companyDropdownRef.current?.querySelector("input")?.focus();
                }, 0);
              }}
            />
          </DialogContent>
        </Dialog>
      </React.Fragment>
    );
  }
);

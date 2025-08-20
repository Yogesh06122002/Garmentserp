import {
  Autocomplete,
  FormControl,
  FormLabel,
  TextField,
  CircularProgress,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { IDropdownOptions } from "../../shared/shared.models";
import { userRoleService } from "./UserRoleService";

interface IUserRoleDropdownProps {
  value?: number;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IDropdownOptions | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  label?: string;
}

export const UserRoleDropdown: React.FC<IUserRoleDropdownProps> = ({
  value,
  error,
  helperText,
  autoFocus,
  onChange,
  onBlur,
  label,
}) => {
  const [userRoles, setUserRoles] = useState<IDropdownOptions[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUserRoles = useCallback(() => {
    setLoading(true);
    userRoleService
      .getDropdownData()
      .then((response) => {
        setUserRoles(response.data);
      })
      .catch((reason) => console.log(reason))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchUserRoles();
  }, [fetchUserRoles]);

  return (
    <React.Fragment>
      <FormControl fullWidth>
        <FormLabel>{label ? label : "User Role"}</FormLabel>
        <Autocomplete
          options={userRoles}
          getOptionLabel={(option) => option.name || ""}
          value={userRoles.find((s) => s.id === value) || null}
          onChange={(_event, value) => {
            onChange?.(_event, value);
          }}
          clearOnEscape
          autoComplete
          onBlur={(_event) => onBlur?.(_event)}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Select a User Role"
              autoFocus={autoFocus}
              autoComplete="off"
              error={error}
              helperText={helperText}
              slotProps={{
                input: {
                  ...params.InputProps,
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
    </React.Fragment>
  );
};

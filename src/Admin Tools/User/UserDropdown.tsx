import {
    Autocomplete,
    FormControl,
    FormLabel,
    TextField,
    CircularProgress,
  } from "@mui/material";
  import React, { useCallback, useEffect, useState } from "react";
  import { IDropdownOptions } from "../../shared/shared.models";
  import { userService } from "./UserServices";
  
  interface IUserDropdownProps {
    value?: number;
    error?: boolean;
    helperText?: string;
    autoFocus?: boolean;
    onChange?(event: React.SyntheticEvent, value: IDropdownOptions | null): void;
    onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  }
  
  export const UserDropdown: React.FC<IUserDropdownProps> = ({
    value,
    error,
    helperText,
    autoFocus,
    onChange,
    onBlur,
  }) => {
    const [users, setUsers] = useState<IDropdownOptions[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
  
    const fetchUsers = useCallback(() => {
      setLoading(true);
      userService
        .getDropdownData()
        .then((response) => {
          setUsers(response.data);
        })
        .catch((reason) => console.log(reason))
        .finally(() => setLoading(false));
    }, []);
  
    useEffect(() => {
      fetchUsers();
    }, [fetchUsers]);
  
    return (
      <React.Fragment>
        <FormControl fullWidth>
          <FormLabel>User</FormLabel>
          <Autocomplete
            options={users}
            getOptionLabel={(option) => option.name || ""}
            value={users.find((s) => s.id === value) || null}
            onChange={(_event, value) => {
              onChange?.(_event, value);
            }}
            clearOnEscape
            autoComplete
            onBlur={(_event) => onBlur?.(_event)}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select a User"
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
  
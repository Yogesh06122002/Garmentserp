import {
  Autocomplete,
  FormControl,
  FormLabel,
  TextField,
  CircularProgress,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { IDropdownOptions } from "../../shared/shared.models";
import { MenuService } from "./MenuService";

interface IParentMenuDropdownProps {
  value?: number;
  error?: boolean;
  helperText?: string;
  autoFocus?: boolean;
  onChange?(event: React.SyntheticEvent, value: IDropdownOptions | null): void;
  onBlur?(event: React.FocusEvent<HTMLDivElement, Element>): void;
  excludeID?: number;
}

export const MenuDropdown: React.FC<IParentMenuDropdownProps> = ({
  value,
  error,
  helperText,
  autoFocus,
  onChange,
  onBlur,
  excludeID
}) => {
  const [parentMenus, setParentMenus] = useState<IDropdownOptions[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchParentMenus = useCallback(() => {
    setLoading(true);
    MenuService
      .getDropdownData(excludeID)
      .then((response) => {
        setParentMenus(response.data);
      })
      .catch((reason) => console.log(reason))
      .finally(() => setLoading(false));
  }, [excludeID]);

  useEffect(() => {
    fetchParentMenus();
  }, [fetchParentMenus]);

  return (
    <React.Fragment>
      <FormControl fullWidth>
        <FormLabel>Parent Menu</FormLabel>
        <Autocomplete
          options={parentMenus}
          getOptionLabel={(option) => option.name || ""}
          value={parentMenus.find((s) => s.id === value) || null}
          onChange={(_event, value) => {
            onChange?.(_event, value);
          }}
          clearOnEscape
          autoComplete
          onBlur={(_event) => onBlur?.(_event)}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Select the Parent Menu"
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

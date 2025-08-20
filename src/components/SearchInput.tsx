import { Box, Divider, IconButton, InputBase, Paper } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { FC } from "react";

export interface SearchInputProps  {
    value?: string;
    width?: string | number;
    onChange: (value: string) => void;
    inputRef?: React.RefObject<HTMLInputElement>;
  };


export const SearchInput: FC<SearchInputProps> = ({
  value,
  width = 300,
  onChange,
  inputRef,
}) => {

  return (
    <Box
      component={Paper}
      elevation={3}
      sx={{
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        width: width,
      }}
    >
      <IconButton size="small">
        <SearchIcon />
      </IconButton>
      <Divider sx={{ height: 20, m: 0.5 }} orientation="vertical" />
      <InputBase
        inputRef={inputRef}
        fullWidth
        placeholder="Search..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Box>
  );
};

import { createTheme } from "@mui/material/styles";

// Light Theme Configuration
export const lightTheme = createTheme({
  spacing:4,
  palette: {
    mode: "light",
    primary: {
      main: "#0669BF",
    },
    secondary: {
      main: "#dc004e",
    },
    background: {
      default: "#f4f6f8",
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        size: "small",
      },
    },
    MuiTextField: {
      defaultProps: {
        margin: "dense",
        fullWidth: true,
        InputLabelProps: {
          shrink: true,
        },
      },
      styleOverrides: {
        root: {
          "& .MuiInputBase-input::placeholder": {
            fontSize: "0.9rem", // Adjust font size
            // fontStyle: "italic", // Make placeholder text italic
          },
          "& .MuiInputLabel-root": {
            fontSize: "1rem",
            fontWeight: "bold", // Make the label bold
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: "small",
        margin: "dense",
      },
    },
    MuiFormControl: {
      defaultProps: {
        margin: "dense",
        size: "small",
      },
      styleOverrides: {
        root: {
          marginTop: 0,
          marginBottom: 0,
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontWeight: "bold",
          fontSize: "0.8rem",
        },
      },
    },
    MuiOutlinedInput: {
      defaultProps: {
        margin: "dense",
        size: "small",
      },
      styleOverrides: {
        root: {
          // height: "2rem",
          "& .MuiInputBase-input::placeholder": {
            fontSize: "0.9rem", // Adjust font size
            // fontStyle: "italic", // Make placeholder text italic
          },
          "& .MuiInputLabel-root": {
            fontSize: "1rem",
            fontWeight: "bold", // Make the label bold
          },
        },
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        size: "small",
      },
    },
    MuiRadio: {
      defaultProps: {
        size: "small",
      },
    },
    MuiCheckbox: {
      defaultProps: {
        size: "small",
      },
    },
    MuiSwitch: {
      defaultProps: {
        size: "medium",
      },
    },
    MuiAppBar: {
      defaultProps: {
        position: "fixed",
      },
    },
    MuiToolbar: {
      defaultProps: {
        variant: "dense",
      },
    },
    MuiList: {
      defaultProps: {
        dense: true,
      },
    },
    MuiListItem: {
      defaultProps: {
        dense: true,
      },
    },
    MuiListItemButton: {
      defaultProps: {
        dense: true,
      },
    },
    MuiListItemIcon :{
      defaultProps: {
        style: {
          minWidth: "35px",
        },
      }
    },
    MuiMenuItem: {
      defaultProps: {
        dense: true,
      },
    },
    MuiInputBase: {
      defaultProps: {
        margin: "dense",
        size: "small",
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: "0.4rem",
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: "0.5rem",
        },
      },
    },
  },
});

// Dark Theme Configuration
export const darkTheme = createTheme({
  spacing:4,
  palette: {
    mode: "dark",
    primary: {
      main: "#90caf9",
    },
    secondary: {
      main: "#f48fb1",
    },
    background: {
      default: "#303030",
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        size: "small",
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
        margin: "dense",
        fullWidth: true,
      },
    },
    MuiSelect: {
      defaultProps: {
        size: "small", // Use small/dense size for selects
        margin: "dense", // Use dense margins
      },
    },
    MuiFormControl: {
      defaultProps: {
        margin: "dense", // Use dense margins for form controls
        size: "small", // Use small/dense size
        fullWidth: true,
      },
      styleOverrides: {
        root: {
          marginTop: "4px",
          marginBottom: "4px",
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontWeight: "bold",
          fontSize: "0.8rem",
        },
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        size: "small",
      },
    },
    MuiRadio: {
      defaultProps: {
        size: "small",
      },
    },
    MuiCheckbox: {
      defaultProps: {
        size: "small",
      },
    },
    MuiSwitch: {
      defaultProps: {
        size: "medium",
      },
    },
    MuiAppBar: {
      defaultProps: {
        position: "fixed",
      },
    },
    MuiToolbar: {
      defaultProps: {
        variant: "dense",
      },
    },
    MuiList: {
      defaultProps: {
        dense: true,
      },
    },
    MuiListItem: {
      defaultProps: {
        dense: true,
      },
    },
    MuiListItemButton: {
      defaultProps: {
        dense: true,
      },
    },
    MuiMenuItem: {
      defaultProps: {
        dense: true,
      },
    },
    MuiInputBase: {
      defaultProps: {
        margin: "dense",
        size: "small",
      },
    },
  },
});

import {
  Box,
  Button,
  Divider,
  FormControl,
  FormHelperText,
  FormLabel,
  InputAdornment,
  OutlinedInput,
  Paper,
  Stack,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { lightTheme } from "../theme";
import { Container } from "@mui/system";
import PersonIcon from "@mui/icons-material/Person";
import { FxPasswordInput } from "../components/PasswordInput";
import { Cancel, Save } from "@mui/icons-material";

export const ChangePassword = () => {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
    >
      <ThemeProvider theme={lightTheme}>
        <Container maxWidth="sm">
          <Box
            component={Paper}
            elevation={5}
            sx={{ border: "1px solid #ccc", padding: 1 }}
          >
            <Stack gap={1}>
              <Typography align="center">Change Password</Typography>
              <Divider />
              <FormControl>
                <FormLabel>User Name</FormLabel>
                <OutlinedInput
                  startAdornment={
                    <InputAdornment
                      position="start"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <PersonIcon />
                      <Divider
                        orientation="vertical"
                        flexItem
                        sx={{ height: "24px", mx: 1, bgcolor: "divider" }}
                      />
                    </InputAdornment>
                  }
                />
                <FormHelperText></FormHelperText>
              </FormControl>
              <FxPasswordInput label="Password" placeholder="Password" />
              <FxPasswordInput
                label="New Password"
                placeholder="New Password"
              />
              <FxPasswordInput
                label="Confirm New Password"
                placeholder="Confirm New Password"
              />
            </Stack>
            <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
              <Button variant="contained" color="success" startIcon={<Save />}>
                Save
              </Button>
              <Button variant="contained" color="error" startIcon={<Cancel />}>
                Cancel
              </Button>
            </Box>
          </Box>
        </Container>
      </ThemeProvider>
    </Box>
  );
};

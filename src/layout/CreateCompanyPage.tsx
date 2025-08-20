/* eslint-disable @typescript-eslint/no-explicit-any */
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Container,
  Divider,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import { lightTheme } from "../theme";
import { CompanyForm } from "../Admin Tools/Company/CompanyForm";
import { useEffect } from "react";
export const CreateCompanyPage = () => {
  const navigate = useNavigate();

  const handleSubmit = () => {
      navigate("/gateway");
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        navigate("/gateway");
      }
    };
    document.addEventListener("keydown", handleKeyPress);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  return (
    <ThemeProvider theme={lightTheme}>
      <Container maxWidth="md">
        <Box p={2}>
          <Card elevation={5}>
            <Typography align="center" variant="h6">
              Create Company
            </Typography>
            <Divider />
            <CardContent>
              <CompanyForm onAfterSubmit={handleSubmit} />
            </CardContent>
          </Card>
        </Box>
      </Container>
    </ThemeProvider>
  );
};

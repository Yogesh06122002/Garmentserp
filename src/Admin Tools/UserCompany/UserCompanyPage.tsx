import {
  Avatar,
  Box,
  Card,
  CardContent,
  CardHeader,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import { UserCompanyForm } from "./UserCompanyForm";
import { deepOrange } from "@mui/material/colors";

export const UserCompanyPage = () => {
  return (
    <Container maxWidth="md">
      <Box>
        <Card elevation={5}>
          <CardHeader
            avatar={<Avatar sx={{ bgcolor: deepOrange[500] }}>UC</Avatar>}
            title={<Typography variant="h6">User Company Mapping</Typography>}
          />
          <Divider />
          <CardContent>
            <UserCompanyForm />
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import { deepOrange } from "@mui/material/colors";
import { PasswordPolicyForm } from "./PasswordPolicyForm";

export const PasswordPolicyPage = () => {
  return (
    <Container maxWidth="md">
      <Card elevation={5}>
        <CardHeader
          avatar={<Avatar sx={{ bgcolor: deepOrange[500] }}>PP</Avatar>}
          title={<Typography variant="h6">Password Policy</Typography>}
        />
        <Divider />
        <CardContent>
          <PasswordPolicyForm />
        </CardContent>
      </Card>
    </Container>
  );
};

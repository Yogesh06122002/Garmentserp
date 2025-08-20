import { UserForm } from "./UserForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { userService } from "./UserServices";

const UserPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    userService
      .getFirstUser()
      .then((response) => {
        const firstUser = response.data?.id;
        if (firstUser) {
          navigate(`/adminpanel/user/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    userService
      .getLastUser()
      .then((response) => {
        const lastUser = response.data?.id;
        if (lastUser) {
          navigate(`/adminpanel/user/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    userService
      .getPrevUser(Number(id))
      .then((res) => {
        const previousUserId = res.data?.id;
        if (previousUserId) {
          navigate(`/adminpanel/user/${previousUserId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    userService
      .getNextUser(Number(id))
      .then((res) => {
        const nextUserId = res.data?.id;
        if (nextUserId) {
          navigate(`/adminpanel/user/${nextUserId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="md">
      <FormTemplate
        avatar="US"
        editMode={editMode}
        title={editMode ? "User Master - (Edit)" : "User Master - (New)"}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/adminpanel/user");
        }}
        onEscapeKeyPress={() => navigate("/adminpanel/user-list")}
      >
        <UserForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default UserPage;

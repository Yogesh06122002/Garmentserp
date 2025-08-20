import { UserRoleForm } from "./UserRoleForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { userRoleService } from "./UserRoleService";

const UserRolePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    userRoleService
      .getFirstUserRole()
      .then((response) => {
        const firstRole = response.data?.id;
        if (firstRole) {
          navigate(`/adminpanel/user_role/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    userRoleService
      .getLastUserRole()
      .then((response) => {
        const lastRole = response.data?.id;
        if (lastRole) {
          navigate(`/adminpanel/user_role/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    userRoleService
      .getPrevUserRole(Number(id))
      .then((res) => {
        const previousRoleId = res.data?.id;
        if (previousRoleId) {
          navigate(`/adminpanel/user_role/${previousRoleId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    userRoleService
      .getNextUserRole(Number(id))
      .then((res) => {
        const nextRoleId = res.data?.id;
        if (nextRoleId) {
          navigate(`/adminpanel/user_role/${nextRoleId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="lg">
      <FormTemplate
        avatar="UR"
        editMode={editMode}
        title={
          editMode ? "User Role Master - (Edit)" : "User Role Master - (New)"
        }
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/adminpanel/user_role");
        }}
        onEscapeKeyPress={() => navigate("/adminpanel/user_role-list")}
      >
        <UserRoleForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default UserRolePage;

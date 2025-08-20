import { SizeGroupForm } from "./SizeGroupForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { SizeGroupService } from "./SizeGroupService";

const SizeGroupPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    SizeGroupService
      .getFirstID()
      .then((response) => {
        const firstId = response.data?.id;
        if (firstId) {
          navigate(`/inventory-masters/sizeGroup/${firstId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    SizeGroupService
      .getLastID()
      .then((response) => {
        const lastId = response.data?.id;
        if (lastId) {
          navigate(`/inventory-masters/sizeGroup/${lastId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    SizeGroupService
      .getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data?.id;
        if (previousId) {
          navigate(`/inventory-masters/sizeGroup/${previousId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    SizeGroupService
      .getNextID(Number(id))
      .then((res) => {
        const nextId = res.data?.id;
        if (nextId) {
          navigate(`/inventory-masters/sizeGroup/${nextId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
      <Container maxWidth="sm">
        <FormTemplate
          avatar="SG"
          editMode={editMode}
          title={editMode ? "Size Group - (Edit)" : "Size Group - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate("/inventory-masters/sizeGroup");
          }}
          onEscapeKeyPress={() => navigate("/inventory-masters/sizeGroupList")}
        >
          <SizeGroupForm id={Number(id)} />
        </FormTemplate>
      </Container>
  );
};

export default SizeGroupPage;

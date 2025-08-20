import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { GodownForm } from "./GodownForm";
import { Container } from "@mui/system";
import { GodownService } from "./GodownService";

const GodownPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const godownID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    GodownService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/inventory-masters/godown/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    GodownService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/inventory-masters/godown/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    GodownService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/godown/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    GodownService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/godown/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md">
        <FormTemplate
          avatar="GM"
          editMode={editMode}
          title={editMode ? "Godown - (Edit)" : "Godown - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/godown`);
          }}
          onEscapeKeyPress={() => navigate(`/inventory-masters/godownList`)}
        >
          <GodownForm id={godownID} />
        </FormTemplate>
      </Container>
  );
};

export default GodownPage;

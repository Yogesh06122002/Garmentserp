import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { ProcessForm } from "./ProcessForm";
import { Container } from "@mui/system";
import { ProcessService } from "./ProcessService";

const ProcessPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const processID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    ProcessService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/inventory-masters/process/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    ProcessService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/inventory-masters/process/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    ProcessService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/process/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    ProcessService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/process/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md">
        <FormTemplate
          avatar="PM"
          editMode={editMode}
          title={editMode ? "Process - (Edit)" : "Process - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/process`);
          }}
          onEscapeKeyPress={() => navigate(`/inventory-masters/processList`)}
        >
          <ProcessForm id={processID} />
        </FormTemplate>
      </Container>
  );
};

export default ProcessPage;

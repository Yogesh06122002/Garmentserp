import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { AgentForm } from "./AgentForm";
import { Container } from "@mui/system";
import { AgentService } from "./AgentService";

const AgentPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const agentID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    AgentService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/common-masters/agent/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    AgentService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/common-masters/agent/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    AgentService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/common-masters/agent/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    AgentService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/common-masters/agent/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md">
        <FormTemplate
          avatar="AM"
          editMode={editMode}
          title={editMode ? "Agent - (Edit)" : "Agent - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/common-masters/agent`);
          }}
          onEscapeKeyPress={() => navigate(`/common-masters/agentList`)}
        >
          <AgentForm id={agentID} />
        </FormTemplate>
      </Container>
  );
};

export default AgentPage;

import { StateForm } from "./StateForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { stateService } from "./StateServices";

 const StatePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    stateService.getFirstState()
      .then((response) => {
        const firstState = response.data?.id;
        if (firstState) {
          navigate(`/common-masters/state/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    stateService.getLastState()
      .then((response) => {
        const lastState = response.data?.id;
        if (lastState) {
          navigate(`/common-masters/state/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    stateService.getPrevState(Number(id))
      .then((res) => {
        const previousStateId = res.data?.id;
        if (previousStateId) {
          navigate(`/common-masters/state/${previousStateId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    stateService.getNextState(Number(id))
      .then((res) => {
        const nextStateId = res.data?.id;
        if (nextStateId) {
          navigate(`/common-masters/state/${nextStateId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="sm">
      <FormTemplate
        avatar="SM"
        editMode={editMode}
        title={editMode ? "State - (Edit)" : "State - (New)"}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/common-masters/state");
        }}
        onEscapeKeyPress={() => navigate("/common-masters/state-list")}
      >
        <StateForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default StatePage;


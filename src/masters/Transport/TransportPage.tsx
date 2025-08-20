import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { TransportForm } from "./TransportForm";
import { Container } from "@mui/system";
import { TransportService } from "./TransportService";

const TransportPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const transportID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    TransportService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/common-masters/transport/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    TransportService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/common-masters/transport/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    TransportService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/common-masters/transport/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    TransportService.getNextID( Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/common-masters/transport/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm">
        <FormTemplate
          avatar="TM"
          editMode={editMode}
          title={editMode ? "Transport - (Edit)" : "Transport - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/common-masters/transport`);
          }}
          onEscapeKeyPress={() =>
            navigate(`/common-masters/transportList`)
          }
        >
          <TransportForm
            id={transportID}
          />
        </FormTemplate>
      </Container>
  );
};

export default TransportPage;

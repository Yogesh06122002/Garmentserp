import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { AccLedgerForm } from "./AccLedgerForm";
import { Container } from "@mui/system";
import { AccLedgerService } from "./AccLedgerService";

const AccLedgerPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const accLedgerID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    AccLedgerService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/statutory-masters/accLedger/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    AccLedgerService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/statutory-masters/accLedger/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    AccLedgerService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/statutory-masters/accLedger/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    AccLedgerService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/statutory-masters/accLedger/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm" sx={{ p: 4 }}>
        <FormTemplate
          avatar="AM"
          editMode={editMode}
          title={editMode ? "AccLedger - (Edit)" : "AccLedger - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/statutory-masters/accLedger`);
          }}
          onEscapeKeyPress={() => navigate(`/statutory-masters/accLedgerList`)}
        >
          <AccLedgerForm id={accLedgerID} />
        </FormTemplate>
      </Container>
  );
};

export default AccLedgerPage;

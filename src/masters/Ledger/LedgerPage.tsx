import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { LedgerForm } from "./LedgerForm";
import { Container } from "@mui/system";
import { LedgerService } from "./LedgerService";

const LedgerPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const ledgerID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    LedgerService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/common-masters/ledger/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    LedgerService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/common-masters/ledger/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    LedgerService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/common-masters/ledger/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    LedgerService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/common-masters/ledger/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md">
        <FormTemplate
          avatar="LM"
          editMode={editMode}
          title={editMode ? "Ledger - (Edit)" : "Ledger - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/common-masters/ledger`);
          }}
          onEscapeKeyPress={() => navigate(`/common-masters/ledgerList`)}
          isImportReq={true}
        >
          <LedgerForm id={ledgerID} />
        </FormTemplate>
      </Container>
  );
};

export default LedgerPage;

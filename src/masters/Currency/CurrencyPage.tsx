import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { CurrencyForm } from "./CurrencyForm";
import { Container } from "@mui/system";
import { CurrencyService } from "./CurrencyService";

const CurrencyPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const currencyID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    CurrencyService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/common-masters/currency/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    CurrencyService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/common-masters/currency/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    CurrencyService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/common-masters/currency/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    CurrencyService.getNextID( Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/common-masters/currency/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm">
        <FormTemplate
          avatar="CM"
          editMode={editMode}
          title={editMode ? "Currency - (Edit)" : "Currency - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/common-masters/currency`);
          }}
          onEscapeKeyPress={() =>
            navigate(`/common-masters/currencyList`)
          }
        >
          <CurrencyForm
            id={currencyID}
          />
        </FormTemplate>
      </Container>
  );
};

export default CurrencyPage;

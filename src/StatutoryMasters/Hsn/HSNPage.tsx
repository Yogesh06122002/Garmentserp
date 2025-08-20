import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { HSNForm } from "./HSNForm";
import { Container } from "@mui/system";
import { HSNService } from "./HsnService";

const HSNPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const HSNID = Number(id);
  const editMode = Boolean(id);


  const handleFirstRecord = () => {
    HSNService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(
            `/statutory-masters/hsn/${firstID}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    HSNService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(
            `/statutory-masters/hsn/${lastID}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    HSNService.getPrevID( Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(
            `/statutory-masters/hsn/${previousId}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    HSNService.getNextID( Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(
            `/statutory-masters/hsn/${nextId}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm" sx={{ p: 4 }}>
        <FormTemplate
          avatar="HM"
          editMode={editMode}
          title={editMode ? "HSN - (Edit)" : "HSN - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/statutory-masters/hsn`);
          }}
          onEscapeKeyPress={() =>
            navigate(
              `/statutory-masters/hsnList`
            )
          }
        >
          <HSNForm
            id={HSNID}
          />
        </FormTemplate>
      </Container>
  );
};

export default HSNPage;

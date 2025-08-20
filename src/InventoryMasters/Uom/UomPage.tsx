import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { UomForm } from "./UomForm";
import { Container } from "@mui/system";
import { UomService } from "./UomService";

const UomPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const uomID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    UomService.getFirstID()
      .then((response) => {
        const firstID = response.data?.id;
        if (firstID) {
          navigate(`/inventory-masters/uom/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    UomService.getLastID()
      .then((response) => {
        const lastID = response.data?.id;
        if (lastID) {
          navigate(`/inventory-masters/uom/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    UomService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/uom/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    UomService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/uom/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
    <Container maxWidth="sm" sx={{ p: 4 }}>
      <FormTemplate
        avatar="UM"
        editMode={editMode}
        title={editMode ? "Uom - (Edit)" : "Uom - (New)"}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate(`/inventory-masters/uom`);
        }}
        onEscapeKeyPress={() => navigate(`/inventory-masters/uomList`)}
      >
        <UomForm id={uomID} />
      </FormTemplate>
    </Container>
  );
};

export default UomPage;

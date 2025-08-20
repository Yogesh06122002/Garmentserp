import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { BrandGroupForm } from "./BrandGroupForm";
import { Container } from "@mui/system";
import { BrandGroupService } from "./BrandGroupService";

const BrandGroupPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const brandGroupID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    BrandGroupService.getFirstID(0)
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/inventory-masters/brandGroup/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    BrandGroupService.getLastID(0)
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/inventory-masters/brandGroup/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    BrandGroupService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/brandGroup/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    BrandGroupService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/brandGroup/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md" sx={{ p: 4 }}>
        <FormTemplate
          avatar="BM"
          editMode={editMode}
          title={editMode ? "BrandGroup - (Edit)" : "BrandGroup - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/brandGroup`);
          }}
          onEscapeKeyPress={() =>
            navigate(`/inventory-masters/brandGroupList`)
          }
        >
          <BrandGroupForm
            id={brandGroupID}
          />
        </FormTemplate>
      </Container>
  );
};

export default BrandGroupPage;

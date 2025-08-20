import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { StockTypeForm } from "./StockTypeForm";
import { Container } from "@mui/system";
import { StockTypeService } from "./StockTypeService";

const StockTypePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const stockTypeID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    StockTypeService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/inventory-masters/stockType/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    StockTypeService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/inventory-masters/stockType/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    StockTypeService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/stockType/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    StockTypeService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/stockType/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md">
        <FormTemplate
          avatar="ST"
          editMode={editMode}
          title={editMode ? "Stock Type - (Edit)" : "Stock Type - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/stockType`);
          }}
          onEscapeKeyPress={() =>
            navigate(`/inventory-masters/stockTypeList`)
          }
        >
          <StockTypeForm id={stockTypeID} />
        </FormTemplate>
      </Container>
  );
};

export default StockTypePage;

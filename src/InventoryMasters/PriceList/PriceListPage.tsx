import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { PriceListForm } from "./PriceListForm";
import { Container } from "@mui/system";
import { PriceListService } from "./PriceListService";

const PriceListPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const priceListID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    PriceListService.getFirstID()
      .then((response) => {
        const firstID = response.data?.id;
        if (firstID) {
          navigate(`/inventory-masters/priceList/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    PriceListService.getLastID()
      .then((response) => {
        const lastID = response.data?.id;
        if (lastID) {
          navigate(`/inventory-masters/priceList/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    PriceListService.getPrevID(priceListID)
      .then((res) => {
        const previousId = res.data?.id;
        if (previousId) {
          navigate(`/inventory-masters/priceList/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    PriceListService.getNextID(priceListID)
      .then((res) => {
        const nextId = res.data?.id;
        if (nextId) {
          navigate(`/inventory-masters/priceList/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm" sx={{ p: 4 }}>
        <FormTemplate
          avatar="PM"
          editMode={editMode}
          title={editMode ? "Price List - (Edit)" : "Price List - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/priceList`);
          }}
          onEscapeKeyPress={() =>
            navigate(`/inventory-masters/priceListList`)
          }
        >
          <PriceListForm
            id={priceListID}
          />
        </FormTemplate>
      </Container>
  );
};

export default PriceListPage;

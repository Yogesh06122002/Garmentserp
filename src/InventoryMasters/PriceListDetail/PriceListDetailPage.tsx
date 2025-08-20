import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { PriceListDetailForm } from "./PriceListDetailForm";
import { Container } from "@mui/system";
import { PriceListDetailService } from "./PriceListDetailService";

const PriceListDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const priceListSizeGrpDtlID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    PriceListDetailService.getFirstID(0)
      .then((response) => {
        const firstID = response.data?.id;
        if (firstID) {
          navigate(`/inventory-masters/priceListDetail/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    PriceListDetailService.getLastID(0)
      .then((response) => {
        const lastID = response.data?.id;
        if (lastID) {
          navigate(`/inventory-masters/priceListDetail/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    PriceListDetailService.getPrevID(priceListSizeGrpDtlID)
      .then((res) => {
        const previousId = res.data?.id;
        if (previousId) {
          navigate(`/inventory-masters/priceListDetail/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    PriceListDetailService.getNextID(priceListSizeGrpDtlID)
      .then((res) => {
        const nextId = res.data?.id;
        if (nextId) {
          navigate(`/inventory-masters/priceListDetail/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="md" sx={{ p: 4 }}>
        <FormTemplate
          avatar="PM"
          editMode={editMode}
          title={
            editMode
              ? "Price List Detail - (Edit)"
              : "Price List Detail - (New)"
          }
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/priceListDetail`);
          }}
          onEscapeKeyPress={() => navigate(`/inventory-masters/priceListDetailList`)}
          isImportReq={true}
        >
          <PriceListDetailForm id={priceListSizeGrpDtlID} />
        </FormTemplate>
      </Container>
  );
};

export default PriceListDetailPage;

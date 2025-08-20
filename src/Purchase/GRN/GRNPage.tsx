import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { GRNForm } from "./GRNForm";
import { GRNService } from "./GRNService";

const GRNPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const grnID = Number(id);
  const editMode = Boolean(id);

  const [searchParams] = useSearchParams();
  const currentDate = searchParams.get("currentDate");

  const handleFirstRecord = () => {
    GRNService.getFirstID()
      .then((response) => {
        const firstID = response.data;
        if (firstID) {
          navigate(
            `grn/${firstID}?currentDate=${currentDate}`
          );
        }
      })
      .catch(console.error);
  };

  const handleLastRecord = () => {
    GRNService.getLastID()
      .then((response) => {
        const lastID = response.data;
        if (lastID) {
          navigate(
            `grn/${lastID}?&currentDate=${currentDate}`
          );
        }
      })
      .catch(console.error);
  };

  const handlePreviousRecord = () => {
    GRNService.getPreviousID(grnID)
      .then((res) => {
        const previousId = res.data;
        if (previousId) {
          navigate(
            `grn/${previousId}?currentDate=${currentDate}`
          );
        }
      })
      .catch(console.error);
  };

  const handleNextRecord = () => {
    GRNService.getNextID(grnID)
      .then((res) => {
        const nextId = res.data;
        if (nextId) {
          navigate(
            `grn/${nextId}?currentDate=${currentDate}`
          );
        }
      })
      .catch(console.error);
  };

  return (
      <FormTemplate
        avatar="GR"
        editMode={editMode}
        title={editMode ? `GRN - (Edit)` : `GRN - (New)`}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate(
            `/purchase/grn?currentDate=${currentDate}`
          );
        }}
        onEscapeKeyPress={() =>
          navigate(
            `/purchase/grnList?currentDate=${currentDate}`
          )
        }
      >
        <GRNForm date={currentDate!} id={grnID} />
      </FormTemplate>
  );
};

export default GRNPage;

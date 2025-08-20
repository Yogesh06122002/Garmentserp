import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { VoucherSetupForm } from "./VoucherSetupForm";
import { Container } from "@mui/system";
import { VoucherSetupService } from "./VoucherSetupService";

const VoucherSetupPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const voucherSetupID = Number(id);
  const editMode = Boolean(id);

  const [searchParams] = useSearchParams();
  const currentDate = searchParams.get("currentDate");


  const handleFirstRecord = () => {
    VoucherSetupService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(
            `/common-masters/voucherConfiguration/${firstID}?currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    VoucherSetupService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(
            `/common-masters/voucherConfiguration/${lastID}?currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    VoucherSetupService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(
            `/common-masters/voucherConfiguration/${previousId}?currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    VoucherSetupService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(
            `/common-masters/voucherConfiguration/${nextId}?currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="xl">
        <FormTemplate
          avatar="VC"
          editMode={editMode}
          title={
            editMode
              ? "Voucher Configuration - (Edit)"
              : "Voucher Configuration - (New)"
          }
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(
              `/common-masters/voucherConfiguration?currentDate=${currentDate}`
            );
          }}
          onEscapeKeyPress={() =>
            navigate(
              `/common-masters/voucherConfigurationList?currentDate=${currentDate}`
            )
          }
        >
          <VoucherSetupForm
            currentDate={currentDate!}
            id={voucherSetupID}
          />
        </FormTemplate>
      </Container>
  );
};

export default VoucherSetupPage;

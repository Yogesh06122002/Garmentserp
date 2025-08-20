import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { POForm } from "./POForm";
import { POService } from "./POService";
import { useState } from "react";
import ChangeVoucherDialog from "../../components/ChangeVoucherDialog";

const PurchaseOrderPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const [voucherConfigID, setVoucherConfigID] = useState<number>(0);
  const [open, setOpen] = useState<boolean>(false);

  const handleFirstRecord = () => {
    POService.getFirstID()
      .then((response) => {
        const firstID = response.data?.id;
        if (firstID) {
          navigate(`/purchase/po/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    POService.getLastID()
      .then((response) => {
        const lastID = response.data?.id;
        if (lastID) {
          navigate(`/purchase/po/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    POService.getPrevoiusID(Number(id))
      .then((res) => {
        const previousId = res.data?.id;
        if (previousId) {
          navigate(`/purchase/po/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    POService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data?.id;
        if (nextId) {
          navigate(`/purchase/po/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleChangeVoucher = () => {
    setOpen(true);
  };

  const handleDialogConfirm = (voucherConfigID: number) => {
    setVoucherConfigID(voucherConfigID);
  };

  return (
    <>
      <FormTemplate
        avatar="PO"
        editMode={editMode}
        title={editMode ? `Purchase Order - (Edit)` : `Purchase Order - (New)`}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate(`/purchase/po`);
        }}
        onEscapeKeyPress={() => navigate(`/purchase/poList`)}
        onChangeVoucher={handleChangeVoucher}
      >
        <POForm id={Number(id)} voucherConfigID={voucherConfigID!} />
      </FormTemplate>
      <ChangeVoucherDialog
        open={open}
        onClose={() => setOpen(!open)}
        onOk={handleDialogConfirm}
        under={"Purchase"}
      />
    </>
  );
};

export default PurchaseOrderPage;

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { useEffect, useState } from "react";
import { SharedService } from "../../shared/SharedService";
import { PurchaseBillService } from "./PurchaseBillService";
import { PurchaseBillForm } from "./PurchaseBillForm";

const PurchaseBillPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const brID = Number(id);
  const editMode = Boolean(id);

  const [searchParams] = useSearchParams();
  const voucherSetupID = Number(searchParams.get("voucherSetupID"));
  const voucherClassID = Number(searchParams.get("voucherClassID"));
  const [currentDate, setCurrentDate] = useState<string | null>(
    searchParams.get("currentDate")
  );

  const [voucherName, setVoucherName] = useState<string>("Purchase Invoice");

  useEffect(() => {
    SharedService.getVoucherSetupById(voucherSetupID)
      .then((response) => {
        const data = response.data;
        setVoucherName(data.voucherName);
      })
      .catch((err) => {
        console.error(err);
      });
  }, [voucherSetupID]);

  const handleFirstRecord = () => {
    PurchaseBillService.getFirstID(voucherSetupID)
      .then((response) => {
        const firstID = response.data;
        if (firstID) {
          navigate(
            `/purchaseBill/${firstID}?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    PurchaseBillService.getLastID(voucherSetupID)
      .then((response) => {
        const lastID = response.data;
        if (lastID) {
          navigate(
            `/purchaseBill/${lastID}?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    PurchaseBillService.getPrevoiusID(brID, voucherSetupID)
      .then((res) => {
        const previousId = res.data;
        if (previousId) {
          navigate(
            `/purchaseBill/${previousId}?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    PurchaseBillService.getNextID(brID, voucherSetupID)
      .then((res) => {
        const nextId = res.data;
        if (nextId) {
          navigate(
            `/purchaseBill/${nextId}?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          );
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <FormTemplate
        avatar="PO"
        editMode={editMode}
        title={editMode ? `${voucherName} - (Edit)` : `${voucherName} - (New)`}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate(
            `/purchase/purchaseBill?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          );
        }}
        onEscapeKeyPress={() =>
          navigate(
            `/purchase/purchaseBillList?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
          )
        }
      >
        <PurchaseBillForm
          voucherSetupID={voucherSetupID}
          voucherClassID={voucherClassID}
          date={currentDate!}
          id={brID}
          onOrderDateChange={(newDate: any) => {
            setCurrentDate(newDate);
          }}
        />
      </FormTemplate>
  );
};

export default PurchaseBillPage;

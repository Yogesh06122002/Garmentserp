import { useRef, useState } from "react";
import { MeasurementService } from "./MeasurementService";
import { MeasurementForm } from "./MeasurementForm";
import { Grid } from "@mui/system";
import MeasurementList from "./MeasurementList";
import { FormTemplate } from "../../../templates/FormTemplate";

const MeasurementPage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);
  const measurementListRefetch = useRef<() => void>();

  const handleFirstRecord = () => {
    MeasurementService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          setId(firstID);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    MeasurementService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          setId(lastID);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    MeasurementService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          setId(previousId);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    MeasurementService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          setId(nextId);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
    <FormTemplate
      editMode={editMode}
      onFirstRecordClick={handleFirstRecord}
      onPreviousRecordClick={handlePreviousRecord}
      onNextRecordClick={handleNextRecord}
      onLastRecordClick={handleLastRecord}
      onNewClick={() => {
        setId(0);
      }}
    >
      <Grid container size={12} gap={20}>
        <Grid size={{ sm: 12, md: 12, lg: 4, xl: 4 }}>
          <MeasurementList
            onEditRow={setId}
            onRefetchList={(fn) => {
              measurementListRefetch.current = fn;
            }}
          />
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <MeasurementForm
            id={id}
            onEditRow={setId}
            onFetchList={() => {
              measurementListRefetch.current?.();
            }}
          />
        </Grid>
      </Grid>
    </FormTemplate>
  );
};

export default MeasurementPage;

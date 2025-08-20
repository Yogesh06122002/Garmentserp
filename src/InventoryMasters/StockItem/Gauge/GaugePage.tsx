import { useRef, useState } from "react";
import { GaugeService } from "./GaugeService"; 
import { GaugeForm } from "./GaugeForm"; 
import { Grid } from "@mui/system";
import GaugeList from "./GaugeList"; 
import { FormTemplate } from "../../../templates/FormTemplate";

const GaugePage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);
  const gaugeListRefetch = useRef<() => void>();

  const handleFirstRecord = () => {
    GaugeService.getFirstID()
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
    GaugeService.getLastID()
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
    GaugeService.getPrevID(Number(id))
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
    GaugeService.getNextID(Number(id))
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
          <GaugeList
            onEditRow={setId}
            onRefetchList={(fn) => {
              gaugeListRefetch.current = fn;
            }}
          />
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <GaugeForm
            id={id}
            onEditRow={setId}
            onFetchList={() => {
              gaugeListRefetch.current?.();
            }}
          />
        </Grid>
      </Grid>
    </FormTemplate>
  );
};

export default GaugePage;

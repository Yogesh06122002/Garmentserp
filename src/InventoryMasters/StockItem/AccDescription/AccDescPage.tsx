import { useRef, useState } from "react";
import { AccDescForm } from "./AccDescriptionForm";
import { AccDescService } from "./DescriptionService";
import { FormTemplate } from "../../../templates/FormTemplate";
import { Grid } from "@mui/system";
import AccDescriptionList from "./AccDescriptionList";

const AccDescPage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);
  const accDescListRefetch = useRef<() => void>();

  const handleFirstRecord = () => {
    AccDescService.getFirstID()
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
    AccDescService.getLastID()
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
    AccDescService.getPrevID(Number(id))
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
    AccDescService.getNextID(Number(id))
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
          <AccDescriptionList
            onEditRow={setId}
            onRefetchList={(fn) => {
              accDescListRefetch.current = fn;
            }}
          />
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <AccDescForm id={id} onEditRow={setId} 
          onFetchList={() => {
            accDescListRefetch.current?.();
          }}
          />
        </Grid>
      </Grid>
    </FormTemplate>
  );
};

export default AccDescPage;

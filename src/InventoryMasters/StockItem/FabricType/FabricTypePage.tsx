import { useRef, useState } from "react";
import { FabricTypeService } from "./FabricTypeService";
import { FabricTypeForm } from "./FabricTypeForm";
import { Grid } from "@mui/system";
import FabricTypeList from "./FabricTypeList";
import { FormTemplate } from "../../../templates/FormTemplate";

const FabricTypePage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);
  const accDescListRefetch = useRef<() => void>();

  const handleFirstRecord = () => {
    FabricTypeService.getFirstID()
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
    FabricTypeService.getLastID()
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
    FabricTypeService.getPrevID(Number(id))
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
    FabricTypeService.getNextID(Number(id))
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
          <FabricTypeList
            onEditRow={setId}
            onRefetchList={(fn) => {
              accDescListRefetch.current = fn;
            }}
          />
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <FabricTypeForm
            id={id}
            onEditRow={setId}
            onFetchList={() => {
              accDescListRefetch.current?.();
            }}
          />
        </Grid>
      </Grid>
    </FormTemplate>
  );
};

export default FabricTypePage;

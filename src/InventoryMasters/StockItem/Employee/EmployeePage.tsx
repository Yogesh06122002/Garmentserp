import { useRef, useState } from "react";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeService } from "./EmployeeService";
import { Grid } from "@mui/system";
import EmployeeList from "./EmployeeList";
import { FormTemplate } from "../../../templates/FormTemplate";

const EmployeePage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);
  const accDescListRefetch = useRef<() => void>();

  const handleFirstRecord = () => {
    EmployeeService.getFirstID()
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
    EmployeeService.getLastID()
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
    EmployeeService.getPrevID(Number(id))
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
    EmployeeService.getNextID(Number(id))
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
          <EmployeeList
            onEditRow={setId}
            onRefetchList={(fn) => {
              accDescListRefetch.current = fn;
            }}
          />
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 6, xl: 6 }}>
          <EmployeeForm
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

export default EmployeePage;

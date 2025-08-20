import { useState } from "react";
import { MenuForm } from "./MenuForm";
import { MenuService } from "./MenuService";
import { Container } from "@mui/system";
import { FormTemplate } from "../../templates/FormTemplate";

const MenuPage = () => {
  const [id, setId] = useState<number>(0);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    MenuService.getFirstMenu()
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
    MenuService.getLastMenu()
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
    MenuService.getPrevMenu(Number(id))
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
    MenuService.getNextMenu(Number(id))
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
    <Container maxWidth="xl">
      <FormTemplate
        title="Menu Master - (Detail)"
        avatar="MM"
        editMode={editMode}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          setId(0);
        }}
      >
        <MenuForm id={id} onEditRow={setId} />
      </FormTemplate>
    </Container>
  );
};

export default MenuPage;

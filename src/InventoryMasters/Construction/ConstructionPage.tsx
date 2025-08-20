import { ConstructionForm } from "./ConstructionForm";
import { Container } from "@mui/system";
import { FormTemplate } from "../../templates/FormTemplate";

const ConstructionPage = () => {
  return (
    <Container maxWidth="xl">
      <FormTemplate avatar="CM" title="Construction ">
        <ConstructionForm />
      </FormTemplate>
    </Container>
  );
};

export default ConstructionPage;

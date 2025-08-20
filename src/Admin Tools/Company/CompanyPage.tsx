import { CompanyForm } from "./CompanyForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { companyService } from "./CompanyService";

const CompanyPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    companyService
      .getFirstCompany()
      .then((response) => {
        const firstCompany = response.data?.id;
        if (firstCompany) {
          navigate(`/adminpanel/company/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    companyService
      .getLastCompany()
      .then((response) => {
        const lastCompany = response.data?.id;
        if (lastCompany) {
          navigate(`/adminpanel/company/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    companyService
      .getPrevCompany(Number(id))
      .then((res) => {
        const previousCompanyId = res.data?.id;
        if (previousCompanyId) {
          navigate(`/adminpanel/company/${previousCompanyId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    companyService
      .getNextCompany(Number(id))
      .then((res) => {
        const nextCompanyId = res.data?.id;
        if (nextCompanyId) {
          navigate(`/adminpanel/company/${nextCompanyId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="md">
      <FormTemplate
        avatar="CO"
        editMode={editMode}
        title={editMode ? "Company Master - (Edit)" : "Company Master - (New)"}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/adminpanel/company");
        }}
        onEscapeKeyPress={() => navigate("/adminpanel/companyList")}
      >
        <CompanyForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default CompanyPage;


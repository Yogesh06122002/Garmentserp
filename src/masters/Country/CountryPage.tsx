import { CountryForm } from "./CountryForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { countryService } from "./CountryService";

const CountryPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    countryService
      .getFirstCountry()
      .then((response) => {
        const firstCountry = response.data?.id;
        if (firstCountry) {
          navigate(`/common-masters/country/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    countryService
      .getLastCountry()
      .then((response) => {
        const lastCountry = response.data?.id;
        if (lastCountry) {
          navigate(`/common-masters/country/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    countryService
      .getPrevCountry(Number(id))
      .then((res) => {
        const previousCountryId = res.data?.id;
        if (previousCountryId) {
          navigate(`/common-masters/country/${previousCountryId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    countryService
      .getNextCountry(Number(id))
      .then((res) => {
        const nextCountryId = res.data?.id;
        if (nextCountryId) {
          navigate(`/common-masters/country/${nextCountryId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="sm">
      <FormTemplate
        avatar="CM"
        editMode={editMode}
        title={editMode ? "Country - (Edit)" : "Country - (New)"}
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/common-masters/country");
        }}
        onEscapeKeyPress={() => navigate("/common-masters/country-list")}
      >
        <CountryForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default CountryPage;

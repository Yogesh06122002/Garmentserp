import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { LocationForm } from "./LocationForm";
import { Container } from "@mui/system";
import { LocationService } from "./LocationService";

const LocationPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const locationID = Number(id);
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    LocationService.getFirstID()
      .then((response) => {
        const firstID = response.data.id;
        if (firstID) {
          navigate(`/inventory-masters/location/${firstID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleLastRecord = () => {
    LocationService.getLastID()
      .then((response) => {
        const lastID = response.data.id;
        if (lastID) {
          navigate(`/inventory-masters/location/${lastID}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handlePreviousRecord = () => {
    LocationService.getPrevID(Number(id))
      .then((res) => {
        const previousId = res.data.id;
        if (previousId) {
          navigate(`/inventory-masters/location/${previousId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  const handleNextRecord = () => {
    LocationService.getNextID(Number(id))
      .then((res) => {
        const nextId = res.data.id;
        if (nextId) {
          navigate(`/inventory-masters/location/${nextId}`);
        }
      })
      .catch((reason) => {
        console.error(reason);
      });
  };

  return (
      <Container maxWidth="sm" sx={{ p: 4 }}>
        <FormTemplate
          avatar="LM"
          editMode={editMode}
          title={editMode ? "Location - (Edit)" : "Location - (New)"}
          onFirstRecordClick={handleFirstRecord}
          onPreviousRecordClick={handlePreviousRecord}
          onNextRecordClick={handleNextRecord}
          onLastRecordClick={handleLastRecord}
          onNewClick={() => {
            navigate(`/inventory-masters/location`);
          }}
          onEscapeKeyPress={() => navigate(`/inventory-masters/locationList`)}
        >
          <LocationForm id={locationID} />
        </FormTemplate>
      </Container>
  );
};

export default LocationPage;

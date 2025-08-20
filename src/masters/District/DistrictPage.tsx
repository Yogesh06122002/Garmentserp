import { DistrictForm } from "./DistrictForm";
import { useNavigate, useParams } from "react-router-dom";
import { FormTemplate } from "../../templates/FormTemplate";
import { Container } from "@mui/material";
import { districtService } from "./DistrictService";

const DistrictPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editMode = Boolean(id);

  const handleFirstRecord = () => {
    districtService
      .getFirstDistrict()
      .then((response) => {
        const firstDistrict = response.data?.id;
        if (firstDistrict) {
          navigate(`/common-masters/district/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleLastRecord = () => {
    districtService
      .getLastDistrict()
      .then((response) => {
        const lastDistrict = response.data?.id;
        if (lastDistrict) {
          navigate(`/common-masters/district/${response.data?.id}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handlePreviousRecord = () => {
    districtService
      .getPrevDistrict(Number(id))
      .then((res) => {
        const previousDistrictId = res.data?.id;
        if (previousDistrictId) {
          navigate(`/common-masters/district/${previousDistrictId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  const handleNextRecord = () => {
    districtService
      .getNextDistrict(Number(id))
      .then((res) => {
        const nextDistrictId = res.data?.id;
        if (nextDistrictId) {
          navigate(`/common-masters/district/${nextDistrictId}`);
        }
      })
      .catch((reason) => {
        console.log(reason);
      });
  };

  return (
    <Container maxWidth="sm">
      <FormTemplate
        avatar="DM"
        editMode={editMode}
        title={
          editMode ? "District - (Edit)" : "District - (New)"
        }
        onFirstRecordClick={handleFirstRecord}
        onPreviousRecordClick={handlePreviousRecord}
        onNextRecordClick={handleNextRecord}
        onLastRecordClick={handleLastRecord}
        onNewClick={() => {
          navigate("/common-masters/district");
        }}
        onEscapeKeyPress={() => navigate("/common-masters/district-list")}
      >
        <DistrictForm id={Number(id)} />
      </FormTemplate>
    </Container>
  );
};

export default DistrictPage;

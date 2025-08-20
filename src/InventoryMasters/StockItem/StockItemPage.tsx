import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { deepOrange } from "@mui/material/colors";
import { Container, Grid } from "@mui/system";
import CountPage from "./Count/CountPage";
import { StockTypeDropdown } from "../StockType/StockTypeDropdown";
import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { IDropdownOptions } from "../../shared/shared.models";
import FabricTypePage from "./FabricType/FabricTypePage";
import DiaPage from "./Dia/DiaPage";
import ColourPage from "./Colour/ColourPage";
import BrandPage from "./Brand/BrandPage";
import StylePage from "./StyleForm/StylePage";
import SizePage from "./Size/SizePage";
import EmployeePage from "./Employee/EmployeePage";
import AccTypePage from "./AccType/TypePage";
import AccDescPage from "./AccDescription/AccDescPage";
import PartPage from "./Part/PartPage";
import GaugePage from "./Gauge/GaugePage";
import MeasurementPage from "./Measurement/MeasurementPsge";

const StockItemPage = () => {
  const [searchParams] = useSearchParams();

  const [selectedTab, setSelectedTab] = useState(0);
  const param = searchParams.get("stockType");
  const [stockType, setStockType] = useState<IDropdownOptions>({
    id: param ? Number(param) : 0,
    name: "",
  });

  return (
    <>
      <Container maxWidth="md">
        <Card elevation={5}>
          <CardHeader
            avatar={<Avatar sx={{ bgcolor: deepOrange[500] }}>SI</Avatar>}
            title={<Typography variant="h6">Stock Item - ( new )</Typography>}
          />
          <Divider />
          <CardContent>
            <Grid container>
              <Grid size={{ sm: 4, md: 4, lg: 6, xl: 6 }}>
                <StockTypeDropdown
                  showLabel={true}
                  label="Stock Type"
                  disabled={!!param}
                  value={stockType.id}
                  onChange={(_, value) => {
                    if (value) {
                      setStockType({
                        id: value?.id,
                        name: value?.name,
                      });
                    }
                    setSelectedTab(0);
                  }}
                  autoFocus
                />
              </Grid>
              <Grid size={{ sm: 4, md: 4, lg: 8, xl: 8 }}>
                {stockType.name === "Yarn" && (
                  <Grid>
                    <Tabs
                      value={selectedTab}
                      onChange={(_, newValue) => setSelectedTab(newValue)}
                      indicatorColor="primary"
                      textColor="primary"
                      variant="standard"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Tab label="Count" />
                    </Tabs>
                  </Grid>
                )}
                {stockType.name === "Fabric" && (
                  <Grid>
                    <Tabs
                      value={selectedTab}
                      onChange={(_, newValue) => setSelectedTab(newValue)}
                      indicatorColor="primary"
                      textColor="primary"
                      variant="standard"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Tab label="Fabric Type" />
                      <Tab label="Dia" />
                      <Tab label="Colour" />
                      <Tab label="Gauge" />
                      <Tab label="Measurement" />
                    </Tabs>
                  </Grid>
                )}
                {stockType.name === "Pieces" && (
                  <Grid>
                    <Tabs
                      value={selectedTab}
                      onChange={(_, newValue) => setSelectedTab(newValue)}
                      indicatorColor="primary"
                      textColor="primary"
                      variant="standard"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Tab label="Brand" />
                      <Tab label="Style" />
                      <Tab label="Size" />
                      <Tab label="Part" />
                      <Tab label="Employee" />
                    </Tabs>
                  </Grid>
                )}
                {stockType.name === "Accessories" && (
                  <Grid>
                    <Tabs
                      value={selectedTab}
                      onChange={(_, newValue) => setSelectedTab(newValue)}
                      indicatorColor="primary"
                      textColor="primary"
                      variant="standard"
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Tab label="Acc Type" />
                      <Tab label="Acc Desc" />
                    </Tabs>
                  </Grid>
                )}
              </Grid>
              <Grid sx={{ mt: 1 }}>
                {stockType.name === "Yarn" && selectedTab === 0 && (
                  <CountPage />
                )}
                {stockType.name === "Fabric" && selectedTab === 0 && (
                  <FabricTypePage />
                )}
                {stockType.name === "Fabric" && selectedTab === 1 && (
                  <DiaPage />
                )}
                {stockType.name === "Fabric" && selectedTab === 2 && (
                  <ColourPage />
                )}
                {stockType.name === "Fabric" && selectedTab === 3 && (
                  <GaugePage />
                )}
                {stockType.name === "Fabric" && selectedTab === 4 && (
                  <MeasurementPage />
                )}
                {stockType.name === "Pieces" && selectedTab === 0 && (
                  <BrandPage />
                )}
                {stockType.name === "Pieces" && selectedTab === 1 && (
                  <StylePage />
                )}
                {stockType.name === "Pieces" && selectedTab === 2 && (
                  <SizePage />
                )}
                {stockType.name === "Pieces" && selectedTab === 3 && (
                  <PartPage />
                )}
                {stockType.name === "Pieces" && selectedTab === 4 && (
                  <EmployeePage />
                )}
                {stockType.name === "Accessories" && selectedTab === 0 && (
                  <AccTypePage />
                )}
                {stockType.name === "Accessories" && selectedTab === 1 && (
                  <AccDescPage />
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </>
  );
};

export default StockItemPage;

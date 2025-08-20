import { Route, Routes } from "react-router-dom";
import ProcessPage from "../InventoryMasters/Process/ProcessPage";
import ProcessListPage from "../InventoryMasters/Process/ProcessListPage";
import BrandGroupPage from "../InventoryMasters/BrandGroup/BrandGroupPage";
import BrandGroupListPage from "../InventoryMasters/BrandGroup/BrandGroupListPage";
import PriceListListPage from "../InventoryMasters/PriceList/PriceListListPage";
import PriceListPage from "../InventoryMasters/PriceList/PriceListPage";
import PriceListDetailPage from "../InventoryMasters/PriceListDetail/PriceListDetailPage";
import PriceListDetailListPage from "../InventoryMasters/PriceListDetail/PriceListDetailListPage";
import LocationPage from "../InventoryMasters/Location/LocationPage";
import LocationListPage from "../InventoryMasters/Location/LocationListPage";
import GodownPage from "../InventoryMasters/Godown/GodownPage";
import GodownListPage from "../InventoryMasters/Godown/GodownListPage";
import StockItemPage from "../InventoryMasters/StockItem/StockItemPage";
import UomPage from "../InventoryMasters/Uom/UomPage";
import UomListPage from "../InventoryMasters/Uom/UomListPage";
import StockTypePage from "../InventoryMasters/StockType/StockTypePage";
import StockTypeListPage from "../InventoryMasters/StockType/StockTypeListPage";
import SizeGroupListPage from "../InventoryMasters/SizeGroup/SizeGroupListPage";
import SizeGroupPage from "../InventoryMasters/SizeGroup/SizeGroupPage";
import ConstructionPage from "../InventoryMasters/Construction/ConstructionPage";

const InventoryMasters = () => {
  return (
    <Routes>
      <Route path="brandGroup" Component={BrandGroupPage} />
      <Route path="brandGroup/:id" Component={BrandGroupPage} />
      <Route path="brandGroupList" Component={BrandGroupListPage} />
      <Route path="godown" Component={GodownPage} />
      <Route path="godown/:id" Component={GodownPage} />
      <Route path="godownList" Component={GodownListPage} />
      <Route path="location" Component={LocationPage} />
      <Route path="location/:id" Component={LocationPage} />
      <Route path="locationList" Component={LocationListPage} />
      <Route path="priceListList" Component={PriceListListPage} />
      <Route path="priceList" Component={PriceListPage} />
      <Route path="priceList/:id" Component={PriceListPage} />
      <Route path="priceListDetail" Component={PriceListDetailPage} />
      <Route path="priceListDetail/:id" Component={PriceListDetailPage} />
      <Route path="priceListDetailList" Component={PriceListDetailListPage} />
      <Route path="process" element={<ProcessPage />} />
      <Route path="process/:id" element={<ProcessPage />} />
      <Route path="processList" element={<ProcessListPage />} />
      <Route path="stockItem" Component={StockItemPage} />
      <Route path="sizeGroup" Component={SizeGroupPage} />
      <Route path="sizeGroup/:id" Component={SizeGroupPage} />
      <Route path="sizeGroupList" Component={SizeGroupListPage} />
      <Route path="stockType" Component={StockTypePage} />
      <Route path="stockType/:id" Component={StockTypePage} />
      <Route path="stockTypeList" Component={StockTypeListPage} />
      <Route path="uom" Component={UomPage} />
      <Route path="uom/:id" Component={UomPage} />
      <Route path="uomList" Component={UomListPage} />
      <Route path="construction" Component={ConstructionPage} />
      <Route path="construction/:id" Component={ConstructionPage} />
    </Routes>
  );
};

export default InventoryMasters;

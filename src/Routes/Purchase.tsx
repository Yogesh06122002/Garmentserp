import { Route, Routes } from "react-router-dom";
import POPage from "../Purchase/PO/POPage";
import POListPage from "../Purchase/PO/POListPage";
import GRNPage from "../Purchase/GRN/GRNPage";
import GRNListPage from "../Purchase/GRN/GRNListPage";
import PurchaseBillListPage from "../Purchase/PurchaseBill/PurchaseBillListPage";
import PurchaseBillPage from "../Purchase/PurchaseBill/PurchaseBillPage";

const Purchase = () => {
  return (
    <Routes>
      <Route>
        <Route path="po" Component={POPage} />
        <Route path="po/:id" Component={POPage} />
        <Route path="poList" Component={POListPage} />
        <Route path="grn" Component={GRNPage} />
        <Route path="grn/:id" Component={POPage} />
        <Route path="grnList" Component={GRNListPage} />
        <Route path="purchaseBillList" Component={PurchaseBillListPage} />
        <Route path="purchaseBill" Component={PurchaseBillPage} />
        <Route path="purchaseBill/:id" Component={PurchaseBillPage} />
      </Route>
    </Routes>
  );
};

export default Purchase;

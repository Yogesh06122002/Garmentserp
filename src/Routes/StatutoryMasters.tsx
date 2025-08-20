import { Route, Routes } from "react-router-dom";
import HsnListPage from "../StatutoryMasters/Hsn/HsnListPage";
import HSNPage from "../StatutoryMasters/Hsn/HSNPage";
import ItemHsnPage from "../StatutoryMasters/ItemHsn/ItemHsnPage";
import AccLedgerListPage from "../StatutoryMasters/AccLedger/AccLedgerListPage";
import AccLedgerPage from "../StatutoryMasters/AccLedger/AccLedgerPage";

const StatutoryMasters = () => {
  return (
    <Routes>
      <Route path="hsnList" Component={HsnListPage} />
      <Route path="hsn" Component={HSNPage} />
      <Route path="hsn/:id" Component={HSNPage} />
      <Route path="itemHsn" Component={ItemHsnPage} />
      <Route path="accLedgerList" Component={AccLedgerListPage} />
      <Route path="accLedger" Component={AccLedgerPage} />
      <Route path="accLedger/:id" Component={AccLedgerPage} />
    </Routes>
  );
};

export default StatutoryMasters;

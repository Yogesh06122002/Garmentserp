import { Route, Routes } from "react-router-dom";
import CountryPage from "../masters/Country/CountryPage";
import CountryListPage from "../masters/Country/CountryListPage";
import StatePage from "../masters/State/StatePage";
import StateListPage from "../masters/State/StateListPage";
import DistrictPage from "../masters/District/DistrictPage";
import DistrictListPage from "../masters/District/DistrictListPage";
import VoucherSetupListPage from "../masters/VoucherSetup/VoucherSetupListPage";
import VoucherSetupPage from "../masters/VoucherSetup/VoucherSetupPage";
import LedgerPage from "../masters/Ledger/LedgerPage";
import LedgerListPage from "../masters/Ledger/LedgerListPage";
import AgentPage from "../masters/Agent/AgentPage";
import AgentListPage from "../masters/Agent/AgentListPage";
import CurrencyPage from "../masters/Currency/CurrencyPage";
import CurrencyListPage from "../masters/Currency/CurrencyListPage";
import TransportPage from "../masters/Transport/TransportPage";
import TransportListPage from "../masters/Transport/TransportListPage";
import { BuyerGroupPage } from "../masters/BuyerGroup/BuyerGroupPage";

const CommonMasters = () => {
  return (
    <Routes>
      <Route path="agent" Component={AgentPage} />
      <Route path="agent/:id" Component={AgentPage} />
      <Route path="agentList" Component={AgentListPage} />
      <Route path="buyerGroup" Component={BuyerGroupPage} />
      <Route path="country" Component={CountryPage} />
      <Route path="country/:id" Component={CountryPage} />
      <Route path="country-list" Component={CountryListPage} />
      <Route path="currency" Component={CurrencyPage} />
      <Route path="currency/:id" Component={CurrencyPage} />
      <Route path="currencyList" Component={CurrencyListPage} />
      <Route path="district" Component={DistrictPage} />
      <Route path="district/:id" Component={DistrictPage} />
      <Route path="district-list" Component={DistrictListPage} />
      <Route path="ledger" Component={LedgerPage} />
      <Route path="ledger/:id" Component={LedgerPage} />
      <Route path="ledgerList" Component={LedgerListPage} />
      <Route path="state" Component={StatePage} />
      <Route path="state/:id" Component={StatePage} />
      <Route path="state-list" Component={StateListPage} />
      <Route path="transport" Component={TransportPage} />
      <Route path="transport/:id" Component={TransportPage} />
      <Route path="transportList" Component={TransportListPage} />
      <Route path="voucherConfigurationList" Component={VoucherSetupListPage} />
      <Route path="voucherConfiguration" Component={VoucherSetupPage} />
      <Route path="voucherConfiguration/:id" Component={VoucherSetupPage} />
    </Routes>
  );
};

export default CommonMasters;

// router.tsx
import { createBrowserRouter } from "react-router-dom";
import { lazy } from "react";
import DashboardPage from "../layout/Dashboard";
import PrivateRoute from "../layout/PrivateRoute";
import MainLayout from "../layout/MainLayout";
import AdminToolsLayout from "../layout/AdminToolsLayout";
import { Gateway } from "../layout/Gateway";
import { ChangePassword } from "../layout/ChangePasswordPage";
import { CreateCompanyPage } from "../layout/CreateCompanyPage";
import { SelectCompanyList } from "../layout/SelectCompanyList";
import LoginPage from "../layout/LoginPage";

const StatutoryMasters = lazy(() => import("./StatutoryMasters"));
const AdminTools = lazy(() => import("./AdminTools"));
const InventoryMasters = lazy(() => import("./InventoryMasters"));
const CommonMasters = lazy(() => import("./CommonMasters"));
const Purchase = lazy(() => import("./Purchase"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "common-masters/*", element: <CommonMasters /> },
      { path: "statutory-masters/*", element: <StatutoryMasters /> },
      { path: "inventory-masters/*", element: <InventoryMasters /> },
      { path: "purchase/*", element: <Purchase /> },
    ],
  },
  {
    path: "adminpanel",
    element: (
      <PrivateRoute>
        <AdminToolsLayout />
      </PrivateRoute>
    ),
    children: [{ path: "*", element: <AdminTools /> }],
  },
  { path: "gateway", element: <Gateway /> },
  {
    path: "changePassword",
    element: (
      <PrivateRoute>
        <ChangePassword />
      </PrivateRoute>
    ),
  },
  {
    path: "create_company",
    element: (
      <PrivateRoute>
        <CreateCompanyPage />
      </PrivateRoute>
    ),
  },
  {
    path: "selectCompany",
    element: (
      <PrivateRoute>
        <SelectCompanyList />
      </PrivateRoute>
    ),
  },
  { path: "login", element: <LoginPage /> },
]);

import { Route, Routes } from "react-router-dom";
import CompanyListPage from "../Admin Tools/Company/CompanyListPage";
import CompanyPage from "../Admin Tools/Company/CompanyPage";
import UserListPage from "../Admin Tools/User/UserListPage";
import UserPage from "../Admin Tools/User/UserPage";
import { UserCompanyPage } from "../Admin Tools/UserCompany/UserCompanyPage";
import UserRoleListPage from "../Admin Tools/UserRole/UserRoleListPage";
import UserRolePage from "../Admin Tools/UserRole/UserRolePage";
import MenuListPage from "../Admin Tools/Menu/MenuListPage";
import MenuPage from "../Admin Tools/Menu/MenuPage";
import { PasswordPolicyPage } from "../Admin Tools/PasswordPolicy/PasswordPolicyPage";

const AdminTools = () => {
  return (
    <Routes>
      <Route path="companyList" Component={CompanyListPage} />
      <Route path="company" Component={CompanyPage} />
      <Route path="company/:id" Component={CompanyPage} />
      <Route path="menu-list" Component={MenuListPage} />
      <Route path="menu" Component={MenuPage} />
      <Route path="menu/:id" Component={MenuPage} />
      <Route path="password_policy" Component={PasswordPolicyPage} />
      <Route path="user-list" Component={UserListPage} />
      <Route path="user" Component={UserPage} />
      <Route path="user/:id" Component={UserPage} />
      <Route path="user_company" Component={UserCompanyPage} />
      <Route path="user_role-list" Component={UserRoleListPage} />
      <Route path="user_role" Component={UserRolePage} />
      <Route path="user_role/:id" Component={UserRolePage} />
    </Routes>
  );
};

export default AdminTools;

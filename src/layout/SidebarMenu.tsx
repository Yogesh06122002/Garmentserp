import {
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  ListSubheader,
  Icon,
} from "@mui/material";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { Link } from "react-router-dom";
import React, { useState } from "react";

interface MenuItemModel {
  title?: string;
  icon?: string;
  path?: string;
  children?: MenuItemModel[];
  dividerBefore?: boolean;
  dividerAfter?: boolean;
  subheader?: string;
}

const SidebarMenu = () => {
  const [menus] = useState<MenuItemModel[]>([
    {
      dividerBefore: true,
      title: "Dashboard",
      icon: "dashboard",
      path: "/dashboard",
    },
    {
      subheader: "Masters",
    },
    {
      title: "Common Masters",
      icon: "house",
      children: [
        { title: "Country Master", path: "/common-masters/country-list" },
        { title: "State Master", path: "/common-masters/state-list" },
        { title: "District Master", path: "/common-masters/district-list" },
        {
          title: "Voucher Configuration",
          path: "/common-masters/voucherConfigurationList",
        },
        { title: "Ledger Master", path: "/common-masters/ledgerList" },
        { title: "Agent Master", path: "/common-masters/agentList" },
        { title: "Buyer Group Master", path: "/common-masters/buyerGroup" },
        { title: "Currency Master", path: "/common-masters/currencyList" },
        { title: "Transport Master", path: "/common-masters/transportList" },
      ],
    },
    {
      title: "Inventory Masters",
      icon: "inventory",
      children: [
        {
          title: "Brand Group Master",
          path: "/inventory-masters/brandGroupList",
        },
        {
          title: "Price List",
          path: "/inventory-masters/priceListList",
        },
        {
          title: "Price List Detail",
          path: "/inventory-masters/priceListDetailList",
        },
        { title: "Process Master", path: "/inventory-masters/processList" },
        { title: "Location Master", path: "/inventory-masters/locationList" },
        { title: "Godown Master", path: "/inventory-masters/godownList" },
        {
          title: "Stock Type Master",
          path: "/inventory-masters/stocktypeList",
        },
        { title: "Stock Item Master", path: "/inventory-masters/stockItem" },
        { title: "Uom Master", path: "/inventory-masters/uomList" },
        {
          title: "Size Group Master",
          path: "/inventory-masters/sizeGroupList",
        },
        {
          title: "Construction Master",
          path: "/inventory-masters/construction",
        },
      ],
    },
    {
      title: "Statutory Masters",
      icon: "qr_code",
      children: [
        { title: "HSN Master", path: "/statutory-masters/hsnList" },
        { title: "Item HSN", path: "/statutory-masters/itemHsn" },
        {
          title: "Acc Ledger Master",
          path: "/statutory-masters/accLedgerList",
        },
      ],
    },
    {
      subheader: "Transactions",
    },
    {
      title: "Purchase",
      icon: "store",
      children: [
        { title: "Purchase Order", path: "/purchase/poList" },
        { title: "Goods Receipt Note", path: "/purchase/grnList" },
        { title: "Purchase Bill", path: "/purchase/purchaseBillList" },
      ],
      dividerAfter: true,
    },
  ]);

  // const [loading, setLoading] = useState(false);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  // useEffect(() => {
  //     setLoading(true);
  //     axios
  //         .get<MenuItemModel[]>("/api/menus")
  //         .then((res) => setMenus(res.data))
  //         .catch((err) => console.error("Menu load failed", err))
  //         .finally(() => setLoading(false));
  // }, []);

  const toggleMenu = (title: string) => {
    setOpenItems((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const renderMenu = (items: MenuItemModel[], level = 0) => {
    return items.map((item) => {
      const hasChildren = !!item.children?.length;
      const paddingLeft = 2 + level * 10;

      return (
        <React.Fragment key={item.title || item.subheader}>
          {item.subheader && (
            <>
              {level === 0 && <Divider />}
              <ListSubheader sx={{ lineHeight: "35px" }}>
                {item.subheader}
              </ListSubheader>
            </>
          )}

          {item.dividerBefore && <Divider />}

          {item.title && (
            <ListItemButton
              component={item.path ? Link : "button"}
              to={item.path ?? ""}
              onClick={() => hasChildren && toggleMenu(item.title!)}
              sx={{ pl: paddingLeft, width: "100%" }}
            >
              {item.icon && (
                <ListItemIcon>
                  <Icon>{item.icon}</Icon>
                </ListItemIcon>
              )}
              <ListItemText primary={item.title} />
              {hasChildren &&
                (openItems[item.title] ? <ExpandLess /> : <ExpandMore />)}
            </ListItemButton>
          )}

          {hasChildren && item.title && (
            <Collapse in={openItems[item.title]} timeout="auto" unmountOnExit>
              <List disablePadding>
                {renderMenu(item.children!, level + 1)}
              </List>
            </Collapse>
          )}

          {item.dividerAfter && <Divider />}
        </React.Fragment>
      );
    });
  };

  // if (loading) {
  //     return (
  //         <Box
  //             height="100%"
  //             display="flex"
  //             alignItems="center"
  //             justifyContent="center"
  //             py={3}
  //         >
  //             <CircularProgress />
  //         </Box>
  //     );
  // }

  return (
    <List component="nav" sx={{ width: "100%" }}>
      {renderMenu(menus)}
    </List>
  );
};

export default SidebarMenu;

import * as React from "react";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";

export interface MenuItem {
  menuID: number;
  menuName: string;
  children?: MenuItem[];
}

interface MenuTreeProps {
  data: MenuItem[];
  selectedID?: number;
  onSelect?: (menuID: number) => void;
}

const renderTree = (node: MenuItem): React.ReactNode => (
  <TreeItem
    key={node.menuID}
    itemId={String(node.menuID)}
    label={node.menuName}
  >
    {node.children?.map((child) => renderTree(child))}
  </TreeItem>
);

const MenuTree: React.FC<MenuTreeProps> = ({ data, onSelect, selectedID }) => {
  return (
    <SimpleTreeView
      selectedItems={selectedID ? String(selectedID) : null}
      onItemClick={(_event, itemId) => {
        const menuID = parseInt(itemId, 10);
        onSelect?.(menuID);
      }}
    >
      {data.map((node) => renderTree(node))}
    </SimpleTreeView>
  );
};

export default MenuTree;

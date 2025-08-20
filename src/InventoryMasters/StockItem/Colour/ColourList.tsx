/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { ColourService, IColour } from "./ColourService";
import {
  ColumnChooser,
  ColumnDirective,
  ColumnsDirective,
  GridComponent,
  Inject,
  Reorder,
  Resize,
  Search,
  Sort,
  Toolbar,
} from "@syncfusion/ej2-react-grids";
import { SearchInput } from "../../../components/SearchInput";
import React from "react";

export interface IColorListProps {
  onEditRow(id: number): void;
  onRefetchList?(fn: () => void): void;
}

const ColorList: React.FC<IColorListProps> = ({ onEditRow, onRefetchList }) => {
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<IColour[]>([]);

  const fetchColor = () => {
    gridRef.current?.showSpinner();
    ColourService.getColour()
      .then((response) => {
        setRows(response.data);
      })
      .catch((reason) => {
        console.log(reason);
      })
      .finally(() => {
        gridRef.current?.hideSpinner();
      });
  };

  useEffect(() => {
    fetchColor();
    onRefetchList?.(fetchColor);
  }, []);

  const toolbarOptions: any[] = [
    {
      template: () => (
        <SearchInput
          onChange={(value) => {
            if (gridRef.current) {
              gridRef.current.search(value);
            }
          }}
          inputRef={searchInputRef}
          width={220}
        />
      ),
      id: "custom_search",
      align: "left",
    },
  ];

  const handleEditClick = (item: IColour) => {
    onEditRow(item.colourID);
  };

  return (
    <GridComponent
      ref={gridRef}
      loadingIndicator={{ indicatorType: "Spinner" }}
      id="Grid"
      rowHeight={33}
      gridLines="Both"
      enableStickyHeader={true}
      dataSource={rows}
      toolbar={toolbarOptions}
      allowSorting={true}
      allowResizing={true}
      recordDoubleClick={(args) => handleEditClick(args.rowData)}
      showColumnChooser={true}
      pageSettings={{ pageSize: 100 }}
      height={"calc(100vh - 440px)"}
    >
      <ColumnsDirective>
        <ColumnDirective
          field="colourName"
          headerText="Colour Name"
          minWidth="300"
          textAlign="Left"
        />
      </ColumnsDirective>
      <Inject
        services={[Search, Toolbar, Sort, Resize, Reorder, ColumnChooser]}
      />
    </GridComponent>
  );
};

export default React.memo(ColorList);

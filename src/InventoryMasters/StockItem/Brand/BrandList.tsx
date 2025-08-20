/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from "react";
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
import { BrandService, IBrand } from "./BrandService";
import { SearchInput } from "../../../components/SearchInput";

export interface IBrandListProps {
  onEditRow(id: number): void;
  onRefetchList?(fn: () => void): void;
}

const BrandList: React.FC<IBrandListProps> = ({
  onEditRow,
  onRefetchList,
}) => {
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<IBrand[]>([]);

  const fetchBrand = () => {
    gridRef.current?.showSpinner();
    BrandService.getBrand()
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
    fetchBrand();
    onRefetchList?.(fetchBrand);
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

  const handleEditClick = (item: IBrand) => {
    onEditRow(item.brandID);
  };

  return (
    <React.Fragment>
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
            field="brandName"
            headerText="Brand Name"
            minWidth="300"
            textAlign="Left"
          />
        </ColumnsDirective>
        <Inject
          services={[Search, Toolbar, Sort, Resize, Reorder, ColumnChooser]}
        />
      </GridComponent>
    </React.Fragment>
  );
};

export default React.memo(BrandList);

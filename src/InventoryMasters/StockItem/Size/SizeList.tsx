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
import { SizeService, ISize } from "./SizeService";
import { SearchInput } from "../../../components/SearchInput";
import { Box, Grid } from "@mui/system";
import { Button, colors } from "@mui/material";
import { ArrowDownward, ArrowUpward } from "@mui/icons-material";

export interface ISizeListProps {
  onEditRow(id: number): void;
  onRefetchList?(fn: () => void): void;
}

const SizeList: React.FC<ISizeListProps> = ({ onEditRow, onRefetchList }) => {
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<ISize[]>([]);
  const [selectedRow, setSelectedRow] = useState<number>();
  const [focusAfterMove, setFocusAfterMove] = useState<number | null>(null);

  const fetchSize = () => {
    gridRef.current?.showSpinner();
    SizeService.getSize()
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
    fetchSize();
    onRefetchList?.(fetchSize);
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

  const handleEditClick = (item: ISize) => {
    onEditRow(item.sizeID);
  };

  const promoteClick = () => {
    if (selectedRow !== null) {
      moveRow(selectedRow!, "up");
    }
  };

  const demoteClick = () => {
    if (selectedRow !== null) {
      moveRow(selectedRow!, "down");
    }
  };

  const focusRow = (id: number) => {
    const rowIndex = rows.findIndex((row) => row.sizeID === id);
    if (rowIndex !== -1 && gridRef.current) {
      gridRef.current.selectRow(rowIndex);
    }
    setSelectedRow(id);
  };

  useEffect(() => {
    if (focusAfterMove !== null) {
      setTimeout(() => {
        focusRow(focusAfterMove);
      }, 0);
      setFocusAfterMove(null);
    }
  }, [rows, focusAfterMove]);

  const handleFocus = (item?: ISize) => {
    if (!item) return;
    setSelectedRow(item.sizeID);
  };

  const moveRow = (id: number, direction: "up" | "down") => {
    const index = rows.findIndex((row) => row.sizeID === id);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= rows.length) return;

    const newData = [...rows];
    [newData[index], newData[targetIndex]] = [
      newData[targetIndex],
      newData[index],
    ];

    const tempSeq = newData[index].seqNo;
    newData[index].seqNo = newData[targetIndex].seqNo;
    newData[targetIndex].seqNo = tempSeq;

    setRows(newData);
    setFocusAfterMove(id);
  };

  return (
    <React.Fragment>
      <Grid container gap={10} display={"flex"}>
        <Grid size={{ sm: 12, md: 12, lg: 8, xl: 8 }}>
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
            height={"calc(100vh - 470px)"}
            rowSelected={(args) => handleFocus(args.data)}
            sortSettings={{
              columns: [{ field: "seqNo", direction: "Ascending" }],
            }}
          >
            <ColumnsDirective>
              <ColumnDirective
                field="sizeName"
                headerText="Size Name"
                minWidth="300"
                textAlign="Left"
              />
            </ColumnsDirective>
            <Inject
              services={[Search, Toolbar, Sort, Resize, Reorder, ColumnChooser]}
            />
          </GridComponent>
        </Grid>
        <Grid size={{ sm: 12, md: 12, lg: 2, xl: 2 }}>
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            gap={65}
            height="calc(100vh - 360px)"
          >
            <Button
              sx={{
                backgroundColor: colors.pink[600],
                color: "white",
                width: "4px",
                minWidth: "40px",
                height: "30px",
                padding: "2px",
              }}
              onClick={() => promoteClick()}
              disabled={!selectedRow}
            >
              <ArrowUpward />
            </Button>
            <Button
              sx={{
                backgroundColor: colors.pink[600],
                color: "white",
                width: "4px",
                minWidth: "40px",
                height: "30px",
                padding: "2px",
              }}
              onClick={() => demoteClick()}
              disabled={!selectedRow}
            >
              <ArrowDownward />
            </Button>
          </Box>
        </Grid>
      </Grid>
    </React.Fragment>
  );
};

export default React.memo(SizeList);

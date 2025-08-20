/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Container,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

import {
  ColumnChooser,
  ColumnDirective,
  ColumnsDirective,
  ExcelExport,
  Filter,
  FilterSettingsModel,
  GridComponent,
  Group,
  Inject,
  Page,
  PdfExport,
  PdfExportProperties,
  Reorder,
  Resize,
  Search,
  Sort,
  Toolbar,
} from "@syncfusion/ej2-react-grids";
import { ListTemplate } from "../../templates/ListTemplate";
import { SearchInput } from "../../components/SearchInput";
import { Download, PictureAsPdf } from "@mui/icons-material";
import { PurchaseBillService } from "./PurchaseBillService";
import dayjs from "dayjs";
import { FxDatePicker } from "../../components/FxDatePicker";
import DMYButtons from "../../components/DMYButtons";

export interface IPurchaseBillList {
  brid: number;
  brNo: string;
  brDate: string;
  partyID: number;
  partyName: string;
  stockTypeName: string;
  gType: string;
  billNo: string;
  billDate: string;
  totalQty: number;
  netAmount: number;
  remarks: string;
}

const PurchaseBillListPage = () => {
  const [billList, setBillList] = useState<IPurchaseBillList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<IPurchaseBillList | null>(
    null
  );
  const [fromDate, setFromDate] = useState<dayjs.Dayjs | null>(
    dayjs().subtract(30, "day")
  );
  const [toDate, setToDate] = useState<dayjs.Dayjs | null>(dayjs());

  const navigate = useNavigate();
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
  const minDate = sessionData.booksBeginsFrom
    ? dayjs(sessionData.booksBeginsFrom)
    : null;
  const maxDate = dayjs();

  const getPurchaseBillList = useCallback((fromDt: string, toDt: string) => {
    if (fromDt && toDt) {
      setBillList([]);
      // PurchaseBillService.getList(fromDt, toDt)
      //   .then((res) => setBillList(res.data))
      //   .catch(console.error);
    }
  }, []);

  useEffect(() => {
    if (minDate && maxDate) {
      const toDt = dayjs(maxDate);
      const tempFromDt = toDt.subtract(30, "day");
      const fyStart = dayjs(minDate);
      const fromDt = tempFromDt.isBefore(fyStart) ? fyStart : tempFromDt;
      setFromDate(fromDt);
      setToDate(toDt);
      getPurchaseBillList(
        fromDt.format("YYYY-MM-DD"),
        toDt.format("YYYY-MM-DD")
      );
    }
  }, []);

  const applyFilter = () => {
    if (fromDate && toDate)
      getPurchaseBillList(
        fromDate.format("YYYY-MM-DD"),
        toDate.format("YYYY-MM-DD")
      );
  };

  const handleEditClick = (row: IPurchaseBillList) => {
    navigate(`/purchase/pb/${row.brid}`);
  };

  const handleDeleteClick = (row: IPurchaseBillList) => {
    setSelectedBill(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (selectedBill !== null) {
      PurchaseBillService.deletePurBill(selectedBill?.brid ?? 0, reason)
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `Purchase Bill "${selectedBill?.brNo}" deleted successfully!`,
            "success",
            () => applyFilter()
          );
        })
        .catch((error) => {
          if (error.validationErrors) {
            const errorMessage = error.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", errorMessage, "error");
          } else {
            showAlert(error.toString(), "error");
          }
        });
    }
  };

  const onKeyPressed = (args: any) => {
    if (args.keyCode === 13) {
      const selectedRowData =
        gridRef.current?.getSelectedRecords()[0] as IPurchaseBillList;
      if (selectedRowData) handleEditClick(selectedRowData);
    }
  };

  const FilterOptions: FilterSettingsModel = { type: "Excel" };

  const actionTemplate = (params: any) => (
    <>
      <Tooltip title="Click to Edit" arrow>
        <Button
          variant="contained"
          sx={{ minWidth: "30px", width: "30px", borderRadius: "20px" }}
          size="small"
          onClick={() => handleEditClick(params)}
        >
          <EditIcon fontSize="small" />
        </Button>
      </Tooltip>
      <Tooltip title="Click to Delete" arrow>
        <Button
          variant="contained"
          sx={{ minWidth: "30px", width: "30px", borderRadius: "20px", ml: 1 }}
          color="secondary"
          size="small"
          onClick={() => handleDeleteClick(params)}
        >
          <DeleteIcon fontSize="small" />
        </Button>
      </Tooltip>
    </>
  );

  const toolbarOptions: any[] = [
    {
      template: () => (
        <SearchInput
          onChange={(value) => gridRef.current?.search(value)}
          inputRef={searchInputRef}
        />
      ),
      id: "custom_search",
      align: "left",
    },
    "ColumnChooser",
    {
      template: () => (
        <Tooltip title="Excel Export" arrow>
          <IconButton onClick={() => gridRef.current?.excelExport()}>
            <Download />
          </IconButton>
        </Tooltip>
      ),
      id: "excel_export",
      align: "right",
    },
    {
      template: () => (
        <Tooltip title="PDF Export" arrow>
          <IconButton
            onClick={() => {
              const exportProperties: PdfExportProperties = {
                footer: {
                  contents: [
                    {
                      format: "Page {$current} of {$total}",
                      pageNumberType: "Arabic",
                      position: { x: 0, y: 25 },
                      style: {
                        fontSize: 15,
                        textBrushColor: "#4169e1",
                        hAlign: "Center",
                      },
                      type: "PageNumber",
                    },
                    {
                      type: "Line",
                      style: {
                        penColor: "#000080",
                        penSize: 2,
                        dashStyle: "Dot",
                      },
                      points: { x1: 0, y1: 4, x2: 685, y2: 4 },
                    },
                  ],
                  fromBottom: 0,
                  height: 150,
                },
                header: {
                  contents: [
                    {
                      type: "Text",
                      value: "Purchase Bill - (Detail)",
                      position: { x: 200, y: 10 },
                      style: { textBrushColor: "#000000", fontSize: 20 },
                    },
                  ],
                  fromTop: 0,
                  height: 100,
                },
              };
              gridRef.current?.pdfExport(exportProperties);
            }}
          >
            <PictureAsPdf />
          </IconButton>
        </Tooltip>
      ),
      id: "pdf_export",
      align: "right",
    },
  ];

  return (
    <>
      <Container maxWidth="lg">
        <ListTemplate
          avatar="PB"
          title="Purchase Bills - (Detail)"
          onCreateClick={() => navigate("/purchase/purchasebill")}
          onRefreshClick={applyFilter}
          onSearchFocus={() => searchInputRef.current?.focus()}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Box display="flex" gap={1}>
              <FxDatePicker
                label="From Date"
                onChange={(value) => setFromDate(value!)}
                value={dayjs(fromDate)}
                minDate={minDate!}
                maxDate={maxDate!}
              />
              <FxDatePicker
                label="To Date"
                onChange={(value) => setToDate(value!)}
                value={dayjs(toDate)}
                minDate={minDate!}
                maxDate={maxDate!}
              />
              <Button
                variant="contained"
                onClick={applyFilter}
                size="small"
                sx={{ m: "auto", mt: 5 }}
              >
                Ok
              </Button>
            </Box>
            <DMYButtons
              setFromDate={setFromDate}
              setToDate={setToDate}
              getData={getPurchaseBillList}
            />
          </Box>
          <GridComponent
            ref={gridRef}
            loadingIndicator={{ indicatorType: "Spinner" }}
            id="Grid"
            rowHeight={33}
            toolbar={toolbarOptions}
            gridLines="Both"
            keyPressed={onKeyPressed}
            recordDoubleClick={(args) => handleEditClick(args.rowData)}
            enableStickyHeader={true}
            dataSource={billList}
            allowExcelExport
            allowPdfExport
            allowSorting
            allowResizing
            allowFiltering
            showColumnChooser
            allowReordering
            allowPaging
            allowTextWrap
            allowGrouping
            pageSettings={{ pageSize: 100 }}
            filterSettings={FilterOptions}
            height="calc(100vh - 400px)"
          >
            <ColumnsDirective>
              <ColumnDirective
                field="brNo"
                headerText="Bill No"
                width="150"
                textAlign="Left"
              />
              <ColumnDirective
                field="brDate"
                headerText="Bill Date"
                width="150"
                textAlign="Left"
              />
              <ColumnDirective
                field="partyName"
                headerText="Party Name"
                width="200"
                textAlign="Left"
              />
              <ColumnDirective
                field="billNo"
                headerText="Invoice No"
                width="150"
                textAlign="Left"
              />
              <ColumnDirective
                field="billDate"
                headerText="Invoice Date"
                width="150"
                textAlign="Left"
              />
              <ColumnDirective
                field="totalQty"
                headerText="Total Qty"
                width="150"
                textAlign="Right"
              />
              <ColumnDirective
                field="netAmount"
                headerText="Net Amount"
                width="150"
                textAlign="Right"
                format="N2"
              />
              <ColumnDirective
                headerText="Actions"
                width="150"
                textAlign="Center"
                template={actionTemplate}
              />
            </ColumnsDirective>
            <Inject
              services={[
                Search,
                Toolbar,
                Page,
                Filter,
                Sort,
                Group,
                Resize,
                Reorder,
                ColumnChooser,
                PdfExport,
                ExcelExport,
              ]}
            />
          </GridComponent>
        </ListTemplate>
      </Container>
      <EditDeleteConfirmDialog
        open={isModelOpen}
        onClose={() => setIsModelOpen(false)}
        onConfirm={handleDelete}
        headerTitle="Confirm Delete"
        question="Are you sure you want to delete this Purchase Bill?"
        isEdit={false}
      />
    </>
  );
};

export default PurchaseBillListPage;

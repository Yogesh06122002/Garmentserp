/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, Container, IconButton, Tooltip } from "@mui/material";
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
import { IPOList, POService } from "./POService";
import dayjs from "dayjs";
import { FxDatePicker } from "../../components/FxDatePicker";
import DMYButtons from "../../components/DMYButtons";

const POListPage = () => {
  const [poList, setPoList] = useState<IPOList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [selectedPo, setSelectedPo] = useState<IPOList | null>(null);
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

  const getPOList = useCallback((fromDt: string, toDt: string) => {
    if (fromDt && toDt) {
      setPoList([]);
      gridRef.current?.showSpinner();
      POService.getList(fromDt, toDt)
        .then((res) => {
          setPoList(res.data);
        })
        .catch((reason) => {
          console.log(reason);
        })
        .finally(() => {
          gridRef.current?.hideSpinner();
        });
    }
  }, []);

  useEffect(() => {
    if (maxDate && minDate) {
      const toDt = dayjs(maxDate);
      let fromDt;
      // Check if the currentDate is in April (month() is 0-based, so April = 3)
      if (toDt.month() === 3) {
        const fyStart = dayjs(minDate);
        fromDt = fyStart;
      } else {
        const tempFromDt = toDt.subtract(30, "day");
        const fyStart = dayjs(minDate);
        // Prevent fromDate from going before finyear.fromDate
        fromDt = tempFromDt.isBefore(fyStart) ? fyStart : tempFromDt;
      }
      setFromDate(fromDt);
      setToDate(toDt);
      getPOList(fromDt.format("YYYY-MM-DD"), toDt.format("YYYY-MM-DD"));
    }
  }, []);

  const applyFilter = () => {
    if (fromDate && toDate)
      getPOList(fromDate.format("YYYY-MM-DD"), toDate.format("YYYY-MM-DD"));
  };

  const handleEditClick = (row: IPOList) => {
    navigate(`/purchase/po/${row.poid}`);
  };

  const handleDeleteClick = (row: IPOList) => {
    setSelectedPo(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (selectedPo !== null) {
      POService.deletePO(selectedPo?.poid ?? 0, reason)
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `PO "${selectedPo?.pono}" deleted successfully!`,
            "success",
            () => {
              if (fromDate && toDate) {
                getPOList(
                  fromDate.format("YYYY-MM-DD"),
                  toDate.format("YYYY-MM-DD")
                );
              }
            }
          );
        })
        .catch((error) => {
          if (error.validationErrors) {
            const errorMessage = error.validationErrors
              .map(
                (err: any, index: number) => `${index + 1}:${err.errorMessage}`
              )
              .join("\n");
            showMessageBox("Error", `${errorMessage}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        });
    }
  };

  const onKeyPressed = (args: any) => {
    if (args.keyCode === 13) {
      const grid = gridRef.current;
      if (!grid) return;
      const selectedRowData = grid.getSelectedRecords()[0] as IPOList;
      if (selectedRowData) {
        handleEditClick(selectedRowData);
      }
    }
  };

  const FilterOptions: FilterSettingsModel = {
    type: "Excel",
  };

  const actionTemplate = (params: any) => {
    return (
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
            sx={{
              minWidth: "30px",
              width: "30px",
              borderRadius: "20px",
              ml: 1,
            }}
            color="secondary"
            size="small"
            onClick={() => handleDeleteClick(params)}
          >
            <DeleteIcon fontSize="small" />
          </Button>
        </Tooltip>
      </>
    );
  };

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
        />
      ),
      id: "custom_search",
      align: "left",
    },
    "ColumnChooser",
    {
      template: () => (
        <Tooltip title={"Excel Export"} arrow>
          <IconButton
            onClick={() => {
              if (gridRef.current) {
                gridRef.current.excelExport();
              }
            }}
          >
            <Download />
          </IconButton>
        </Tooltip>
      ),
      id: "excel_export",
      align: "right",
    },
    {
      template: () => (
        <Tooltip title={"PDF Export"} arrow>
          <IconButton
            onClick={() => {
              if (gridRef.current) {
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
                        value: "Purchase Order - (Detail)",
                        position: { x: 200, y: 10 },
                        style: { textBrushColor: "#000000", fontSize: 20 },
                      },
                    ],
                    fromTop: 0,
                    height: 100,
                  },
                };
                gridRef.current.pdfExport(exportProperties);
              }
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
    <React.Fragment>
      <Container maxWidth="lg">
        <ListTemplate
          avatar="PO"
          title="Purchase Orders - (Detail)"
          onCreateClick={() => navigate("/purchase/po")}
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
                onChange={(value) => setFromDate(value)}
                value={dayjs(fromDate)}
                minDate={minDate!}
                maxDate={maxDate!}
              />
              <FxDatePicker
                label="To Date"
                onChange={(value) => setToDate(value)}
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
            <Box>
              <DMYButtons
                setFromDate={setFromDate}
                setToDate={setToDate}
                getData={getPOList}
              />
            </Box>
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
            dataSource={poList}
            allowExcelExport={true}
            allowPdfExport={true}
            allowSorting={true}
            allowResizing={true}
            allowFiltering={true}
            showColumnChooser={true}
            allowReordering={true}
            allowPaging={true}
            allowTextWrap={true}
            allowGrouping={true}
            pageSettings={{ pageSize: 100 }}
            filterSettings={FilterOptions}
            height={"calc(100vh - 400px)"}
          >
            <ColumnsDirective>
              <ColumnDirective field="pono" headerText="PO No" width="150" />
              <ColumnDirective
                field="poDate"
                headerText="PO Date"
                width="150"
                type="date"
                format="dd/MM/yyyy"
              />
              <ColumnDirective
                field="stockType"
                headerText="Department Name"
                width="200"
              />
              <ColumnDirective
                field="ledgerName"
                headerText="Party Name"
                width="200"
              />
              <ColumnDirective
                field="deleveryAt"
                headerText="Delivery At"
                width="200"
              />
              <ColumnDirective
                field="delDueDate"
                headerText="Del Due Date"
                width="200"
                type="date"
                format="dd/MM/yyyy"
              />
              <ColumnDirective
                field="totalPoQty"
                headerText="Total Qty"
                textAlign="Right"
                width="200"
              />
              <ColumnDirective
                field="grossAmt"
                headerText="Amount"
                textAlign="Right"
                width="200"
              />
              <ColumnDirective
                field="netAmt"
                headerText="Net Amount"
                textAlign="Right"
                width="200"
              />
              <ColumnDirective
                headerText="Actions"
                template={actionTemplate}
                textAlign="Center"
                width="200"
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
        question="Are you sure you want to delete this Purchase Order?"
        isEdit={false}
      />
    </React.Fragment>
  );
};

export default POListPage;

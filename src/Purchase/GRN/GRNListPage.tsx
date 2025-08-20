/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { GRNService, IGRNList } from "./GRNService"; 
import dayjs from "dayjs";
import { FxDatePicker } from "../../components/FxDatePicker";
import DMYButtons from "../../components/DMYButtons";

const GRNListPage = () => {
  const [grnList, setGrnList] = useState<IGRNList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [selectedGrn, setSelectedGrn] = useState<IGRNList | null>(null);
  const [fromDate, setFromDate] = useState<dayjs.Dayjs | null>(dayjs().subtract(30, "day"));
  const [toDate, setToDate] = useState<dayjs.Dayjs | null>(dayjs());

  const navigate = useNavigate();
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
  const minDate = sessionData.booksBeginsFrom ? dayjs(sessionData.booksBeginsFrom) : null;
  const maxDate = dayjs();

  const getGRNList = useCallback((fromDt: string, toDt: string) => {
    if (fromDt && toDt) {
      setGrnList([]);
      // gridRef.current?.showSpinner();
      // GRNService.getList(fromDt, toDt, 0)
      //   .then((res) => setGrnList(res.data))
      //   .catch((reason) => console.log(reason))
      //   .finally(() => gridRef.current?.hideSpinner());
    }
  }, []);

  useEffect(() => {
    if (maxDate && minDate) {
      const toDt = dayjs(maxDate);
      let fromDt;
      if (toDt.month() === 3) {
        fromDt = dayjs(minDate);
      } else {
        const tempFromDt = toDt.subtract(30, "day");
        const fyStart = dayjs(minDate);
        fromDt = tempFromDt.isBefore(fyStart) ? fyStart : tempFromDt;
      }
      setFromDate(fromDt);
      setToDate(toDt);
      getGRNList(fromDt.format("YYYY-MM-DD"), toDt.format("YYYY-MM-DD"));
    }
  }, []);

  const applyFilter = () => {
    if (fromDate && toDate)
      getGRNList(fromDate.format("YYYY-MM-DD"), toDate.format("YYYY-MM-DD"));
  };

  const handleEditClick = (row: IGRNList) => {
    navigate(`/purchase/grn/${row.grnID}`);
  };

  const handleDeleteClick = (row: IGRNList) => {
    setSelectedGrn(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (selectedGrn !== null) {
      GRNService.deleteGRN(selectedGrn?.grnID ?? 0, reason)
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `GRN "${selectedGrn?.grnNo}" deleted successfully!`,
            "success",
            () => {
              if (fromDate && toDate) {
                getGRNList(fromDate.format("YYYY-MM-DD"), toDate.format("YYYY-MM-DD"));
              }
            }
          );
        })
        .catch((error) => {
          if (error.validationErrors) {
            const errorMessage = error.validationErrors
              .map((err: any, index: number) => `${index + 1}:${err.errorMessage}`)
              .join("\n");
            showMessageBox("Error", `${errorMessage}`, "error");
          } else {
            showAlert(error.toString(), "error");
          }
        });
    }
  };

  const onKeyPressed = (args: any) => {
    if (args.keyCode === 13) {
      const grid = gridRef.current;
      if (!grid) return;
      const selectedRowData = grid.getSelectedRecords()[0] as IGRNList;
      if (selectedRowData) {
        handleEditClick(selectedRowData);
      }
    }
  };

  const FilterOptions: FilterSettingsModel = {
    type: "Excel",
  };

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
        <Tooltip title={"Excel Export"} arrow>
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
                        value: "GRN - (Detail)",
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
            avatar="GR"
            title="Goods Receipt Notes - (Detail)"
            onCreateClick={() => navigate("/purchase/grn")}
            onRefreshClick={applyFilter}
            onSearchFocus={() => searchInputRef.current?.focus()}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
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
                  getData={getGRNList}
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
              enableStickyHeader
              dataSource={grnList}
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
              height={"calc(100vh - 400px)"}
            >
              <ColumnsDirective>
                <ColumnDirective field="grnNo" headerText="GRN No" width="200" />
                <ColumnDirective field="grnDate" headerText="GRN Date" width="200" />
                <ColumnDirective field="partyName" headerText="Party Name" width="200" />
                <ColumnDirective field="deliveryAt" headerText="Delivery At" width="200" />
                <ColumnDirective field="ourRefNo" headerText="Our Ref No" width="200" />
                <ColumnDirective field="remarks" headerText="Remarks" width="200" />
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
          question="Are you sure you want to delete this GRN?"
          isEdit={false}
        />
    </React.Fragment>
  );
};

export default GRNListPage;

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useRef } from "react";
import { Button, Tooltip, IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { useNavigate } from "react-router-dom";
import { Container } from "@mui/system";
import { ProcessService, IProcessList } from "./ProcessService";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { ListTemplate } from "../../templates/ListTemplate";
import { useSnackBar } from "../../components/SnackBarContext";
import { useMessageBox } from "../../components/MessageBox";
import { SearchInput } from "../../components/SearchInput";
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

const ProcessListPage: React.FC = () => {
  const [rows, setRows] = useState<IProcessList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [selectedProcess, setSelectedProcess] = useState<IProcessList | null>(
    null
  );
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { showAlert } = useSnackBar();
  const { showMessageBox } = useMessageBox();

  const fetchProcesses = () => {
    gridRef.current?.showSpinner();
    ProcessService.getList()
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
    fetchProcesses();
  }, [navigate]);

  const handleDeleteClick = (item: IProcessList) => {
    setSelectedProcess(item);
    setIsModelOpen(true);
  };

  const handleEditClick = (item: IProcessList) => {
    navigate(`/inventory-masters/process/${item.processID}`);
  };

  const handleDialogConfirm = (reason: string) => {
    ProcessService.deleteProcess(selectedProcess?.processID ?? 0, reason)
      .then(() => {
        setIsModelOpen(false);
        showMessageBox(
          "Success",
          `Process "${selectedProcess?.processName}" deleted successfully!`,
          "success",
          fetchProcesses
        );
      })
      .catch((reason) => {
        if (reason.validationErrors) {
          const errorMessage = reason.validationErrors
            .map(
              (err: any, index: number) => `${index + 1}:${err.errorMessage}`
            )
            .join("\n");
          showMessageBox("Error", `${errorMessage}`, "error");
        } else {
          showAlert(reason.toString(), "error");
        }
      });
  };

  const onKeyPressed = (args: any) => {
    if (args.keyCode === 13) {
      const grid = gridRef.current;
      if (!grid) return;
      const selectedRowData = grid.getSelectedRecords()[0] as IProcessList;
      if (selectedRowData) {
        handleEditClick(selectedRowData);
      }
    }
  };

  const FilterOptions: FilterSettingsModel = {
    type: "Excel",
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
          <IconButton onClick={() => gridRef.current?.excelExport()}>
            <DownloadIcon />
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
                        value: "Process Master - (Detail)",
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
            <PictureAsPdfIcon />
          </IconButton>
        </Tooltip>
      ),
      id: "pdf_export",
      align: "right",
    },
  ];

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

  return (
    <>
      <Container maxWidth="lg">
        <ListTemplate
          avatar="PM"
          title="Process Master - (Detail)"
          onCreateClick={() => {
            navigate("/inventory-masters/process");
          }}
          onRefreshClick={fetchProcesses}
          onSearchFocus={() => searchInputRef.current?.focus()}
        >
          <GridComponent
            ref={gridRef}
            loadingIndicator={{ indicatorType: "Spinner" }}
            id="Grid"
            rowHeight={33}
            gridLines="Both"
            keyPressed={onKeyPressed}
            recordDoubleClick={(args) => handleEditClick(args.rowData)}
            enableStickyHeader={true}
            dataSource={rows}
            toolbar={toolbarOptions}
            allowExcelExport={true}
            allowPdfExport={true}
            allowSorting={true}
            allowResizing={true}
            allowFiltering={true}
            showColumnChooser={true}
            allowReordering={true}
            allowPaging={true}
            allowGrouping={true}
            pageSettings={{ pageSize: 100 }}
            filterSettings={FilterOptions}
            height={"calc(100vh - 350px)"}
          >
            <ColumnsDirective>
              <ColumnDirective
                field="processName"
                headerText="Process Name"
                width={200}
                textAlign="Left"
              />
              <ColumnDirective
                field="shortName"
                headerText="Short Name"
                width={150}
                textAlign="Left"
              />
              <ColumnDirective
                field="receiptStockType"
                headerText="Receipt StockType"
                width={200}
                textAlign="Left"
              />
              <ColumnDirective
                field="issueStockType"
                headerText="Issue StockType"
                width={200}
                textAlign="Left"
              />
              <ColumnDirective
                field="rateFor"
                headerText="Rate For"
                width={200}
                textAlign="Left"
              />
              <ColumnDirective
                field="billFor"
                headerText="Bill For"
                width={200}
                textAlign="Left"
              />
              <ColumnDirective
                field="sacCode"
                headerText="SAC Code"
                width={150}
                textAlign="Left"
              />
              <ColumnDirective
                field="isActive"
                headerText="Is Active"
                width={150}
                textAlign="Center"
                type="boolean"
                displayAsCheckBox={true}
              />
              <ColumnDirective
                headerText="Actions"
                width={150}
                template={actionTemplate}
                textAlign="Center"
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
        onConfirm={handleDialogConfirm}
        headerTitle="Delete Process"
        question="Are you sure you want to delete this Process?"
        isEdit={false}
      />
    </>
  );
};

export default ProcessListPage;

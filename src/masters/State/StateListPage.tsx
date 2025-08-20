/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useRef } from "react";
import { Button, Tooltip, IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { useNavigate } from "react-router-dom";
import { Container } from "@mui/system";
import { stateService, IStateList } from "./StateServices";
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

const StateListPage: React.FC = () => {
  const [rows, setRows] = useState<IStateList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [stateData, setStateData] = useState<IStateList | null>(null);
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { showAlert } = useSnackBar();
  const { showMessageBox } = useMessageBox();

  const fetchStates = () => {
    gridRef.current?.showSpinner();
    stateService
      .getStates()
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
    fetchStates();
  }, []);

  const handleDeleteClick = (item: IStateList) => {
    setStateData(item);
    setIsModelOpen(true);
  };

  const handleEditClick = (item: IStateList) => {
    navigate(`/common-masters/state/${item.stateID}`);
  };

  const handleDialogConfirm = (reason: string) => {
    stateService
      .deleteState(stateData?.stateID ?? 0, reason)
      .then(() => {
        setIsModelOpen(false);
        showMessageBox(
          "Success",
          `State "${stateData?.stateName}" Deleted  successfully!`,
          "success",
          fetchStates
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
      const selectedRowData = grid.getSelectedRecords()[0] as IStateList;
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
          <IconButton
            onClick={() => {
              if (gridRef.current) {
                gridRef.current.excelExport();
              }
            }}
          >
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
                        value: "State Master - (Detail)",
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
            sx={{
              minWidth: "30px",
              width: "30px",
              borderRadius: "20px",
            }}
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
          avatar="SM"
          title="State Master - (Detail)"
          onCreateClick={() => {
            navigate("/common-masters/state");
          }}
          onRefreshClick={fetchStates}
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
                field="stateName"
                headerText="State Name"
                minWidth="300"
                textAlign="Left"
              />
              <ColumnDirective
                field="shortName"
                headerText="Short Name"
                minWidth="300"
                textAlign="Left"
              />
              <ColumnDirective
                field="stateCode"
                headerText="State Code"
                minWidth="200"
                textAlign="Left"
              />
              <ColumnDirective
                field="countryName"
                headerText="Country Name"
                minWidth="300"
                textAlign="Left"
              />
              <ColumnDirective
                field="isActive"
                headerText="Is Active"
                minWidth="100"
                textAlign="Center"
                type="boolean"
                displayAsCheckBox={true}
              />
              <ColumnDirective
                headerText="Actions"
                minWidth="150"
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
        headerTitle="Delete State"
        question="Are you sure you want to delete this State?"
        isEdit={false}
      />
    </>
  );
};

export default StateListPage;

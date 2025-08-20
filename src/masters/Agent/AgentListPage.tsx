/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, IconButton, Tooltip } from "@mui/material";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IAgentList, AgentService } from "./AgentService";
import { useNavigate } from "react-router-dom";
import { Container } from "@mui/system";
import { SearchInput } from "../../components/SearchInput";
import { Delete, Download, Edit, PictureAsPdf } from "@mui/icons-material";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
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

const AgentListPage = () => {
  const [agents, setAgents] = useState<IAgentList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [agentData, setAgentData] = useState<IAgentList | null>(null);
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const getAgents = useCallback(() => {
    gridRef.current?.showSpinner();
    AgentService.getList()
      .then((res) => {
        setAgents(res.data);
      })
      .finally(() => {
        gridRef.current?.hideSpinner();
      });
  }, []);

  useEffect(() => {
    getAgents();
  }, [getAgents]);

  const handleEditClick = (row: IAgentList) => {
    navigate(`/common-masters/agent/${row.agentID}`);
  };

  const handleDeleteClick = (row: IAgentList) => {
    setAgentData(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (agentData !== null) {
      AgentService.deleteAgent(agentData?.agentID ?? 0, reason)
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `Agent "${agentData?.agentName}" Deleted  successfully!`,
            "success",
            getAgents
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
    }
  };

  const onKeyPressed = (args: any) => {
    if (args.keyCode === 13) {
      const grid = gridRef.current;
      if (!grid) return;
      const selectedRowData = grid.getSelectedRecords()[0] as IAgentList;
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
                        value: "Agent Master - (Detail)",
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
            <Edit fontSize="small" />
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
            <Delete fontSize="small" />
          </Button>
        </Tooltip>
      </>
    );
  };

  return (
    <React.Fragment>
        <Container maxWidth="lg">
          <ListTemplate
            avatar="AM"
            title="Agent Master - (Detail)"
            onCreateClick={() => {
              navigate("/common-masters/agent");
            }}
            onRefreshClick={getAgents}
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
              dataSource={agents}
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
                  field="agentName"
                  headerText="Agent Name"
                  width="200"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="countryName"
                  headerText="Country Name"
                  width="200"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="stateName"
                  headerText="State Name"
                  width="200"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="districtName"
                  headerText="District Name"
                  width="200"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="panNo"
                  headerText="PAN No"
                  width="200"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="isActive"
                  headerText="Is Active"
                  textAlign="Center"
                  type="boolean"
                  displayAsCheckBox={true}
                />
                <ColumnDirective
                  headerText="Actions"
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
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Agent?"
          isEdit={false}
        />
    </React.Fragment>
  );
};

export default AgentListPage;

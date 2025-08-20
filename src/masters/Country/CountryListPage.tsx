/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";
import { Container } from "@mui/system";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { ListTemplate } from "../../templates/ListTemplate";
import { countryService, ICountry } from "./CountryService";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import {
  ColumnDirective,
  ColumnsDirective,
  Filter,
  FilterSettingsModel,
  GridComponent,
  Group,
  Resize,
  Inject,
  Page,
  Sort,
  Toolbar,
  Search,
  PdfExport,
  ExcelExport,
  ColumnChooser,
  PdfExportProperties,
  Reorder,
} from "@syncfusion/ej2-react-grids";
import { Button, IconButton, Tooltip } from "@mui/material";
import { SearchInput } from "../../components/SearchInput";
import { Download, PictureAsPdf } from "@mui/icons-material";

const CountryListPage: React.FC = () => {
  const [rows, setRows] = useState<ICountry[]>([]);
  const [countryData, setCountryData] = useState<ICountry | null>(null);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const handleDeleteClick = (item: ICountry) => {
    setCountryData(item);
    setIsModelOpen(true);
  };
  const hanldeEditClick = (item: ICountry) => {
    navigate(`/common-masters/country/${item.countryID}`);
  };

  const { showAlert } = useSnackBar();
  const { showMessageBox } = useMessageBox();

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = () => {
    gridRef.current?.showSpinner();
    countryService
      .getCountries()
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

  const handleDialogConfirm = (reason: string) => {
    countryService
      .deleteCountry(countryData?.countryID ?? 0, reason)
      .then(() => {
        setIsModelOpen(false);
        showMessageBox(
          "Success",
          `Country "${countryData?.countryName}" Deleted  successfully!`,
          "success",
          fetchCountries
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
      const selectedRowData = grid.getSelectedRecords()[0] as ICountry;
      if (selectedRowData) {
        hanldeEditClick(selectedRowData);
      }
    }
  };

  const gridRef = useRef<GridComponent | null>(null);

  const FilterOptions: FilterSettingsModel = {
    type: "Excel",
  };
  const toolbarOptions: any[] = [
    {
      template: () => (
        <SearchInput
          inputRef={searchInputRef}
          onChange={(value) => {
            if (gridRef.current) {
              gridRef.current.search(value);
            }
          }}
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
                        value: "Country Master - (Detail)",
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
            onClick={() => hanldeEditClick(params)}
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
          avatar="CM"
          title="Country Master - (Detail)"
          onCreateClick={() => {
            navigate("/common-masters/country");
          }}
          onRefreshClick={fetchCountries}
          onSearchFocus={() => searchInputRef.current?.focus()}
        >
          <GridComponent
            id="Grid"
            rowHeight={33}
            gridLines="Both"
            ref={gridRef}
            keyPressed={onKeyPressed}
            recordDoubleClick={(args) => hanldeEditClick(args.rowData)}
            enableStickyHeader={true}
            loadingIndicator={{ indicatorType: "Spinner" }}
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
            pageSettings={{ pageSize: 100 }}
            filterSettings={FilterOptions}
            height={"calc(100vh - 300px)"}
          >
            <ColumnsDirective>
              <ColumnDirective
                field="countryName"
                headerText="Country Name"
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
        headerTitle="Delete Country"
        question="Are you sure you want to Delete this Country?"
        isEdit={false}
      />
    </>
  );
};

export default CountryListPage;

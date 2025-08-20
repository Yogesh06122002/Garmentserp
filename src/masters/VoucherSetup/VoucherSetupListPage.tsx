/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { VoucherSetupService, IVoucherSetupList } from "./VoucherSetupService";
import {
  Button,
  Container,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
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

const VoucherSetupListPage = () => {
  const [voucherSetups, setVoucherSetups] = useState<IVoucherSetupList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [voucherData, setVoucherData] = useState<IVoucherSetupList | null>(
    null
  );

  const [searchParams] = useSearchParams();
  const currentDate = searchParams.get("currentDate");
  const navigate = useNavigate();
  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const getVoucherSetup = useCallback(() => {
    gridRef.current?.showSpinner();
    VoucherSetupService.getList()
      .then((res) => {
        setVoucherSetups(res.data);
      })
      .catch((reason) => {
        console.log(reason);
      })
      .finally(() => {
        gridRef.current?.hideSpinner();
      });
  }, []);

  useEffect(() => {
    getVoucherSetup();
  }, [getVoucherSetup]);

  const handleEditClick = (row: IVoucherSetupList) => {
    navigate(
      `/common-masters/voucherConfiguration/${row.voucherConfigID}?currentDate=${currentDate}`
    );
  };

  const handleDeleteClick = (row: IVoucherSetupList) => {
    setVoucherData(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (voucherData !== null) {
      VoucherSetupService.deleteVoucherSetup(
        voucherData?.voucherConfigID ?? 0,
        reason
      )
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `Voucher Configuration "${voucherData?.voucherName}" Deleted  successfully!`,
            "success",
            getVoucherSetup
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
      const selectedRowData = grid.getSelectedRecords()[0] as IVoucherSetupList;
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
                        value: "Voucher Configuration - (Detail)",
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
    <React.Fragment>
        <Container maxWidth="lg">
          <ListTemplate
            avatar="VC"
            title="Voucher Configuration - (Detail)"
            onCreateClick={() => {
              navigate("/common-masters/voucherConfiguration");
            }}
            onRefreshClick={getVoucherSetup}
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
              dataSource={voucherSetups}
              toolbar={toolbarOptions}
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
              height={"calc(100vh - 350px)"}
            >
              <ColumnsDirective>
                <ColumnDirective
                  field="voucherName"
                  headerText="Voucher Name"
                  minWidth="300"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="under"
                  headerText="Under"
                  minWidth="300"
                  textAlign="Left"
                />
                <ColumnDirective
                  field="isDefault"
                  headerText="Is Default"
                  minWidth="200"
                  textAlign="Left"
                  type="boolean"
                  displayAsCheckBox={true}
                />
                <ColumnDirective
                  field="showZeros"
                  headerText="Show Zeros"
                  minWidth="200"
                  textAlign="Left"
                  type="boolean"
                  displayAsCheckBox={true}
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
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Voucher Configuration?"
          isEdit={false}
        />
    </React.Fragment>
  );
};

export default VoucherSetupListPage;

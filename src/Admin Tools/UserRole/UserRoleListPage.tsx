/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, IconButton, Tooltip } from "@mui/material";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { IUserRoleList, userRoleService } from "./UserRoleService";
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

const UserRoleListPage: React.FC = () => {
  const [userRoles, setUserRoles] = useState<IUserRoleList[]>([]);
  const [isModelOpen, setIsModelOpen] = useState<boolean>(false);
  const [userRoleData, setUserRoleData] = useState<IUserRoleList | null>(null);

  const gridRef = useRef<GridComponent | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const getUserRoles = useCallback(() => {
    gridRef.current?.showSpinner();
    userRoleService
      .getUserRoles()
      .then((res) => {
        setUserRoles(res.data);
      })
      .finally(() => {
        gridRef.current?.hideSpinner();
      });
  }, []);

  useEffect(() => {
    getUserRoles();
  }, [getUserRoles]);

  const handleEditClick = (row: IUserRoleList) => {
    navigate(`/adminpanel/user_role/${row.userRoleID}`);
  };

  const handleDeleteClick = (row: IUserRoleList) => {
    setUserRoleData(row);
    setIsModelOpen(true);
  };

  const handleDelete = (reason: string) => {
    if (userRoleData !== null) {
      userRoleService
        .deleteUserRole(userRoleData?.userRoleID ?? 0, reason)
        .then(() => {
          setIsModelOpen(false);
          showMessageBox(
            "Success",
            `UserRole "${userRoleData?.userRole}" deleted successfully!`,
            "success",
            getUserRoles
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
      const selectedRowData = grid.getSelectedRecords()[0] as IUserRoleList;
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
                        value: "UserRole Master - (Detail)",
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
          avatar="UR"
          title="UserRole Master - (Detail)"
          onCreateClick={() => {
            navigate("/adminpanel/user_role");
          }}
          onRefreshClick={getUserRoles}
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
            dataSource={userRoles}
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
                field="userRole"
                headerText="User Role Name"
                width="200"
                textAlign="Left"
              />
              <ColumnDirective
                field="under"
                headerText="Under"
                width="200"
                textAlign="Left"
              />
              <ColumnDirective
                field="isActive"
                headerText="Is Active"
                width="150"
                textAlign="Center"
                type="boolean"
                displayAsCheckBox={true}
              />
              <ColumnDirective
                headerText="Actions"
                width="150"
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
        question="Are you sure you want to delete this UserRole?"
        isEdit={false}
      />
    </React.Fragment>
  );
};

export default UserRoleListPage;

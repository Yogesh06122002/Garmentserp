/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tooltip,
  Button,
  CircularProgress,
  Container,
  Card,
  CardHeader,
  Avatar,
  Typography,
  Divider,
  CardContent,
  TableRow,
  TableCell,
  IconButton,
} from "@mui/material";
import { Box, Grid, styled } from "@mui/system";
import React, { useRef, useState } from "react";
import { useFormik } from "formik";
import { BuyerGroupService, IBuyerGroup } from "./BuyerGropService";
import { Add, Delete, Save, Error } from "@mui/icons-material";
import * as Yup from "yup";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import { IDropdownOptions } from "../../shared/shared.models";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FxDataGrid } from "../../components/FxDataGrid";
import { LedgerDropdown } from "../Ledger/LedgerDropdown";
import { deepOrange } from "@mui/material/colors";

export const BuyerGroupPage = React.memo(() => {
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [buyerGrpIDName, setBuyerGrpIDName] = useState<IDropdownOptions>({
    id: 0,
    name: "",
  });
  const buyerGroupNameRef = useRef<HTMLInputElement>(null);
  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: keyof IBuyerGroup;
  } | null>(null);
  const [ledgerData, setLedgerData] = useState<IBuyerGroup | null>(null);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const handleDialogConfirm = () => {
    if (ledgerData?.ledgerID) {
      BuyerGroupService.deleteBuyerGrpRow(ledgerData?.id)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Buyer "${ledgerData.ledgerName}" Deleted  successfully!`,
            "success",
            () => {
              BuyerGroupService.getByID(buyerGrpIDName.id)
                .then((response) => {
                  setValues({ buyerGrpDtl: response.data });
                })
                .finally(() => {
                  setLoading(false);
                });
            }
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

  const handleDelete = (reason: string) => {
    setDelBtnLoading(true);
    BuyerGroupService.deleteBuyerGroup(buyerGrpIDName.id, reason)
      .then(() => {
        setDeleteDialog(false);
        showMessageBox(
          "Success",
          `BuyerGroup "${buyerGrpIDName.name}" Deleted  successfully!`,
          "success",
          () => {
            buyerGroupNameRef.current?.focus();
            setFieldValue("buyerGrpDtl", []);
            setBuyerGrpIDName({ id: 0, name: "" });
          }
        );
      })
      .catch((reason: any) => {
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
      })
      .finally(() => {
        setDelBtnLoading(false);
      });
  };

  const handleDeleteClick = (row: IBuyerGroup, index: number) => {
    if (row.id != 0) {
      setLedgerData(row);
      setDialogOpen(true);
    } else {
      const updatedItems = values.buyerGrpDtl.filter((_, i) => i !== index);
      formik.setFieldValue("buyerGrpDtl", updatedItems);
    }
  };

  const initialValues: { buyerGrpDtl: IBuyerGroup[] } = {
    buyerGrpDtl: [],
  };

  const validationSchema = Yup.object({
    buyerGrpDtl: Yup.array()
      .of(
        Yup.object().shape({
          ledgerID: Yup.number()
            .min(1, "Buyer is required")
            .required("Buyer is required"),
        })
      )
      .test(
        "unique-ledgerID",
        "Duplicate Buyers are not allowed.",
        function (rows) {
          if (!rows) return true;
          const seen = new Set<number>();
          for (const row of rows) {
            if (row.ledgerID === 0) continue; // skip unselected rows
            if (seen.has(row.ledgerID)) {
              return this.createError({
                path: "buyerGrpDtl",
                message: "Duplicate Buyers are not allowed.",
              });
            }
            seen.add(row.ledgerID);
          }
          return true;
        }
      ),
  });

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      setBtnLoading(true);
      BuyerGroupService.createOrUpdateBuyerGroup(values.buyerGrpDtl)
        .then(() => {
          showMessageBox(
            "Success",
            `BuyerGroup has been Saved successfully!`,
            "success",
            () => {
              buyerGroupNameRef.current?.focus();
              setLoading(true);
              setBuyerGrpIDName({
                id: 0,
                name: "",
              });
              setFieldValue("buyerGrpDtl", []);
              setLoading(false);
            }
          );
        })
        .catch((reason: any) => {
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
        })
        .finally(() => {
          setBtnLoading(false);
        });
    },
  });

  const { values, handleBlur, handleSubmit, setFieldValue, errors, setValues } =
    formik;

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const BlinkingIcon = styled(Error)(() => ({
    animation: `blink 1s infinite`,
    "@keyframes blink": {
      "50%": {
        opacity: 0,
      },
    },
  }));

  const saveActions = (
    <>
      <Tooltip title="Click to Save [Ctrl+S]" arrow>
        <Button
          disabled={
            btnLoading ||
            Boolean(errors.buyerGrpDtl) ||
            values.buyerGrpDtl.length === 0
          }
          type="submit"
          variant="contained"
          color="success"
          startIcon={<Save />}
          endIcon={btnLoading ? <CircularProgress size={15} /> : null}
        >
          Save
        </Button>
      </Tooltip>
      <Tooltip title="Click to Delete [Alt+D]" arrow>
        <Button
          disabled={delBtnLoading }
          type="button"
          variant="contained"
          color="error"
          startIcon={<Delete />}
          endIcon={delBtnLoading ? <CircularProgress size={15} /> : null}
          onClick={() => {
            setDeleteDialog(true);
          }}
        >
          Delete
        </Button>
      </Tooltip>
    </>
  );

  const getDetail = (id: number) => {
    BuyerGroupService.getByID(id).then((response) => {
      setFieldValue("buyerGrpDtl", response.data);
    });
  };

  const handleEditChange = (
    index: number,
    field: keyof IBuyerGroup,
    value: any
  ) => {
    setFieldValue(`buyerGrpDtl[${index}].${field}`, value);
  };

  const addRow = () => {
    const newRow: IBuyerGroup = {
      id: 0,
      buyerGrpID: buyerGrpIDName.id,
      buyerGrpName: buyerGrpIDName.name,
      ledgerID: 0,
      ledgerName: "",
      alerts: [],
    };

    const newIndex = values.buyerGrpDtl.length;

    const updatedBuyerGrpDtl = [...values.buyerGrpDtl, newRow];

    setFieldValue("buyerGrpDtl", updatedBuyerGrpDtl);
    setTimeout(() => {
      setEditCell({ rowIndex: newIndex, column: "ledgerName" });
    }, 0);
  };

  return (
      <Container maxWidth="sm" sx={{ p: 4 }}>
        <Card elevation={5}>
          <CardHeader
            avatar={<Avatar sx={{ bgcolor: deepOrange[500] }}>BG</Avatar>}
            title={<Typography variant="h6">Buyer Group Master</Typography>}
          />
          <Divider />
          <CardContent>
            {loading ? (
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                height="650px"
                width="800px"
              >
                <CircularProgress />
              </Box>
            ) : (
              <>
                <form
                  onSubmit={handleSubmit}
                  onKeyDown={handleEnterKeyNavigation}
                >
                  <LedgerDropdown
                    showLabel={true}
                    label={"Buyer Group Name"}
                    value={buyerGrpIDName.id}
                    onBlur={handleBlur}
                    onChange={(_, value) => {
                      if (value) {
                        setFieldValue("buyerGrpDtl", []);
                        setBuyerGrpIDName({ id: value.id, name: value.name });
                        getDetail(value.id);
                      }
                    }}
                    autoFocus
                    inputRef={buyerGroupNameRef}
                  />
                  <Grid sx={{ mt: 1 }}>
                    <FxDataGrid
                      editCell={editCell}
                      setEditCell={setEditCell}
                      stickyHeader
                      showCellBorders
                      columns={[
                        {
                          field: "ledgerName",
                          headerName: "Buyer Name",
                          editable: true,
                          width: 200,
                          renderCell: (row) => row.ledgerName,
                          renderEditCell: (row, index) => (
                            <LedgerDropdown
                              value={row.ledgerID}
                              autoFocus
                              onBlur={() => setEditCell(null)}
                              onChange={(_, value) => {
                                handleEditChange(
                                  index!,
                                  "ledgerName",
                                  value?.name
                                );
                                handleEditChange(index!, "ledgerID", value?.id);
                              }}
                            />
                          ),
                        },
                        {
                          headerName: "Action",
                          editable: true,
                          width: 50,
                          align: "center",
                          headerAlign: "center",
                          renderCell: (row, index) => (
                            <React.Fragment>
                              <IconButton
                                tabIndex={-1}
                                size="small"
                                color="error"
                                onClick={() => handleDeleteClick(row, index!)}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                              {errors.buyerGrpDtl &&
                                index !== undefined &&
                                typeof errors.buyerGrpDtl[index!] ===
                                  "object" &&
                                errors.buyerGrpDtl[index] !== null && (
                                  <Tooltip
                                    arrow
                                    title={
                                      <ol>
                                        {typeof errors.buyerGrpDtl[index] ===
                                          "object" &&
                                          "ledgerID" in
                                            errors.buyerGrpDtl[index] &&
                                          Boolean(
                                            errors.buyerGrpDtl[index].ledgerID
                                          ) && (
                                            <li>
                                              {
                                                errors.buyerGrpDtl[index]
                                                  .ledgerID
                                              }
                                            </li>
                                          )}
                                      </ol>
                                    }
                                  >
                                    <IconButton color="secondary" tabIndex={-1}>
                                      <BlinkingIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                            </React.Fragment>
                          ),
                        },
                      ]}
                      rows={values.buyerGrpDtl}
                      height={300}
                      renderFooterRows={
                        <TableRow>
                          <TableCell colSpan={1} />
                          <TableCell align="right">
                            <Button
                              variant="contained"
                              color="success"
                              disabled={Boolean(
                                errors.buyerGrpDtl &&
                                  errors.buyerGrpDtl.length > 0
                              )}
                              startIcon={<Add fontSize="small" />}
                              onClick={addRow}
                            >
                              Add
                            </Button>
                          </TableCell>
                        </TableRow>
                      }
                    />
                    {errors.buyerGrpDtl &&
                      typeof errors.buyerGrpDtl === "string" && (
                        <Typography color="error">
                          {errors.buyerGrpDtl}
                        </Typography>
                      )}
                  </Grid>

                  <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
                    {saveActions}
                  </Box>
                </form>
                <EditDeleteConfirmDialog
                  open={dialogOpen}
                  onClose={() => setDialogOpen(false)}
                  onConfirm={handleDialogConfirm}
                  headerTitle="Confirm Delete"
                  question="Are you sure you want to delete this Buyer ?"
                  isEdit={true}
                />
                <EditDeleteConfirmDialog
                  open={deleteDialog}
                  onClose={() => setDeleteDialog(false)}
                  onConfirm={handleDelete}
                  headerTitle="Confirm Delete"
                  question="Are you sure you want to delete this Buyer Group?"
                  isEdit={false}
                />
              </>
            )}
          </CardContent>
        </Card>
      </Container>
  );
});

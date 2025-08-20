/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState } from "react";
import { ItemHsnService } from "./ItemHsnService";
import * as Yup from "yup";
import { useFormik } from "formik";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  Tooltip,
  Typography,
} from "@mui/material";
import { Cancel, Save } from "@mui/icons-material";
import { FxDataGrid } from "../../components/FxDataGrid";
import { Container, Grid } from "@mui/system";
import { red } from "@mui/material/colors";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import { StockTypeDropdown } from "../../InventoryMasters/StockType/StockTypeDropdown";
import { HSNDropdown } from "../Hsn/HSNDropdown";

const ItemHsn = React.memo(() => {
  const stockTypeRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const initialValues = {
    stockTypeID: 0,
    stockTypeName: "",
    hsnDtl: [],
  };
  const validationSchema = Yup.object({
    stockTypeID: Yup.number()
      .required("StockType is Required!")
      .positive("StockType is Required.!"),
    stockTypeName: Yup.string().required("StockType is Required!"),
  });

  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: string | number | symbol;
  } | null>(null);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      setBtnLoading(true);
      try {
        await updateHSNList(values.stockTypeName!, values.hsnDtl);
        showMessageBox(
          "Success",
          "Item HSN has been Saved successfully!",
          "success",
          () => {
            formik.resetForm();
            setTimeout(() => {
              stockTypeRef.current?.focus();
            }, 0);
          }
        );
      } catch (reason: any) {
        if (reason.validationErrors) {
          const errorMessage = reason.validationErrors
            .map((err: any) => err.errorMessage)
            .join("\n");
          showMessageBox("Error", errorMessage, "error");
        } else {
          showAlert(reason.toString(), "error");
        }
      } finally {
        setBtnLoading(false);
      }
    },
  });

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const { values, errors, handleBlur, handleSubmit, touched, setFieldValue } =
    formik;

  const handleEditChange = (index: number, field: string, value: any) => {
    setFieldValue(`hsnDtl[${index}].${field}`, value);
  };

  const handleFormKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.ctrlKey && event.key === "s") {
      event.preventDefault();
      formik.handleSubmit();
    } else if (event.altKey && event.key.toLowerCase() === "x") {
      event.preventDefault();
      formik.resetForm();
      stockTypeRef.current?.focus();
    } else {
      handleEnterKeyNavigation(event);
    }
  };

  const saveActions = (
    <>
      <Tooltip title="Click to Save [Ctrl+S]" arrow>
        <Button
          disabled={btnLoading}
          type="submit"
          variant="contained"
          color="success"
          startIcon={<Save />}
          endIcon={btnLoading ? <CircularProgress size={15} /> : null}
        >
          Save
        </Button>
      </Tooltip>
      <Tooltip title="Click to Clear the Form [Alt+X]" arrow>
        <Button
          onClick={() => {
            formik.resetForm();
            stockTypeRef.current?.focus();
          }}
          variant="contained"
          color="error"
          startIcon={<Cancel />}
        >
          Clear
        </Button>
      </Tooltip>
    </>
  );

  const getHSNList = (stockType: string) => {
    setLoading(true);

    let promise: Promise<any>;

    switch (stockType) {
      case "Yarn":
        promise = ItemHsnService.getYarnList();
        break;
      case "Fabric":
        promise = ItemHsnService.getFabricList();
        break;
      case "Pieces":
        promise = ItemHsnService.getPieceList();
        break;
      case "Accessories":
        promise = ItemHsnService.getAccList();
        break;
      default:
        setFieldValue("hsnDtl", []);
        setLoading(false);
        return;
    }

    promise
      .then((response) => {
        setFieldValue("hsnDtl", response.data);
        setTimeout(() => {
          setEditCell({ rowIndex: 0, column: "hsnCode" });
        }, 100);
      })
      .catch(() => {
        setFieldValue("hsnDtl", []);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const updateHSNList = (stockType: string, model: any[]) => {
    switch (stockType) {
      case "Accessories":
        return ItemHsnService.createOrUpdateAcc(model);
      case "Pieces":
        return ItemHsnService.createOrUpdatePiece(model);
      case "Yarn":
        return ItemHsnService.createOrUpdateYarn(model);
      case "Fabric":
        return ItemHsnService.createOrUpdateFabric(model);
      default:
        showAlert("Invalid stock type", "error");
    }
  };

  const getColumns = () => {
    const commonColumns = [
      {
        field: "hsnCode",
        headerName: "HSN Code",
        editable: true,
        renderEditCell: (row: any, index?: number) => (
          <HSNDropdown
            value={row.hsnid}
            onChange={(_, value) => {
              if (index === undefined) return;
              handleEditChange(index, "hsnCode", value?.hsnCode);
              handleEditChange(index, "hsnid", value?.hsnId);
            }}
            onBlur={() => setEditCell(null)}
            autoFocus
          />
        ),
      },
    ];

    switch (values.stockTypeName) {
      case "Accessories":
        return [
          { field: "brandName", headerName: "Brand" },
          { field: "accessoryTypeName", headerName: "Accessory Type" },
          { field: "accTypeDescName", headerName: "Accessory Desc" },
          ...commonColumns,
        ];
      case "Pieces":
        return [
          { field: "brandName", headerName: "Brand" },
          { field: "styleName", headerName: "Style" },
          ...commonColumns,
        ];
      case "Yarn":
        return [{ field: "countName", headerName: "Count" }, ...commonColumns];
      case "Fabric":
        return [
          { field: "fabricTypeName", headerName: "Fabric Type" },
          ...commonColumns,
        ];
      default:
        return commonColumns;
    }
  };

  return (
    <Container maxWidth="lg">
      <Card elevation={5}>
        <CardHeader
          avatar={<Avatar sx={{ bgcolor: red[500] }}>IH</Avatar>}
          title={<Typography variant="h6">Item HSN</Typography>}
        />
        <Divider />
        <CardContent>
          <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
            <Grid container spacing={1}>
              <Grid size={{ xs: 12, sm: 6, md: 6, lg: 3, xl: 3 }}>
                <StockTypeDropdown
                  ref={stockTypeRef}
                  autoFocus
                  showLabel={true}
                  value={values.stockTypeID}
                  onChange={(_, value) => {
                    setFieldValue("stockTypeID", value?.id);
                    setFieldValue("stockTypeName", value?.name);
                    getHSNList(value?.name!);
                  }}
                  error={touched.stockTypeID && Boolean(errors.stockTypeID)}
                  helperText={touched.stockTypeID ? errors.stockTypeID : ""}
                  onBlur={handleBlur}
                />
              </Grid>
              {loading ? (
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  height="650px"
                  width="100%"
                >
                  <CircularProgress />
                </Box>
              ) : (
                <React.Fragment>
                  <Grid size={12}>
                    <FxDataGrid
                      stickyHeader
                      editCell={editCell}
                      setEditCell={setEditCell}
                      showCellBorders
                      columns={getColumns()}
                      rows={values.hsnDtl}
                      height={460}
                    />
                  </Grid>
                </React.Fragment>
              )}
            </Grid>
            <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
              {saveActions}
            </Box>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
});

export default ItemHsn;

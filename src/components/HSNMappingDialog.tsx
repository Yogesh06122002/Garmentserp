import Close from "@mui/icons-material/Close";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { ItemHsnService } from "../StatutoryMasters/ItemHsn/ItemHsnService";
import { useMessageBox } from "./MessageBox";
import { useSnackBar } from "./SnackBarContext";
import useEnterKeyNavigation from "./useEnterKeyNavigation";
import { HSNDropdown } from "../StatutoryMasters/Hsn/HSNDropdown";
import { FxDataGrid } from "./FxDataGrid";
import { Check } from "@mui/icons-material";

interface HSNMapDialogProps {
  open: boolean;
  onClose: () => void;
  stockType: string;
  countID?: number;
  countName?: string;
  fabricTypeID?: number;
  fabricTypeName?: string;
  brandID?: number;
  brandName?: string;
  accTypeID?: number;
  accessoryTypeName?: string;
  accDescID?: number;
  accTypeDescName?: string;
  onSuccess?: (hsnCode: string, hsnId: number) => void;
}

const HSNMappingDialog: React.FC<HSNMapDialogProps> = ({
  open,
  onClose,
  stockType,
  countID,
  countName,
  fabricTypeID,
  fabricTypeName,
  brandID,
  brandName,
  accDescID,
  accTypeDescName,
  accTypeID,
  accessoryTypeName,
  onSuccess,
}) => {
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: any;
  } | null>(null);

  const { showMessageBox } = useMessageBox();
  const { showAlert } = useSnackBar();

  const handleClose = (
    _event: React.MouseEvent<HTMLButtonElement>,
    reason: string = ""
  ) => {
    if (reason !== "backdropClick") {
      onClose();
    }
  };

  const initialValues = {
    countID: countID,
    countName: countName,
    hsnid: 0,
    hsnCode: "",
    fabricTypeID: fabricTypeID,
    fabricTypeName: fabricTypeName,
    brandID: brandID,
    brandName: brandName,
    accTypeID: accTypeID,
    accessoryTypeName: accessoryTypeName,
    accDescID: accDescID,
    accTypeDescName: accTypeDescName,
  };

  const updateHSNList = (stockType: string, model: any) => {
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

  const handleEditChange = (field: string, value: any) => {
    setFieldValue(`${field}`, value);
  };

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setBtnLoading(true);
      try {
        await updateHSNList(stockType, [values]);
        if (onSuccess) {
          onSuccess(values.hsnCode, values.hsnid);
        }
        showMessageBox(
          "Success",
          "Item HSN has been Mapped successfully!",
          "success",
          () => {
            onClose();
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

  const { values, handleSubmit, setFieldValue } = formik;

  type RowType = {
    countID: number | undefined;
    countName: string | undefined;
    hsnid: number;
    hsnCode: string;
    fabricTypeID: number | undefined;
    fabricTypeName: string | undefined;
    brandID: number | undefined;
    brandName: string | undefined;
    accTypeID: number | undefined;
    accessoryTypeName: string | undefined;
    accDescID: number | undefined;
    accTypeDescName: string | undefined;
  };

  interface ColumnDef<T> {
    field: keyof T;
    headerName: string;
    editable?: boolean;
    renderEditCell?: (row: T, index?: number) => JSX.Element;
    width?: number;
  }

  const getColumns = (): ColumnDef<RowType>[] => {
    const commonColumns: ColumnDef<RowType>[] = [
      {
        field: "hsnCode",
        headerName: "HSN Code",
        editable: true,
        width: 250,
        renderEditCell: (row: RowType) => (
          <HSNDropdown
            value={row.hsnid}
            onChange={(_, value) => {
              handleEditChange("hsnCode", value?.hsnCode);
              handleEditChange("hsnid", value?.hsnId);
            }}
            autoFocus
            onBlur={() => setEditCell(null)}
          />
        ),
      },
    ];

    switch (stockType) {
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
          { field: "countName", headerName: "Style" },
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

  useEffect(() => {
    if (open) {
      setEditCell({
        rowIndex: 0,
        column: "hsnCode",
      });
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle
        sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
      >
        <Typography fontSize={"22px"}> Trans Type - {stockType} </Typography>
        <IconButton onClick={handleClose} color="inherit">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <form onSubmit={handleSubmit} onKeyDown={handleEnterKeyNavigation}>
        <DialogContent>
          <FxDataGrid
            stickyHeader
            showCellBorders
            editCell={editCell}
            setEditCell={setEditCell}
            columns={getColumns()}
            rows={[values]}
            height={150}
          />
          <DialogActions>
            <Button
              type="submit"
              color="success"
              variant="contained"
              startIcon={<Check />}
              disabled={btnLoading}
              endIcon={btnLoading ? <CircularProgress size={15} /> : null}
            >
              Confirm
            </Button>
            <Button
              onClick={handleClose}
              color="error"
              variant="contained"
              startIcon={<Close />}
            >
              Cancel
            </Button>
          </DialogActions>
        </DialogContent>
      </form>
    </Dialog>
  );
};

export default HSNMappingDialog;

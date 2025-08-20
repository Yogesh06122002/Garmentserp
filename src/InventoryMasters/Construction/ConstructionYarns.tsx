/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { FormikProps } from "formik";
import { FxDataGrid } from "../../components/FxDataGrid";
import { IConstCounts, IConstFabrics } from "./ConstructionService";
import {
  Button,
  IconButton,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { CountDropdown } from "../StockItem/Count/CountDropdown";
import { Add, Delete, Error } from "@mui/icons-material";
import styled from "@emotion/styled";
interface ConstructionYarnsProps {
  formik: FormikProps<IConstFabrics>;
}

const ConstructionYarns: React.FC<ConstructionYarnsProps> = ({ formik }) => {
  const [editCell, setEditCell] = useState<{
    rowIndex: number;
    column?: keyof IConstCounts;
  } | null>(null);

  const { values, errors, setFieldValue } = formik;

  const handleEditChange = (
    index: number,
    field: keyof IConstCounts,
    value: any
  ) => {
    const updated = [...values.yarns];
    (updated[index] as Record<string, any>)[field] = value;
    setFieldValue("yarns", updated);
  };

  const deleteRow = (index: number) => {
    const updated = values.yarns.filter((_, i) => i !== index);
    setFieldValue("yarns", updated);
  };

  const addRow = () => {
    const currentTotal = values.yarns.reduce(
      (sum: number, row: IConstCounts) => {
        return sum + (typeof row.perc === "number" ? row.perc : 0);
      },
      0
    );

    const remaining = Math.max(0, 100 - currentTotal);

    const newRow: IConstCounts = {
      countName: "",
      countID: 0,
      perc: remaining,
      constFabricID: 0,
    };
    const updated = [...values.yarns, newRow];
    setFieldValue("yarns", updated);
    setTimeout(() => {
      setEditCell({ rowIndex: updated.length - 1, column: "countName" });
    }, 0);
  };

  const BlinkingIcon = styled(Error)(() => ({
    animation: `blink 1s infinite`,
    "@keyframes blink": {
      "50%": {
        opacity: 0,
      },
    },
  }));

  const totalPerc = values.yarns.reduce((acc, row) => {
    const perc = typeof row.perc === "number" ? row.perc : 0;
    return acc + perc;
  }, 0);

  const hasRowErrors = Array.isArray(errors.yarns)
    ? errors.yarns.some(
        (err) => err && typeof err === "object" && (err.countID || err.perc)
      )
    : false;

  const isTotalPercError = totalPerc > 100;

  return (
    <>
      <FxDataGrid
        editCell={editCell}
        setEditCell={setEditCell}
        stickyHeader
        showCellBorders
        columns={[
          {
            field: "countName",
            headerName: "Count Name",
            editable: true,
            renderCell: (row) => row.countName,
            renderEditCell: (row, index) => (
              <CountDropdown
                value={row.countID}
                onChange={(_, value) => {
                  handleEditChange(index!, "countID", value?.id);
                  handleEditChange(index!, "countName", value?.name);
                }}
                autoFocus
              />
            ),
          },
          {
            field: "perc",
            headerName: "Percentage",
            editable: true,
            renderCell: (row) => row.perc,
            renderEditCell: (row, index) => (
              <TextField
                type="number"
                autoFocus
                value={row.perc}
                onChange={(e) => {
                  const { value } = e.target;
                  handleEditChange(
                    index!,
                    "perc",
                    value === "" ? "" : Number(value)
                  );
                }}
              />
            ),
          },
          {
            headerName: "Action",
            editable: false,
            renderCell: (_, index) => (
              <React.Fragment>
                <IconButton
                  tabIndex={-1}
                  size="small"
                  color="error"
                  onClick={() => deleteRow(index!)}
                >
                  <Delete fontSize="small" />
                </IconButton>
                {errors.yarns &&
                  index !== undefined &&
                  typeof errors.yarns[index!] === "object" &&
                  errors.yarns[index] !== null && (
                    <Tooltip
                      arrow
                      title={
                        <ol>
                          {typeof errors.yarns[index] === "object" &&
                            "countID" in errors.yarns[index] &&
                            Boolean(errors.yarns[index].countID) && (
                              <li>{errors.yarns[index].countID}</li>
                            )}
                          {typeof errors.yarns[index] === "object" &&
                            "perc" in errors.yarns[index] &&
                            Boolean(errors.yarns[index].perc) && (
                              <li>{errors.yarns[index].perc}</li>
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
        rows={values.yarns}
        renderFooterRows={
          <TableRow>
            <TableCell align="right" colSpan={1}>
              <Typography variant="subtitle2">Total:</Typography>
            </TableCell>
            <TableCell align="left" colSpan={1}>
              <Typography variant="subtitle2">{totalPerc}%</Typography>
            </TableCell>
            <TableCell align="right">
              <Button
                variant="contained"
                color="success"
                startIcon={<Add fontSize="small" />}
                onClick={addRow}
                disabled={hasRowErrors}
              >
                Add
              </Button>
            </TableCell>
          </TableRow>
        }
      />
      {errors.yarns && typeof errors.yarns === "string" && (
        <Typography color="error">{errors.yarns}</Typography>
      )}
      {isTotalPercError && (
        <Typography color="error" sx={{ mt: 1 }}>
          Total percentage cannot exceed 100
        </Typography>
      )}
    </>
  );
};

export default ConstructionYarns;

/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Tooltip,
  Typography,
  colors,
} from "@mui/material";
import { Add, Delete, Error as ErrorIcon } from "@mui/icons-material";
import { styled } from "@mui/system";
import { FormikProps } from "formik";
import { IConstMesurements, IConstruction } from "./ConstructionService";
import { MeasurementDropdown } from "../StockItem/Measurement/MeasurementDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";

interface ConstructionMesurementsProps {
  formik: FormikProps<IConstruction>;
  styleIndex: number;
}

const BlinkingIcon = styled(ErrorIcon)(() => ({
  animation: `blink 1s infinite`,
  "@keyframes blink": {
    "50%": {
      opacity: 0,
    },
  },
}));

const ConstructionMesurements: React.FC<ConstructionMesurementsProps> = ({
  formik,
  styleIndex,
}) => {
  const { values, setFieldValue, errors } = formik;

  const style = values.styles?.[styleIndex];
  const pieceWights = style?.pieceWeights || [];
  const mesurements: IConstMesurements[] = style?.mesurements || [];

  const [editCell, setEditCell] = useState<{
    row: number;
    size: number;
    field: string;
  } | null>(null);

  const addRow = () => {
    const updated = [...mesurements];
    const newSeqNo = String.fromCharCode(65 + updated.length); // "A", "B", ...

    const newRow: IConstMesurements = {
      styleID: style?.styleID ?? 0,
      seqNo: newSeqNo,
      mesurementID: 0,
      mesurementName: "",
      mesDtl: pieceWights.map((item) => ({
        sizeID: item.sizeID,
        constMesurementID: 0,
        sizeName: item.sizeName,
        mesurementQty: 0,
      })),
    };

    updated.push(newRow);
    setFieldValue(`styles[${styleIndex}].mesurements`, updated);

    setTimeout(() => {
      setEditCell({ row: updated.length - 1, size: -1, field: "mesurementID" });
    }, 0);
  };

  useEffect(() => {
    if (!style) return;

    const updatedMesurements = mesurements.map((row) => {
      const mesDtlMap = new Map(row.mesDtl.map((d) => [d.sizeID, d]));

      const newMesDtl = pieceWights.map((pw) => {
        const existing = mesDtlMap.get(pw.sizeID);
        return {
          sizeID: pw.sizeID,
          sizeName: pw.sizeName,
          constMesurementID: existing?.constMesurementID ?? 0,
          mesurementQty: existing?.mesurementQty ?? 0,
        };
      });

      return { ...row, mesDtl: newMesDtl };
    });

    if (JSON.stringify(updatedMesurements) !== JSON.stringify(mesurements)) {
      setFieldValue(`styles[${styleIndex}].mesurements`, updatedMesurements);
    }
  }, [styleIndex]);

  const deleteRow = (rowIdx: number) => {
    const updated = [...mesurements];
    updated.splice(rowIdx, 1);
    setFieldValue(`styles[${styleIndex}].mesurements`, updated);
  };

  const handleChangeMeasurementIDBoth = (
    rowIdx: number,
    id: number | undefined,
    name: string | undefined
  ) => {
    const updated: IConstMesurements[] = JSON.parse(
      JSON.stringify(mesurements)
    );

    updated[rowIdx].mesurementID = id ?? 0;
    updated[rowIdx].mesurementName = name ?? "";

    setFieldValue(`styles[${styleIndex}].mesurements`, updated);
  };

  const handleChangeQty = (
    rowIdx: number,
    sizeIdx: number,
    value: number | null
  ) => {
    const updated: IConstMesurements[] = JSON.parse(
      JSON.stringify(mesurements)
    );
    updated[rowIdx].mesDtl[sizeIdx].mesurementQty = value;
    setFieldValue(`styles[${styleIndex}].mesurements`, updated);
  };

  const getErrors = (rowIdx: number): Record<string, string> | null => {
    const styleErrors = (errors.styles?.[styleIndex] as any)?.mesurements;
    if (!styleErrors || typeof styleErrors === "string") return null;
    const rowErrors = styleErrors[rowIdx];
    return rowErrors && typeof rowErrors === "object" ? rowErrors : null;
  };

  const formatErrorMessages = (errors: any): string[] => {
    if (typeof errors === "string") return [errors];

    if (Array.isArray(errors)) {
      return errors.flatMap((item) => formatErrorMessages(item));
    }

    if (typeof errors === "object" && errors !== null) {
      return Object.values(errors).flatMap((val) => formatErrorMessages(val));
    }

    return [];
  };

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table
        size="small"
        sx={{
          borderCollapse: "collapse",
          "& .MuiTableCell-root": {
            border: "1px solid #ccc",
          },
        }}
      >
        <TableHead
          sx={{
            "& .MuiTableCell-root": {
              bgcolor: colors.grey[200],
              color: "grey",
            },
          }}
        >
          <TableRow>
            <TableCell>Seq No</TableCell>
            <TableCell>Measurement</TableCell>
            {pieceWights.map((size, idx) => (
              <TableCell align="center" colSpan={1} key={idx}>
                {size.sizeName}
              </TableCell>
            ))}
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {mesurements.map((row, rowIdx) => (
            <TableRow key={`sizes_body_row_${row.seqNo}_${rowIdx}`}>
              <TableCell>{row.seqNo}</TableCell>
              <TableCell
                tabIndex={0}
                onFocus={() =>
                  setEditCell({
                    row: rowIdx,
                    size: -1,
                    field: "mesurementID",
                  })
                }
              >
                {editCell &&
                editCell.row === rowIdx &&
                editCell.field === "mesurementID" ? (
                  <MeasurementDropdown
                    value={row.mesurementID}
                    onChange={(_, value) => {
                      handleChangeMeasurementIDBoth(
                        rowIdx,
                        value?.id,
                        value?.name
                      );
                    }}
                    onBlur={() => setEditCell(null)}
                    autoFocus
                  />
                ) : (
                  <span>{row.mesurementName}</span>
                )}
              </TableCell>
              {row.mesDtl.map((grp, sizeIdx) => (
                <TableCell
                  key={`mesDtl_${rowIdx}_${sizeIdx}`}
                  tabIndex={0}
                  onFocus={() =>
                    setEditCell({
                      row: rowIdx,
                      size: sizeIdx,
                      field: "mesurementQty",
                    })
                  }
                >
                  {editCell?.row === rowIdx &&
                  editCell?.size === sizeIdx &&
                  editCell?.field === "mesurementQty" ? (
                    <FxOutlinedInput
                      type="number"
                      value={grp.mesurementQty}
                      onBlur={() => setEditCell(null)}
                      autoFocus
                      onChange={(e) => {
                        const val = e.target.value;
                        handleChangeQty(
                          rowIdx,
                          sizeIdx,
                          val === "" ? null : parseFloat(val)
                        );
                      }}
                    />
                  ) : (
                    <span>{grp.mesurementQty}</span>
                  )}
                </TableCell>
              ))}
              <TableCell>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => deleteRow(rowIdx)}
                  tabIndex={-1}
                >
                  <Delete fontSize="small" />
                </IconButton>
                {getErrors(rowIdx) && (
                  <Tooltip
                    title={
                      <ol style={{ paddingLeft: 16 }}>
                        {formatErrorMessages(getErrors(rowIdx)).map(
                          (msg, index) => (
                            <li key={index}>{msg}</li>
                          )
                        )}
                      </ol>
                    }
                  >
                    <IconButton color="secondary">
                      <BlinkingIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3 + pieceWights.length} align="right">
              <Button
                onClick={addRow}
                startIcon={<Add />}
                variant="contained"
                size="small"
                color="primary"
              >
                Add Row
              </Button>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      {typeof (errors.styles?.[styleIndex] as any)?.mesurements ===
        "string" && (
        <Typography color="error">
          {(errors.styles?.[styleIndex] as any).mesurements}
        </Typography>
      )}
    </TableContainer>
  );
};

export default ConstructionMesurements;

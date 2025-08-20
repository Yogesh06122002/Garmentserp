/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { FormikProps } from "formik";
import {
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  colors,
  styled,
} from "@mui/material";
import { Add, Delete, Error as ErrorIcon } from "@mui/icons-material";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import {
  IConstruction,
  IConstPieceWgt,
  IConstPiecePartWgt,
} from "./ConstructionService";
import { DiaDropdown } from "../StockItem/Dia/DiaDropdown";
import { IDropdownOptions } from "../../shared/shared.models";
import { SizeDropdown } from "../StockItem/Size/SizeDropdown";

interface ConstructionPieceWgtProps {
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

const ConstructionPieceWgt: React.FC<ConstructionPieceWgtProps> = ({
  formik,
  styleIndex,
}) => {
  const { values, setFieldValue } = formik;
  const style = values.styles?.[styleIndex];
  const fabrics = style?.fabrics || [];
  const pieceWeights: IConstPieceWgt[] = style?.pieceWeights || [];
  const pieceParts = Array.from(
    new Map(
      fabrics
        .flatMap((fab) => fab.parts || [])
        .map((part) => [part.partID, part])
    ).values()
  );
  
  const [editCell, setEditCell] = useState<{
    row: number;
    part: number;
    field: string;
  } | null>(null);

  useEffect(() => {
    const updatedPieceWeights = style?.pieceWeights?.map((size) => {
      const existingPartMap = new Map(size.partWgts.map((p) => [p.partID, p]));

      const updatedPartWgts = pieceParts.map((validPart) => {
        const existing = existingPartMap.get(validPart.partID);
        return (
          existing || {
            partID: validPart.partID,
            partName: validPart.partName,
            isFoldingPart: false,
            knitDiaID: 0,
            knitDia: 0,
            fDiaID: 0,
            fDia: "",
            partWgt: 0,
          }
        );
      });

      const totalWgt = updatedPartWgts.reduce(
        (acc, part) => acc + (Number(part.partWgt) || 0),
        0
      );

      return {
        ...size,
        partWgts: updatedPartWgts,
        TotalWgt: totalWgt,
      };
    });

    if (
      JSON.stringify(updatedPieceWeights) !==
      JSON.stringify(style?.pieceWeights)
    ) {
      setFieldValue(`styles[${styleIndex}].pieceWeights`, updatedPieceWeights);
    }
  }, [styleIndex]);

  const handleSizeChange = (index: number, value?: IDropdownOptions | null) => {
    const updated = [...(pieceWeights || [])];
    updated[index]["sizeID"] = value?.id || 0;
    updated[index]["sizeName"] = value?.name || "";
    setFieldValue(`styles[${styleIndex}].pieceWeights`, updated);
    console.log(value);
  };

  const handlePartWgtChange = (
    index: number,
    partIndex: number,
    field: keyof IConstPiecePartWgt,
    value: any
  ) => {
    const updated = [...(pieceWeights[index].partWgts || [])];
    (updated[partIndex] as any)[field] = value;
    setFieldValue(
      `styles[${styleIndex}].pieceWeights[${index}].partWgts`,
      updated
    );
    const totalWgt = updated.reduce(
      (acc, part) => acc + (Number(part.partWgt) || 0),
      0
    );
    setFieldValue(
      `styles[${styleIndex}].pieceWeights[${index}].TotalWgt`,
      totalWgt
    );
  };

  const addSize = () => {
    const updated = [...pieceWeights];
    const newSize: IConstPieceWgt = {
      sizeID: 0,
      sizeName: "",
      partWgts: pieceParts.map((item) => ({
        partID: item.partID,
        partName: item.partName || "",
        isFoldingPart: false,
        knitDiaID: 0,
        knitDia: "",
        fDiaID: 0,
        fDia: "",
        partWgt: 0,
        constPieceWgtID: 0,
      })),
      TotalWgt: 0,
      constPieceWgtID: 0,
      styleID: 0
    };
    updated.push(newSize);
    setFieldValue(`styles[${styleIndex}].pieceWeights`, updated);
    setTimeout(() => {
      setEditCell({ row: updated.length - 1, part: -1, field: "sizeID" });
    }, 0);
  };

  const deleteRow = (sizeIdx: number) => {
    const updated = [
      ...(formik.values.styles?.[styleIndex]?.pieceWeights ?? []),
    ];
    updated.splice(sizeIdx, 1);
    formik.setFieldValue(`styles[${styleIndex}].pieceWeights`, updated);
  };

  const getErrors = (sizeIdx: number): Record<string, string> | null => {
    const styleErrors = (formik.errors.styles?.[styleIndex] as any)
      ?.pieceWeights;
    if (!styleErrors || typeof styleErrors === "string") return null;

    const rowErrors: Record<string, string> = {};

    const sizeIDError = styleErrors[sizeIdx]?.sizeID;
    if (typeof sizeIDError === "string") {
      rowErrors["Size"] = sizeIDError;
    }

    const partErrors = styleErrors[sizeIdx]?.partWgts;
    if (!partErrors || !Array.isArray(partErrors)) return null;

    partErrors.forEach((err, partIdx) => {
      if (err && typeof err === "object") {
        Object.entries(err).forEach(([key, val]) => {
          rowErrors[`Part ${partIdx + 1} - ${key}`] = val as string;
        });
      }
    });

    return Object.keys(rowErrors).length > 0 ? rowErrors : null;
  };

  const styleErrors = Array.isArray(formik.errors.styles)
    ? formik.errors.styles[styleIndex]
    : undefined;

  const pieceWeightsErrors = Array.isArray(styleErrors?.pieceWeights)
    ? styleErrors.pieceWeights
    : undefined;

  const pieceWeightsArrayError =
    typeof styleErrors?.pieceWeights === "string"
      ? styleErrors.pieceWeights
      : undefined;

  const hasRowError = pieceWeightsErrors?.some(
    (rowErr: any) => !!rowErr && Object.keys(rowErr).length > 0
  );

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
            <TableCell rowSpan={2}>Size</TableCell>
            {pieceParts.map((part, idx) => (
              <TableCell align="center" colSpan={3} key={idx}>
                {part.partName}
              </TableCell>
            ))}
            <TableCell rowSpan={2}>Total Wgt</TableCell>
            <TableCell rowSpan={2}>Actions</TableCell>
          </TableRow>
          <TableRow>
            {pieceParts.map((_, idx) => (
              <React.Fragment key={`parts_header_cell_${styleIndex}_${idx}`}>
                <TableCell>KDia</TableCell>
                <TableCell>FDia</TableCell>
                <TableCell>Pcs Wgt</TableCell>
              </React.Fragment>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {pieceWeights.map((item, index) => (
            <TableRow key={`parts_body_row_${styleIndex}_${index}}`}>
              <TableCell
                tabIndex={0}
                onFocus={() =>
                  setEditCell({ row: index, part: -1, field: "sizeID" })
                }
              >
                {editCell?.row === index &&
                editCell?.part === -1 &&
                editCell?.field === "sizeID" ? (
                  <SizeDropdown
                    value={item.sizeID}
                    onChange={(_, selected) =>
                      handleSizeChange(
                        index,
                        selected as IDropdownOptions | null
                      )
                    }
                    onBlur={() => setEditCell(null)}
                    autoFocus
                  />
                ) : (
                  <span>{item.sizeName}</span>
                )}
              </TableCell>
              {item.partWgts.map((part, idx) => (
                <React.Fragment
                  key={`parts_body_cell_${styleIndex}_${index}_${idx}`}
                >
                  <TableCell
                    tabIndex={0}
                    onFocus={() =>
                      setEditCell({ row: index, part: idx, field: "knitDiaID" })
                    }
                  >
                    {editCell?.row === index &&
                    editCell?.part === idx &&
                    editCell?.field === "knitDiaID" ? (
                      <DiaDropdown
                        value={part.knitDiaID}
                        autoFocus
                        onBlur={() => setEditCell(null)}
                        onChange={(_, selected) => {
                          handlePartWgtChange(
                            index,
                            idx,
                            "knitDiaID",
                            selected?.id
                          );
                          handlePartWgtChange(
                            index,
                            idx,
                            "knitDia",
                            selected?.name
                          );
                        }}
                      />
                    ) : (
                      <span>{part.knitDia}</span>
                    )}
                  </TableCell>
                  <TableCell
                    tabIndex={0}
                    onFocus={() =>
                      setEditCell({ row: index, part: idx, field: "fDiaID" })
                    }
                  >
                    {editCell?.row === index &&
                    editCell?.part === idx &&
                    editCell?.field === "fDiaID" ? (
                      <DiaDropdown
                        value={part.fDiaID}
                        autoFocus
                        onBlur={() => setEditCell(null)}
                        onChange={(_, selected) => {
                          handlePartWgtChange(
                            index,
                            idx,
                            "fDiaID",
                            selected?.id
                          );
                          handlePartWgtChange(
                            index,
                            idx,
                            "fDia",
                            selected?.name
                          );
                        }}
                      />
                    ) : (
                      <span>{part.fDia}</span>
                    )}
                  </TableCell>
                  <TableCell
                    tabIndex={0}
                    autoFocus
                    onFocus={() =>
                      setEditCell({ row: index, part: idx, field: "partWgt" })
                    }
                  >
                    {editCell?.row === index &&
                    editCell?.part === idx &&
                    editCell?.field === "partWgt" ? (
                      <FxOutlinedInput
                        type="number"
                        value={part.partWgt}
                        onBlur={() => setEditCell(null)}
                        autoFocus
                        onChange={(_event) =>
                          handlePartWgtChange(
                            index,
                            idx,
                            "partWgt",
                            _event.target.value
                          )
                        }
                      />
                    ) : (
                      <span>{part.partWgt}</span>
                    )}
                  </TableCell>
                </React.Fragment>
              ))}
              <TableCell>{item.TotalWgt}</TableCell>
              <TableCell>
                {(() => {
                  const rowErrors = getErrors(index!);
                  return (
                    <>
                      <IconButton
                        tabIndex={-1}
                        size="small"
                        color="error"
                        onClick={() => deleteRow(index!)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                      {rowErrors && (
                        <Tooltip
                          title={
                            <ol style={{ paddingLeft: 16 }}>
                              {Object.entries(rowErrors).map(([key, val]) => (
                                <li key={key}>{val}</li>
                              ))}
                            </ol>
                          }
                          arrow
                        >
                          <IconButton color="secondary" tabIndex={-1}>
                            <BlinkingIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </>
                  );
                })()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3 + pieceParts.length * 3} align="right">
              <Button
                onClick={() => addSize()}
                color="primary"
                variant="contained"
                size="small"
                startIcon={<Add fontSize="small" />}
                disabled={!!pieceWeightsArrayError || hasRowError}
              >
                Add Size
              </Button>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      {Array.isArray(formik.errors.styles) &&
        typeof formik.errors.styles[styleIndex]?.pieceWeights === "string" && (
          <Typography color="error">
            {formik.errors.styles[styleIndex].pieceWeights}
          </Typography>
        )}
    </TableContainer>
  );
};

export default ConstructionPieceWgt;

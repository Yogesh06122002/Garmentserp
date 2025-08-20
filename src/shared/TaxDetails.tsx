/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ButtonGroup,
  colors,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import { Box, Grid } from "@mui/system";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import { IAddDed, Round, VoucherClass } from "../shared/shared.models";
import { AddCircle, Delete, Edit } from "@mui/icons-material";
import { AddExpenseDialog } from "../shared/AddDedDialog";

type GroupedResult = {
  taxPerc: number;
  totalTaxAmount: number;
  type: string;
};

export interface TaxDtlProps {
  totalAmount: number;
  taxes: IAddDed[];
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
  taxFieldName: string;
  gstRows: GroupedResult[];
  voucherClass: VoucherClass;
}

export interface TaxDetailsHandle {
  getAssessableAmount: () => number;
  getRoundOffAmount: () => number;
  getNetAmount: () => number;
}

const TaxDetailsComp = forwardRef<TaxDetailsHandle, TaxDtlProps>(
  (
    { totalAmount, taxes, setFieldValue, taxFieldName, voucherClass, gstRows },
    ref
  ) => {
    // const [addDedResult, setAddDedResult] = useState<string>("");
    const [newAdded, setNewAddDed] = useState<boolean>(true);
    const [open, setOpen] = useState<boolean>(false);
    const [currentTax, setCurrentTax] = useState<IAddDed>({
      slNo: 1,
      addDedName: "",
      isPercentage: false,
      flg: "",
      calcMethod: "",
      value: 0,
      amount: 0,
    });

    const voucherClassDtl = voucherClass.voucherClassDtl;

    const expBeforeTax = taxes.filter((s) => s.flg === "BEFORESUBTOTAL");
    const expAfterTax = taxes.filter((s) => s.flg === "AFTERSUBTOTAL");
    const expenses = taxes.filter(
      (s) => s.flg === "BEFORESUBTOTAL" || s.flg === "AFTERSUBTOTAL"
    );
    const incomes = taxes.filter((s) => s.flg === "INCOMES");

    const totalExpense = expenses.reduce(
      (sum, row) => sum + Number(row.amount),
      0
    );

    const totalSubExpenses = expBeforeTax.reduce(
      (sum, row) => sum + Number(row.amount),
      0
    );

    const subTotal = totalAmount + totalSubExpenses;
    const assessableAmount = totalAmount + totalExpense;

    const totalTaxes = gstRows.reduce((sum, row) => {
      return sum + Round(row.totalTaxAmount, 2);
    }, 0);

    const totalIncomes = incomes.reduce(
      (sum, row) => sum + Number(row.amount),
      0
    );

    const actNetAmount = assessableAmount + totalTaxes + totalIncomes;
    const roundOffAmount = Math.round(actNetAmount) - actNetAmount;
    const totalNetAmount = actNetAmount + roundOffAmount;

    const selectedAccLedgers = taxes.map((x) => {
      return x.addDedName;
    });

    const handleDialogClose = () => setOpen(false);

    const handleExpenseEdit = (data: IAddDed) => {
      setCurrentTax(data);
      setOpen(true);
    };

    const removeTax = (slNo: number) => {
      const updatedTaxes = taxes.filter((tax) => tax.slNo !== slNo);
      setFieldValue(taxFieldName, updatedTaxes);
    };

    const handleDialogSubmit = (data: IAddDed) => {
      setFieldValue(taxFieldName, [
        ...taxes.filter((tax) => tax.slNo != data.slNo),
        {
          ...data,
        },
      ]);
      setOpen(false);
    };

    const newExpense: IAddDed = {
      slNo: taxes.length + 1,
      addDedName: "",
      isPercentage: false,
      flg: "AFTERSUBTOTAL",
      calcMethod: "GROSSAMOUNT",
      value: 0,
      amount: 0,
      roundingMethod: "",
    };

    const newExpSubTotal: IAddDed = {
      slNo: taxes.length + 1,
      addDedName: "",
      isPercentage: false,
      flg: "BEFORESUBTOTAL",
      calcMethod: "GROSSAMOUNT",
      value: 0,
      amount: 0,
      roundingMethod: "",
    };

    const newIncome: IAddDed = {
      slNo: taxes.length + 1,
      addDedName: "",
      isPercentage: false,
      flg: "INCOMES",
      calcMethod: "ASSESSABLE",
      value: 0,
      amount: 0,
      roundingMethod: "",
    };

    const handleDialogOpen = (type: string) => {
      if (type === "AFTERSUBTOTAL") {
        setCurrentTax({ ...newExpense });
      } else if (type === "BEFORESUBTOTAL") {
        setCurrentTax({ ...newExpSubTotal });
      } else {
        setCurrentTax({ ...newIncome });
      }
      setOpen(true);
    };

    useImperativeHandle(ref, () => ({
      getAssessableAmount: () => assessableAmount,
      getRoundOffAmount: () => roundOffAmount,
      getNetAmount: () => totalNetAmount,
    }));

    return (
      <>
        <Grid container size={12}>
          <Grid size={10}>
            <Typography variant="subtitle1" align="right">
              <b>Gross Amount :</b>
            </Typography>
          </Grid>
          <Grid size={2}>
            <Typography align="right">
              <b>{Number(totalAmount).toFixed(2)}</b>
            </Typography>
          </Grid>
          {expBeforeTax.map((expBeforeTax, index) => (
            <Grid key={index} size={12} container>
              {expBeforeTax.addDedName !== "Discount On Purchase" && (
                <Grid size={10} textAlign={"right"}>
                  <Box
                    display={"inline-flex"}
                    justifyContent={"center"}
                    alignItems={"center"}
                  >
                    <ButtonGroup>
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => {
                          // setAddDedResult("EXPENSES");
                          setNewAddDed(false);
                          handleExpenseEdit(expBeforeTax);
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => removeTax(expBeforeTax.slNo)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </ButtonGroup>
                    <Typography>
                      {expBeforeTax.isPercentage && expBeforeTax.value ? (
                        <span>
                          {`${expBeforeTax.addDedName} @ ${Number(
                            expBeforeTax.value
                          ).toFixed(2)}% :`}
                        </span>
                      ) : (
                        <span>{`${expBeforeTax.addDedName} :`}</span>
                      )}
                    </Typography>
                  </Box>
                </Grid>
              )}
              {expBeforeTax.addDedName !== "Discount On Purchase" && (
                <Grid size={2}>
                  <Typography align="right">
                    {Number(expBeforeTax.amount).toFixed(2)}
                  </Typography>
                </Grid>
              )}
            </Grid>
          ))}
          {voucherClassDtl.length === 0 && (
            <Grid size={10} textAlign="right">
              <IconButton
                size="small"
                onClick={() => {
                  // setAddDedResult("EXPENSES");
                  setNewAddDed(true);
                  handleDialogOpen("BEFORESUBTOTAL");
                }}
              >
                <AddCircle fontSize="small" />
              </IconButton>
            </Grid>
          )}
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
          <Grid size={10}>
            <Typography align="right">
              <b>Sub Total :</b>
            </Typography>
          </Grid>
          <Grid size={2}>
            <Typography align="right">
              <b>{Number(subTotal).toFixed(2)}</b>
            </Typography>
          </Grid>
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
          {expAfterTax.map((expense, index) => (
            <Grid key={index} size={12} container>
              <Grid size={10} textAlign={"right"}>
                <Box
                  display={"inline-flex"}
                  justifyContent={"center"}
                  alignItems={"center"}
                >
                  <ButtonGroup>
                    <IconButton
                      size="small"
                      color="info"
                      onClick={() => {
                        // setAddDedResult("EXPENSES");
                        setNewAddDed(false);
                        handleExpenseEdit(expense);
                      }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeTax(expense.slNo)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </ButtonGroup>
                  <Typography>
                    {expense.isPercentage && expense.value ? (
                      <span>
                        {`${expense.addDedName} @ ${Number(
                          expense.value
                        ).toFixed(2)}% :`}
                      </span>
                    ) : (
                      <span>{`${expense.addDedName} :`}</span>
                    )}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={2}>
                <Typography align="right">
                  {Number(expense.amount).toFixed(2)}
                </Typography>
              </Grid>
            </Grid>
          ))}
          {voucherClassDtl.length === 0 && (
            <Grid size={10} textAlign="right">
              <IconButton
                size="small"
                onClick={() => {
                  // setAddDedResult("EXPENSES");
                  setNewAddDed(true);
                  handleDialogOpen("AFTERSUBTOTAL");
                }}
              >
                <AddCircle fontSize="small" />
              </IconButton>
            </Grid>
          )}
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
          <Grid size={10}>
            <Typography align="right">
              <b>Assessable Value :</b>
            </Typography>
          </Grid>
          <Grid size={2}>
            <Typography align="right">
              <b>{Number(assessableAmount).toFixed(2)}</b>
            </Typography>
          </Grid>
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
          {incomes.map((income) => (
            <Grid key={income.slNo} size={12} container>
              <Grid size={10}>
                <Typography align="right">
                  <ButtonGroup>
                    <IconButton
                      size="small"
                      onClick={() => {
                        // setAddDedResult("INCOMES");
                        setNewAddDed(false);
                        handleExpenseEdit(income);
                      }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => removeTax(income.slNo)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </ButtonGroup>
                  {income.isPercentage && income.value ? (
                    <span>
                      {`${income.addDedName} @ ${Number(income.value).toFixed(
                        2
                      )}% :`}
                    </span>
                  ) : (
                    <span>{`${income.addDedName} :`}</span>
                  )}
                </Typography>
              </Grid>
              <Grid size={2}>
                <Typography align="right">
                  {Number(income.amount).toFixed(2)}
                </Typography>
              </Grid>
            </Grid>
          ))}
          {voucherClassDtl.length === 0 && (
            <Grid size={10} textAlign="right">
              <IconButton
                size="small"
                onClick={() => {
                  // setAddDedResult("INCOMES");
                  setNewAddDed(true);
                  handleDialogOpen("INCOMES");
                }}
              >
                <AddCircle fontSize="small" />
              </IconButton>
            </Grid>
          )}
          <Grid size={10}>
            <Typography align="right">Round Off :</Typography>
          </Grid>
          <Grid size={2}>
            <Typography align="right">{roundOffAmount.toFixed(2)}</Typography>
          </Grid>
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
          <Grid size={10}>
            <Typography
              fontWeight="bold"
              align="right"
              color={colors.blue[900]}
            >
              Net Amount
            </Typography>
          </Grid>
          <Grid size={2}>
            <Typography
              fontWeight="bold"
              align="right"
              color={colors.blue[900]}
            >
              {totalNetAmount.toFixed(2)}
            </Typography>
          </Grid>
          <Grid size={10} textAlign="right"></Grid>
          <Grid size={2}>
            <Divider sx={{ backgroundColor: "black" }} />
          </Grid>
        </Grid>
        <AddExpenseDialog
          open={open}
          grossAmount={
            currentTax.flg === "BEFORESUBTOTAL"
              ? totalAmount
              : currentTax.flg === "AFTERSUBTOTAL"
              ? subTotal
              : assessableAmount
          }
          data={currentTax}
          newAddDed={newAdded}
          selectedNames={selectedAccLedgers}
          onSubmit={(data) => handleDialogSubmit(data)}
          onClose={handleDialogClose}
        />
      </>
    );
  }
);

export const TaxDetails = React.memo(TaxDetailsComp) as typeof TaxDetailsComp;

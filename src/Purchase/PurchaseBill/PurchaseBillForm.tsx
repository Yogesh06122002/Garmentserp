/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Yup from "yup";
import { useFormik } from "formik";
import { useMessageBox } from "../../components/MessageBox";
import { useSnackBar } from "../../components/SnackBarContext";
import {
  Alert,
  AlertTitle,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { Grid, Box } from "@mui/system";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { FxDatePicker } from "../../components/FxDatePicker";
import {
  IAddDed,
  VoucherClass,
  VoucherSetup,
} from "../../shared/shared.models";
import { Cancel, Close, Delete, Done, Print, Save } from "@mui/icons-material";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import EditDeleteConfirmDialog from "../../components/EditDeleteConfirmDialog";
import {
  IBillYarnDtl,
  IPurBillHeader,
  PurchaseBillService,
} from "./PurchaseBillService";
import { GRNService, IGRNBalanceBillSummary } from "../GRN/GRNService";
import { ILedger, LedgerService } from "../../masters/Ledger/LedgerService";
import { LedgerDropdown } from "../../masters/Ledger/LedgerDropdown";
import BillYarnDtl from "./BillYarnDtl";
import BillFabricDtl from "./BillFabricDtl";
import BillAccDtl from "./BillAccDtl";
import { Round } from "../../shared/shared.models";
import { SharedService } from "../../shared/SharedService";
import { GRNSelection } from "./GRNSelection";
import { TaxDetails, TaxDetailsHandle } from "../../shared/TaxDetails";
import { StockTypeDropdown } from "../../InventoryMasters/StockType/StockTypeDropdown";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface IPurBillFormProps {
  voucherSetupID: number;
  voucherClassID: number;
  date: string;
  id?: number;
  onAfterSubmit?(values: IPurBillHeader): void;
  onOrderDateChange?: (newDate: string) => void;
}

export const PurchaseBillForm: React.FC<IPurBillFormProps> = React.memo(
  ({
    voucherSetupID,
    voucherClassID,
    date,
    id,
    onOrderDateChange,
    onAfterSubmit,
  }) => {
    const firstFocusRef = useRef<HTMLInputElement>(null);
    const [dialogOpen, setDialogOpen] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
    const [delBtnLoading, setDelBtnLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [voucherSetup, setVoucherSetup] = useState<VoucherSetup>();
    const [btnLoading, setBtnLoading] = useState<boolean>(false);
    const [reason, setReason] = useState<string>("");
    const [party, setParty] = useState<ILedger>();
    const [selectionOpen, setSelectionOpen] = useState<boolean>(false);
    const taxRef = useRef<TaxDetailsHandle>(null);

    const [printBtnLoading, setprintBtnLoading] = useState<boolean>(false);
    const [printBRId, setPrintBRID] = useState<number | null>();
    const [voucherClass, setVoucherClass] = useState<VoucherClass>({
      voucherClassID: 0,
      voucherClassName: "",
      stockTypeName: "",
      defStockTypeID: 0,
      active: true,
      voucherClassDtl: [],
    });

    const [currentDate, setCurrentDate] = useState<string>(
      dayjs(date).format("YYYY-MM-DD")
    );

    const sessionData = JSON.parse(localStorage.getItem("sessionData") || "{}");
    const minDate = sessionData.booksBeginsFrom
      ? dayjs(sessionData.booksBeginsFrom)
      : null;
    const maxDate = dayjs();

    const navigate = useNavigate();
    const { showMessageBox } = useMessageBox();
    const { showAlert } = useSnackBar();

    const okButtonRef = useRef<HTMLButtonElement>(null);
    const [msgDialogOpen, setMsgDialogOpen] = useState<boolean>(false);
    const InvoiceNoRef = useRef<HTMLInputElement>(null);
    const [ledgerIncludeID, setLedgerIncludeID] = useState<number>(0);

    const location = useLocation();

    const handleFocus = () => {
      InvoiceNoRef.current?.focus();
    };

    useEffect(() => {
      handleFocus();
    }, [location]);

    const editMode = Boolean(id);

    const initialValues: IPurBillHeader = {
      brid: 0,
      brNo: "",
      brDate: dayjs(currentDate).format("YYYY-MM-DD"),
      voucherSetupID: voucherSetupID,
      voucherClassID: voucherClassID,
      partyID: 0,
      partyName: "",
      billNo: "",
      billDate: dayjs().format("YYYY-MM-DD"),
      panNo: "",
      gstNo: "",
      stockTypeID: 0,
      stockTypeName: "",
      sacCode: "",
      remarks: "",
      totalBillQty: 0,
      balanceQty: 0,
      grossAmount: 0,
      assessableValue: 0,
      roundOff: 0,
      netAmount: 0,
      isOptional: false,
      billYarnDtl: [],
      billFabricDtl: [],
      billAccDtl: [],
      purBillTax: [],
      alerts: [],
    };

    const validationSchema = Yup.object({
      brNo: Yup.string().required("BR No is Required.!").min(1).max(75),
      brDate: Yup.date()
        .typeError("BR Date must be a valid date")
        .required("Effect From is required")
        .min(dayjs(minDate).toDate(), "Date must be on or after " + minDate)
        .max(
          dayjs(maxDate).toDate(),
          "Date must be on or before " + maxDate.format("YYYY-MM-DD")
        ),
      billNo: Yup.string().required("Bill No is Required.!").min(1).max(75),
      partyID: Yup.number().required("Party Name is Required.!"),
      billYarnDtl: Yup.array()
        .of(
          Yup.object().shape({
            // stockItemName: Yup.string().required("Stock Item is required"),
            hsnCode: Yup.string().required("HSN Code is required"),
            rate: Yup.number()
              .required("Price is required")
              .positive("Price must be greater than zero"),
          })
        )
        .min(1, "Minimum one item required.!"),
    });

    const resetForm = () => {
      formik.resetForm({
        values: {
          ...initialValues,
          brDate: values.brDate,
        },
      });
      fetchVoucherSetup();
      fetchTransNo();
      firstFocusRef.current?.focus();
    };

    const formik = useFormik({
      initialValues,
      validationSchema,
      onSubmit: (values) => {
        setBtnLoading(true);
        values.grossAmount = totalAmount;
        values.assessableValue = assessableAmount;
        values.roundOff = roundOffAmount;
        values.netAmount = totalNetAmount;
        (editMode
          ? PurchaseBillService.updatePurchaseBill(values, reason)
          : PurchaseBillService.createPurchaseBill(values)
        )
          .then((response) => {
            setPrintBRID(response.data.id);
            if (onAfterSubmit) {
              onAfterSubmit(formik.values);
            }
            if (response.data.alerts.length === 0) {
              setMsgDialogOpen(true);
              setTimeout(() => {
                okButtonRef.current?.focus();
              }, 0);
            }
          })
          .catch((reason) => {
            console.error(reason);
            if (reason.alerts) {
              const errorMessage = reason.alerts
                .map((err: any) => err.errorMessage)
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

    useEffect(() => {
      setPrintBRID(id);
    }, [id]);

    const handlePrint = async () => {
      try {
        setprintBtnLoading(true);
        const response = await PurchaseBillService.downloadBill(printBRId!);

        const pdfBlob = new Blob([response.data], { type: "application/pdf" });

        const pdfUrl = URL.createObjectURL(pdfBlob);

        window.open(pdfUrl, "_blank");
        setTimeout(() => {
          URL.revokeObjectURL(pdfUrl);
          setprintBtnLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Failed to fetch and display PDF", error);
      }
    };

    const {
      values,
      errors,
      handleChange,
      handleBlur,
      handleSubmit,
      setFieldValue,
    } = formik;

    useEffect(() => {
      if (values.partyID) {
        LedgerService.getByID(values.partyID).then((res) => {
          setParty(res.data);
          setFieldValue("panNo", res.data.panNo);
          setFieldValue("gstNo", res.data.gstNo);
        });
      } else {
        setFieldValue("panNo", "");
        setFieldValue("gstNo", "");
      }
    }, [values.partyID]);

    type GroupedResult = {
      taxPerc: number;
      totalTaxAmount: number;
      type: string;
    };

    const isSameState = sessionData?.stateID === party?.stateID;

    // billYarnDtl Only

    function groupByTaxPerc(items: IBillYarnDtl[]): GroupedResult[] {
      const grouped = items.reduce((acc, item) => {
        if (isSameState) {
          if (!item.hsnCode || item.cgstPerc <= 0 || item.cgstPerc <= 0)
            return acc;
          const cgstKey = `CGST-${item.cgstPerc}`;
          const sgstKey = `SGST-${item.sgstPerc}`;

          if (!acc[cgstKey]) {
            acc[cgstKey] = {
              taxPerc: item.cgstPerc,
              totalTaxAmount: 0,
              type: "CGST",
            };
          }
          acc[cgstKey].totalTaxAmount += item.cgstAmount;

          if (!acc[sgstKey]) {
            acc[sgstKey] = {
              taxPerc: item.sgstPerc,
              totalTaxAmount: 0,
              type: "SGST",
            };
          }
          acc[sgstKey].totalTaxAmount += item.sgstAmount;
        } else {
          if (!item.hsnCode || item.igstPerc <= 0) return acc;

          const igstKey = `IGST-${item.igstPerc}`;

          if (!acc[igstKey]) {
            acc[igstKey] = {
              taxPerc: item.igstPerc,
              totalTaxAmount: 0,
              type: "IGST",
            };
          }
          acc[igstKey].totalTaxAmount += item.igstAmount;
        }

        return acc;
      }, {} as Record<string, GroupedResult>);

      return Object.values(grouped);
    }

    const billYarnDtl = values.billYarnDtl;

    const gstRows = groupByTaxPerc(billYarnDtl);

    useEffect(() => {
      setFieldValue("voucherClassID", voucherClassID);
    }, [voucherClassID]);

    useEffect(() => {
      if (values.voucherClassID) {
        SharedService.getVoucherClassById(values.voucherClassID).then((res) => {
          const data = res.data;
          setVoucherClass(data);
          const voucherClassDtl = data.voucherClassDtl;
          if (voucherClassDtl) {
            const newTaxes: IAddDed[] = voucherClassDtl.map((row, index) => {
              return {
                slNo: index + 1,
                addDedName: row.accLedgerName,
                accLedgerID: row.accLedgerID,
                isPercentage: row.isPercentage,
                value: row.isPercentage ? row.defaultValue : 0,
                amount: !row.isPercentage ? row.defaultValue : 0,
                flg:
                  row.calcMethod === "Total Sales"
                    ? "BEFORESUBTOTAL"
                    : row.calcMethod === "Sub Total"
                    ? "AFTERSUBTOTAL"
                    : "INCOMES",
                roundingMethod: row.roundingMethod,
                voucherClassDtlID: row.voucherClassDtlID,
              };
            });
            setFieldValue("purBillTax", newTaxes);
          }
        });
      } else {
        setVoucherClass({
          voucherClassID: 0,
          voucherClassName: "",
          stockTypeName: "",
          defStockTypeID: 0,
          active: true,
          voucherClassDtl: [],
        });
      }
    }, [values.voucherClassID, location]);

    const preventEdit = values.alerts?.some((alert) => alert.prevent_Edit);

    const preventDelete = values.alerts?.some((alert) => alert.prevent_Delete);

    const fetchTransNo = useCallback(async () => {
      try {
        const response = await SharedService.getTransNo(
          voucherSetupID,
          currentDate!
        );
        if (response && response.data) {
          setFieldValue(`brNo`, response.data.finalTransNo);
        } else {
          setFieldValue(`brNo`, "");
        }
      } catch (err) {
        console.error(err);
      }
    }, [voucherSetupID, currentDate, setFieldValue]);

    const fetchVoucherSetup = useCallback(() => {
      SharedService.getVoucherSetupById(voucherSetupID)
        .then((response) => {
          setVoucherSetup(response.data);
        })
        .catch((err) => {
          console.error(err);
        });
    }, [setFieldValue, voucherSetupID]);

    const onDateChange = useCallback(async () => {
      const date = dayjs(currentDate).format("YYYY-MM-DD");
      if (isValidDateString(date)) {
        if (voucherSetup?.numbering === "Automatic" && !id) {
          fetchTransNo();
        } else if (!id) {
          setFieldValue(`brNo`, "");
        }
      }
    }, [currentDate, fetchTransNo, id, setFieldValue, voucherSetup?.numbering]);

    // const fetchSelectedtem = async (stockItemID: number) => {
    //   try {
    //     const response = await SharedService.getItemDetail(
    //       stockItemID,
    //       0,
    //       values.brDate
    //     );
    //     return response.data;
    //   } catch (err) {
    //     console.error(err);
    //   }
    // };

    // useEffect(() => {
    //   if (billYarnDtl.length > 0) {
    //     billYarnDtl.map(async (row, index) => {
    //       if (values.gType === "WithGST" && row.stockItemID) {
    //         const data = await fetchSelectedtem(row.stockItemID);
    //         if (data) {
    //           if (isSameState) {
    //             handleCellValueChange(index, "sgstPerc", data.taxPerc / 2);
    //             row.sgstPerc = data.taxPerc / 2;
    //             handleCellValueChange(index, "cgstPerc", data.taxPerc / 2);
    //             row.cgstPerc = data.taxPerc / 2;
    //             handleCellValueChange(index, "igstPerc", 0);
    //             row.igstPerc = 0;
    //           } else {
    //             handleCellValueChange(index, "igstPerc", data.taxPerc);
    //             row.igstPerc = data.taxPerc;
    //             handleCellValueChange(index, "sgstPerc", 0);
    //             row.sgstPerc = 0;
    //             handleCellValueChange(index, "cgstPerc", 0);
    //             row.cgstPerc = 0;
    //           }
    //         }
    //       } else {
    //         handleCellValueChange(index, "igstPerc", 0);
    //         row.igstPerc = 0;
    //         handleCellValueChange(index, "sgstPerc", 0);
    //         row.sgstPerc = 0;
    //         handleCellValueChange(index, "cgstPerc", 0);
    //         row.cgstPerc = 0;
    //       }
    //       calcTotal(row);
    //     });
    //   }
    // }, [values.gType]);

    const calculateTotalAmount = () => {
      switch (values.stockTypeName) {
        case "Yarn":
          return values.billYarnDtl.reduce(
            (sum, row) => sum + Round(row.qty * row.rate, 2),
            0
          );
        case "Fabric":
          return values.billFabricDtl.reduce(
            (sum, row) => sum + Round(row.qty * row.rate, 2),
            0
          );
        case "Accessory":
          return values.billAccDtl.reduce(
            (sum, row) => sum + Round(row.qty * row.rate, 2),
            0
          );
        default:
          return 0;
      }
    };

    const totalAmount = calculateTotalAmount();
    const assessableAmount = taxRef.current?.getAssessableAmount() ?? 0;
    const totalNetAmount = taxRef.current?.getNetAmount() ?? 0;
    const roundOffAmount = taxRef.current?.getRoundOffAmount() ?? 0;

    const handleDialogConfirm = (reason: string) => {
      setReason(reason);
      formik.handleSubmit();
      setDialogOpen(false);
    };

    const handleDelete = (reason: string) => {
      setDelBtnLoading(true);
      PurchaseBillService.deletePurBill(values.brid, reason)
        .then(() => {
          setDeleteDialog(false);
          showMessageBox(
            "Success",
            `Purchase Invoice "${formik.values.brNo}" Deleted  successfully!`,
            "success",
            () => {
              navigate(
                `/purchaseBillList?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
              );
            }
          );
        })
        .catch((reason) => {
          if (reason.validationErrors) {
            const validationErrors =
              reason.validationErrors as Yup.ValidationError[];
            showMessageBox("Error.!", `${validationErrors}`, "error");
          } else {
            showAlert(reason.toString(), "error");
          }
        })
        .finally(() => {
          setDelBtnLoading(false);
        });
    };

    useEffect(() => {
      if (id) {
        setLoading(true);
        PurchaseBillService.getByID(id)
          .then((response) => {
            formik.setValues({
              ...response.data,
            });
            console.log("Formik Errors:", errors);
            setLedgerIncludeID(response.data.partyID);
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        formik.setValues(initialValues);
      }
    }, [id]);

    useEffect(() => {
      fetchVoucherSetup();
    }, [fetchVoucherSetup]);

    useEffect(() => {
      onDateChange();
    }, [onDateChange]);

    useEffect(() => {
      const handleKeyPress = (event: KeyboardEvent) => {
        if (event.ctrlKey && event.key === "s") {
          event.preventDefault();
          if (editMode) {
            formik.validateForm().then((errors) => {
              if (Object.keys(errors).length === 0) {
                setDialogOpen(true);
              } else {
                setDialogOpen(false);
              }
            });
          } else {
            formik.handleSubmit();
          }
        }
        if (event.altKey && event.key.toLowerCase() === "x") {
          if (editMode) {
            navigate(
              `/purchaseBillList?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
            );
          } else {
            resetForm();
          }
        }
        if (event.altKey && event.key.toLocaleLowerCase() === "d") {
          if (editMode) {
            setDeleteDialog(true);
          }
        }
        if (event.ctrlKey && event.key === "p") {
          event.preventDefault();
          if (id) {
            setprintBtnLoading(true);
            handlePrint();
          }
        }
      };
      document.addEventListener("keydown", handleKeyPress);
      return () => {
        document.removeEventListener("keydown", handleKeyPress);
      };
    }, [currentDate, editMode, formik, navigate, voucherSetupID]);

    function isValidDateString(dateString: string): boolean {
      const parsedDate = new Date(dateString);
      return !isNaN(parsedDate.getTime());
    }

    const handleDateChange = (value: string) => {
      setFieldValue("brDate", value);
      setCurrentDate(value);
      onOrderDateChange?.(value);
    };

    const enterKeyNavigation = useEnterKeyNavigation();

    const handleMsgDialogClose = (_event: object, reason?: string) => {
      if (reason == "backdropClick") {
        return;
      }
      setMsgDialogOpen(false);
    };

    const handleDialogOk = () => {
      if (!editMode) {
        resetForm();
        setTimeout(() => {
          InvoiceNoRef.current?.focus();
        }, 0);
      } else {
        navigate(
          `/purchaseBillList?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
        );
      }
    };

    const selectedGRNIds = Array.from(
      new Set(billYarnDtl.map((row) => row.grnid))
    );

    const handleGRNSelection = (selectedItems: IGRNBalanceBillSummary[]) => {
      if (!selectedItems) return;

      const selectedGrnIDs = selectedItems.map((row) => row.grnid);

      const updatedDetails = billYarnDtl.filter((item) =>
        selectedGrnIDs.includes(item.grnid)
      );

      const existingGrnIDs = updatedDetails.map((item) => item.grnid);

      const newGrnIDs = selectedGrnIDs.filter(
        (id) => !existingGrnIDs.includes(id)
      );

      if (newGrnIDs.length === 0) {
        setFieldValue("billYarnDtl", updatedDetails);
        return;
      }

      const grnIDsParam = newGrnIDs.join(",");
      const date = dayjs(values.brDate).format("YYYY-MM-DD");

      GRNService.getGRNBalanceDetail(date, grnIDsParam, id || 0).then((res) => {
        const data = res.data;
        if (data) {
          let slNo = updatedDetails.length;

          const result = data.map((row) => {
            slNo += 1;
            const newRow: IBillYarnDtl = {
              brDtlID: 0,
              slNo: slNo,
              grnNo: row.grnNo,
              partyDCNo: row.partyDCNo,
              grnid: row.grnid,
              hsnid: row.hsnid,
              hsnCode: row.hsnCode,
              colourID: row.colourID,
              colourName: row.colourName,
              rate: row.grnPrice,
              grossAmount: Round(row.baseQty * row.grnPrice, 2),
              itemDiscPerc: 0,
              itemDiscAmt: 0,
              expensePerc: 0,
              expenseAmount: 0,
              assessableValue: 0,
              igstPerc: isSameState ? 0 : row.taxPerc,
              igstAmount: isSameState
                ? 0
                : (row.balanceToBillQty * row.grnPrice * row.taxPerc) / 100,
              cgstPerc: isSameState ? row.taxPerc / 2 : 0,
              cgstAmount: isSameState
                ? (row.balanceToBillQty * row.grnPrice * (row.taxPerc / 2)) /
                  100
                : 0,
              sgstPerc: isSameState ? row.taxPerc / 2 : 0,
              sgstAmount: isSameState
                ? (row.balanceToBillQty * row.grnPrice * (row.taxPerc / 2)) /
                  100
                : 0,
              incomePerc: 0,
              incomeAmount: 0,
              netAmount: 0,
              godownID: row.godownID,
              godownName: row.godownName,
              voucherClassDtlID: 0,
              countID: 0,
              countName: "",
              brandID: 0,
              brandname: "",
              sizeID: 0,
              sizeName: "",
              qty: 0,
            };
            return newRow;
          });

          setFieldValue("billYarnDtl", [...updatedDetails, ...result]);
        }
      });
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
        <Tooltip title="Click to Clear the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              resetForm();
              handleFocus();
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

    const updateActions = (
      <>
        <Tooltip title="Click to Update [Ctrl+S]" arrow>
          <Button
            disabled={btnLoading || preventEdit}
            type="button"
            variant="contained"
            color="success"
            startIcon={<Save />}
            endIcon={btnLoading ? <CircularProgress size={15} /> : null}
            onClick={() => {
              formik.validateForm().then((errors) => {
                if (Object.keys(errors).length === 0) {
                  setDialogOpen(true);
                } else {
                  setDialogOpen(false);
                }
              });
            }}
          >
            Update
          </Button>
        </Tooltip>
        <Tooltip title="Click to Print" arrow>
          <Button
            color="secondary"
            variant="contained"
            disabled={printBtnLoading}
            sx={{ ml: 1 }}
            startIcon={<Print />}
            endIcon={printBtnLoading ? <CircularProgress size={15} /> : null}
            onClick={() => {
              handlePrint();
            }}
          >
            Print
          </Button>
        </Tooltip>
        <Tooltip title="Click to Delete [Alt+D]" arrow>
          <Button
            disabled={delBtnLoading || preventDelete}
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
        <Tooltip title="Click to Close the Form[Alt+X]" arrow>
          <Button
            onClick={() => {
              navigate(
                `/purchaseBillList?voucherSetupID=${voucherSetupID}&voucherClassID=${voucherClassID}&currentDate=${currentDate}`
              );
            }}
            variant="contained"
            color="secondary"
            startIcon={<Cancel />}
          >
            Close
          </Button>
        </Tooltip>
      </>
    );

    return loading ? (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="500px"
        width="100%"
      >
        <CircularProgress />
      </Box>
    ) : (
      <>
        <form onKeyDown={enterKeyNavigation} onSubmit={handleSubmit}>
          {values.alerts && values.alerts.length > 0 && (
            <Alert severity="warning">
              <AlertTitle>Alerts :</AlertTitle>
              {values.alerts?.map((alert, index) => (
                <span key={index}>
                  {`${index + 1} : ${alert.errorMessage}`}
                  {values.alerts?.length != index && <br />}
                </span>
              ))}
            </Alert>
          )}
          <Grid container spacing={1} size={12}>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="BR No"
                name="brNo"
                onChange={handleChange}
                readOnly={voucherSetup?.numbering === "Automatic"}
                value={values.brNo}
                error={Boolean(errors.brNo)}
                helperText={errors.brNo}
                inputRef={InvoiceNoRef}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <FxDatePicker
                label="BR Date"
                onChange={(_value) =>
                  handleDateChange(_value?.format("YYYY-MM-DD") || "")
                }
                value={dayjs(values.brDate)}
                error={Boolean(errors.brDate)}
                helperText={errors.brDate}
                minDate={minDate!}
                maxDate={maxDate}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
              <LedgerDropdown
                error={Boolean(errors.partyID)}
                label="Party"
                showLabel
                value={values.partyID}
                includeID={editMode ? ledgerIncludeID : 0}
                onChange={(_event, value) => {
                  setFieldValue("partyID", value?.id);
                  setFieldValue("partyName", value?.name);
                }}
                onBlur={handleBlur}
                helperText={errors.partyID}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 3 }}>
              <StockTypeDropdown
                error={Boolean(errors.stockTypeID)}
                disabled={billYarnDtl.length > 0}
                label="Department"
                showLabel
                value={values.stockTypeID}
                onChange={(_event, value) => {
                  setFieldValue("stockTypeID", value?.id);
                  setFieldValue("stockTypeName", value?.name);
                }}
                onBlur={handleBlur}
                helperText={errors.stockTypeID}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="Bill No"
                name="billNo"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.billNo}
                error={formik.touched.billNo && Boolean(errors.billNo)}
                helperText={
                  formik.touched.billNo && formik.errors.billNo
                    ? formik.errors.billNo
                    : undefined
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 2 }}>
              <FxDatePicker
                label="Bill Date"
                onChange={(_value) => {
                  setFieldValue("billDate", _value?.format("YYYY-MM-DD") || "");
                }}
                value={dayjs(values.billDate)}
                error={Boolean(errors.billDate)}
                helperText={errors.billDate}
                minDate={minDate!}
                maxDate={maxDate}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="PAN No"
                name="panNo"
                value={values.panNo}
                disabled={true}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="GST No"
                name="gstNo"
                value={values.gstNo}
                disabled={true}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 2 }}>
              <FxOutlinedInput
                fullWidth
                label="SAC Code"
                name="sacCode"
                value={values.sacCode}
                onChange={handleChange}
                onBlur={handleBlur}
                error={formik.touched.sacCode && Boolean(errors.sacCode)}
                helperText={
                  formik.touched.sacCode && formik.errors.sacCode
                    ? formik.errors.sacCode
                    : undefined
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 4, lg: 2 }}>
              <Grid size="auto" sx={{ mt: 6 }}>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => setSelectionOpen(true)}
                >
                  GRN Selection
                </Button>
              </Grid>
            </Grid>
          </Grid>
          <Grid>
            {values.stockTypeName === "Yarn" && (
              <BillYarnDtl
                formik={formik}
                totalAmount={totalAmount}
                isSameState={isSameState}
                assessableAmount={assessableAmount}
                totalNetAmount={totalNetAmount}
              />
            )}
            {values.stockTypeName === "Fabric" && (
              <BillFabricDtl formik={formik} totalAmount={totalAmount} />
            )}
            {values.stockTypeName === "Accessory" && (
              <BillAccDtl formik={formik} totalAmount={totalAmount} />
            )}
          </Grid>

          <Grid container size={12} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              <TextField
                label="Remarks"
                name="remarks"
                value={values.remarks}
                onChange={handleChange}
                onBlur={handleBlur}
                multiline
                rows={3}
              />
            </Grid>
            <Grid container size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
              {/* tax Detailes */}
            </Grid>
          </Grid>
          <Box display="flex" justifyContent="flex-end" gap={1} mt={2}>
            {editMode ? updateActions : saveActions}
          </Box>
        </form>
        <EditDeleteConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleDialogConfirm}
          headerTitle="Confirm Update"
          question="Are you sure you want to update this Purchase Invoice?"
          isEdit={true}
        />
        <EditDeleteConfirmDialog
          open={deleteDialog}
          onClose={() => setDeleteDialog(false)}
          onConfirm={handleDelete}
          headerTitle="Confirm Delete"
          question="Are you sure you want to delete this Purchase Invoice?"
          isEdit={false}
        />

        <Dialog open={msgDialogOpen} onClose={handleMsgDialogClose}>
          <DialogTitle display="flex" justifyContent="space-between">
            <Typography variant="h6">Success</Typography>
            <IconButton onClick={() => handleMsgDialogClose}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Alert variant="outlined" security="success">
              Puchase Invoice {editMode ? "Updated" : "Saved"} Successfully{" "}
              {!editMode && ".. Do you want to print the Invoice ?"}
            </Alert>
          </DialogContent>
          <DialogActions>
            <Button
              variant="contained"
              startIcon={<Done />}
              onClick={() => {
                setMsgDialogOpen(false);
                if (!editMode) {
                  //   handlePrint();
                }
                handleDialogOk();
              }}
              color="success"
              ref={okButtonRef}
            >
              {!editMode ? "Yes" : "Ok"}
            </Button>
            {!editMode && (
              <Button
                variant="contained"
                startIcon={<Close />}
                onClick={(_event) => {
                  handleMsgDialogClose(_event);
                  resetForm();
                }}
                color="error"
              >
                No
              </Button>
            )}
          </DialogActions>
        </Dialog>
        <GRNSelection
          open={selectionOpen}
          date={currentDate}
          partyID={values.partyID}
          excludeBRID={id}
          onOk={handleGRNSelection}
          selectedGRNIds={selectedGRNIds}
          onClose={() => setSelectionOpen(false)}
        />
        <TaxDetails
          totalAmount={totalAmount}
          ref={taxRef}
          taxes={values.purBillTax}
          setFieldValue={setFieldValue}
          taxFieldName={"purBillTax"}
          gstRows={gstRows}
          voucherClass={voucherClass}
        />
      </>
    );
  }
);

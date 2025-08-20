import { Close, Check } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  colors,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { SearchInput } from "../../components/SearchInput";
import { Box } from "@mui/system";
import { GRNService, IGRNBalanceBillSummary } from "../GRN/GRNService";

export interface GRNSelectionProps {
  open: boolean;
  date: string;
  partyID?: number;
  selectedGRNIds?: number[];
  excludeBRID?: number;
  onOk?: (values: IGRNBalanceBillSummary[]) => void;
  onClose?: () => void;
}

export const GRNSelection: React.FC<GRNSelectionProps> = ({
  open,
  date,
  partyID,
  selectedGRNIds,
  excludeBRID,
  onOk,
  onClose,
}) => {
  const [checkAll, setCheckAll] = useState<boolean>(false);
  const [rows, setRows] = useState<IGRNBalanceBillSummary[]>([]);
  const [filteredText, setFilteredText] = useState("");
  const selectedRows = rows.filter((x) => x.selected === true);

  const fetchGRN = useCallback(() => {
    const grnDate = dayjs(date).format("YYYY-MM-DD");
    if (open && grnDate && partyID) {
      GRNService.getGRNBalanceSummary(grnDate, partyID, excludeBRID || 0)
        .then((res) => {
          let data = res.data;
          if (selectedGRNIds) {
            data = data.map((x) => ({
              ...x,
              selected: selectedGRNIds.includes(x.grnid),
            }));
          }
          setRows(data);
        })
        .finally(() => {});
    }
  }, [date, open, partyID, excludeBRID, selectedGRNIds]);

  useEffect(() => {
    fetchGRN();
  }, [fetchGRN]);

  useEffect(() => {
    setRows((prev) =>
      prev.map((row) => ({
        ...row,
        ["selected"]: checkAll,
      }))
    );
  }, [checkAll]);

  const handleOkClick = () => {
    onOk?.(selectedRows);
    onClose?.();
  };

  const filteredRows = rows.filter((row) =>
    Object.values(row).some((value) =>
      value?.toString().toLowerCase().includes(filteredText.toLowerCase())
    )
  );

  const handleClose = (
    _event: React.MouseEvent<HTMLButtonElement>,
    reaprocAckn: string = ""
  ) => {
    if (reaprocAckn !== "backdropClick") {
      onClose?.();
    }
  };

  return (
    <Dialog open={open} fullScreen>
      <DialogTitle
        sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
      >
        <Typography fontSize={"22px"}>GRN Selection</Typography>
        <IconButton onClick={handleClose} color="inherit">
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Box width="20%" px={2} pb={1}>
        <SearchInput
          onChange={(value) => {
            setFilteredText(value);
          }}
        ></SearchInput>
      </Box>
      <Divider />
      <DialogContent
        sx={{ p: 1, flexGrow: 1, display: "flex", flexDirection: "column" }}
      >
        <TableContainer
          component={Paper}
          sx={{ flexGrow: 1, overflow: "auto" }}
        >
          <Table size="small" stickyHeader>
            <TableHead
              sx={{
                "& .MuiTableCell-root": {
                  backgroundColor: colors.blue[800],
                  color: "white",
                  border: "1px solid #ccc",
                },
              }}
            >
              <TableRow>
                <TableCell>
                  <Checkbox
                    sx={{
                      p: 0,
                      color: "white",
                      "&.Mui-checked": {
                        color: "orangered",
                      },
                    }}
                    checked={checkAll}
                    onChange={(_event) => {
                      setCheckAll(_event.target.checked);
                    }}
                  />
                </TableCell>
                <TableCell>GRN.No</TableCell>
                <TableCell>GRN Date</TableCell>
                <TableCell>Party DC No</TableCell>
                <TableCell>OrderNo/Job No</TableCell>
                <TableCell>Recd Rls/Bags</TableCell>
                <TableCell>Recd Kgs</TableCell>
                <TableCell>Mtrs/Pcs</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Checkbox
                      sx={{ p: 0 }}
                      checked={Boolean(row["selected"])}
                      onChange={(_event) => {
                        const updatedItem = {
                          ...row,
                          selected: Boolean(_event.target.checked),
                        };

                        setRows((preValues) =>
                          preValues.map((x, idx) =>
                            idx === index ? updatedItem : x
                          )
                        );
                      }}
                    />
                  </TableCell>
                  <TableCell>{row.grnNo}</TableCell>
                  <TableCell>
                    {dayjs(row.grnDate).format("DD-MM-YYYY")}
                  </TableCell>
                  <TableCell>{row.partyDCNo}</TableCell>
                  <TableCell>{row.orderJobNo}</TableCell>
                  <TableCell>{row.recdRlsBags}</TableCell>
                  <TableCell>{row.recdKgs}</TableCell>
                  <TableCell>{row.mtrsPcs}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions>
        <Button
          type="submit"
          color="success"
          variant="contained"
          startIcon={<Check />}
          onClick={handleOkClick}
        >
          Ok
        </Button>
        <Button
          onClick={handleClose}
          color="error"
          variant="contained"
          startIcon={<Close />}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

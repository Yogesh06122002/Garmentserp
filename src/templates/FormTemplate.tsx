import { ReactNode } from "react";
import {
  Card,
  CardHeader,
  CardContent,
  Avatar,
  Button,
  Divider,
  Typography,
  Box,
  Tooltip,
  ButtonGroup,
} from "@mui/material";
import { deepOrange } from "@mui/material/colors";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import {
  Add,
  CompareArrows,
  ImportExport,
  KeyboardArrowRight,
  KeyboardDoubleArrowRight,
  Search,
} from "@mui/icons-material";

export interface FormTemplateProps {
  avatar?: string;
  title?: string;
  editMode?: boolean;
  isImportReq?: boolean;
  onFirstRecordClick?(): void;
  onPreviousRecordClick?(): void;
  onNextRecordClick?(): void;
  onLastRecordClick?(): void;
  onNewClick?(): void;
  onDeleteClick?(): void;
  onEscapeKeyPress?(): void;
  onImportClick?(): void;
  onChangeVoucher?(): void;
  children: ReactNode;
}

export const FormTemplate = ({ ...props }: FormTemplateProps) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey && event.key === "Home") {
      props.onFirstRecordClick?.();
    } else if (event.key === "PageUp") {
      event.preventDefault();
      if (props.editMode) {
        props.onPreviousRecordClick?.();
      } else {
        props.onLastRecordClick?.();
      }
    } else if (event.key === "PageDown" && props.editMode) {
      event.preventDefault();
      props.onNextRecordClick?.();
    } else if (event.ctrlKey && event.key === "End" && props.editMode) {
      props.onLastRecordClick?.();
    } else if (event.key === "Escape") {
      props.onEscapeKeyPress!();
    } else if (
      event.altKey &&
      event.key.toLowerCase() === "c" &&
      props.editMode
    ) {
      props.onNewClick!();
    } else if (event.altKey && event.key === "d" && props.editMode) {
      if (props.onDeleteClick) {
        props.onDeleteClick();
      }
    } else if (event.altKey && event.key === "v") {
      if (props.onChangeVoucher) {
        props.onChangeVoucher();
      }
    }
  };

  return (
    <div onKeyDown={handleKeyDown}>
      <Card elevation={5}>
        <CardHeader
          avatar={
            props.avatar ? (
              <Avatar sx={{ bgcolor: deepOrange[500] }}>{props.avatar}</Avatar>
            ) : null
          }
          action={
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, m: 1 }}>
              {props.onChangeVoucher && (
                <Tooltip title="Click to Change Voucher[Alt+V]" arrow>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={props.onChangeVoucher}
                    startIcon={<CompareArrows />}
                    color="secondary"
                  >
                    Change Voucher
                  </Button>
                </Tooltip>
              )}
              {props.isImportReq && (
                <Tooltip title="Click to Import File" arrow>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={props.onImportClick}
                    startIcon={<ImportExport />}
                  >
                    Import
                  </Button>
                </Tooltip>
              )}
              <ButtonGroup variant="contained" size="small">
                {props.onFirstRecordClick && (
                  <Tooltip title="Click to Edit First Record[Ctrl+Home]" arrow>
                    <Button
                      onClick={props.onFirstRecordClick}
                      sx={{
                        minWidth: "30px",
                        height: "30px",
                        padding: "2px",
                      }}
                    >
                      <KeyboardDoubleArrowLeftIcon />
                    </Button>
                  </Tooltip>
                )}
                {props.onPreviousRecordClick && props.onLastRecordClick && (
                  <Tooltip title="Click to Edit Previous Record[PageUp]" arrow>
                    <Button
                      onClick={
                        props.editMode
                          ? props.onPreviousRecordClick
                          : props.onLastRecordClick
                      }
                      sx={{
                        minWidth: "30px",
                        height: "30px",
                        padding: "2px",
                      }}
                    >
                      <KeyboardArrowLeftIcon />
                    </Button>
                  </Tooltip>
                )}
                {props.editMode && props.onNextRecordClick && (
                  <Tooltip title="Click to Edit Next Record[PageDown]" arrow>
                    <Button
                      onClick={props.onNextRecordClick}
                      sx={{
                        minWidth: "30px",
                        height: "30px",
                        padding: "2px",
                      }}
                    >
                      <KeyboardArrowRight />
                    </Button>
                  </Tooltip>
                )}
                {props.editMode && props.onLastRecordClick && (
                  <Tooltip title="Click to Edit Last Record[Ctrl+End]" arrow>
                    <Button
                      onClick={props.onLastRecordClick}
                      sx={{
                        minWidth: "30px",
                        height: "30px",
                        padding: "2px",
                      }}
                    >
                      <KeyboardDoubleArrowRight />
                    </Button>
                  </Tooltip>
                )}
              </ButtonGroup>

              {props.editMode && props.onNewClick && (
                <Tooltip title=" Click to New [Alt+C]" arrow>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Add />}
                    onClick={props.onNewClick}
                  >
                    New
                  </Button>
                </Tooltip>
              )}
              {props.onEscapeKeyPress && (
                <Tooltip title="Click to Search Records [Esc]" arrow>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={props.onEscapeKeyPress}
                    startIcon={<Search />}
                  >
                    Search
                  </Button>
                </Tooltip>
              )}
            </Box>
          }
          title={<Typography variant="h6">{props.title}</Typography>}
        />
        <Divider />
        <CardContent>{props.children}</CardContent>
      </Card>
    </div>
  );
};

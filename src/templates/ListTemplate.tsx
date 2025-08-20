import {
  Avatar,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Tooltip,
  Typography,
} from "@mui/material";
import { red } from "@mui/material/colors";
import RefreshIcon from "@mui/icons-material/Refresh";
import { ReactNode, useEffect, useRef } from "react";
import { Add } from "@mui/icons-material";

export interface ListTemplateProps {
  avatar?: string;
  title: string;
  onCreateClick(): void;
  onRefreshClick(): void;
  onSearchFocus?(): void;
  children?: ReactNode;
}

export const ListTemplate = ({ ...props }: ListTemplateProps) => {

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const firstInput = containerRef.current?.querySelector<HTMLElement>(
      'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    firstInput?.focus();
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      props.onCreateClick();
    } else if (event.altKey && event.key.toLocaleLowerCase() === "r") {
      event.preventDefault();
      props.onRefreshClick();
    } else if (
      event.altKey &&
      event.key.toLowerCase() === "s" &&
      props.onSearchFocus
    ) {
      event.preventDefault();
      props.onSearchFocus();
    }
  };

  return (
    <div ref={containerRef}
      onKeyDown={handleKeyDown}>
      <Card elevation={5}>
        <CardHeader
          avatar={
            props.avatar ? (
              <Avatar sx={{ bgcolor: red[500] }}>{props.avatar}</Avatar>
            ) : null
          }
          title={<Typography variant="h6">{props.title || "Title"}</Typography>}
          action={
            <ButtonGroup
              sx={{ m: 1 }}
              variant="contained"
              color="primary"
              size="small"
            >
              <Tooltip title="Create New[Alt+C]" arrow>
                <Button startIcon={<Add />} onClick={props.onCreateClick}>
                  New
                </Button>
              </Tooltip>
              <Tooltip title="Refresh[Alt+R]" arrow>
                <Button
                  startIcon={<RefreshIcon />}
                  onClick={props.onRefreshClick}
                >
                  Refresh
                </Button>
              </Tooltip>
            </ButtonGroup>
          }
        />
        <Divider />
        <CardContent>{props.children}</CardContent>
      </Card>
    </div>
  );
};


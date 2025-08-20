import React, { useRef, useState } from "react";
import {
  Box,
  Tabs,
  Tab,
  IconButton,
  Paper,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Button,
  Avatar,
  Tooltip,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  HighlightOff,
  Add,
  Cancel,
  Close,
  AddCircleOutline,
} from "@mui/icons-material";
import { deepOrange } from "@mui/material/colors";
import { FormikProps } from "formik";

import ConstructionFabrics from "./ConstructionFabrics";
import { IConstruction, IConstStyles } from "./ConstructionService";
import { IDropdownOptions } from "../../shared/shared.models";
import { StyleDropdown } from "../StockItem/StyleForm/StyleDropdown";
import ConstructionProcRate from "./ConstructionProcRate";
import ConstructionAccessories from "./ConstructionAccessories";
import ConstructionPieceWgt from "./ConstructionPieceWgt";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import ConstructionStylePack from "./ConstructionStylePack";
import ConstructionMeasurement from "./ConstructionMeasurement";

interface ConstructionStylesProps {
  formik: FormikProps<IConstruction>;
}

const ConstructionStyles: React.FC<ConstructionStylesProps> = React.memo(
  ({ formik }) => {
    const [styleTabIndex, setStyleTabIndex] = useState(0);
    const [verticalTabIndex, setVerticalTabIndex] = useState(0);
    const [styleDialogOpen, setStyleDialogOpen] = useState(false);
    const [newStyle, setNewStyle] = useState<IDropdownOptions | null>(null);
    const styleNameRef = useRef<HTMLInputElement>(null);

    const { values, setFieldValue } = formik;
    const styles = values.styles || [];
    const currentStyle = styles[styleTabIndex] || styles[0];

    const handleEnterKeyNavigation = useEnterKeyNavigation();

    const handleAddDialogConfirm = () => {
      if (newStyle) {
        if (styles.some((s) => s.styleID === newStyle.id)) {
          alert("Style already added.");
          return;
        }

        const style: IConstStyles = {
          styleID: newStyle.id,
          styleName: newStyle.name,
          isComboPack: false,
          fabrics: [],
          brandID: formik.values.brandID,
          comboStyleID: 0,
          comboStyleName: "",
        };

        const updated = [...styles, style];
        setFieldValue("styles", updated);
        setStyleTabIndex(updated.length - 1);
      }
      setStyleDialogOpen(false);
    };

    const handleRemoveStyle = (index: number) => {
      const updated = [...styles];
      updated.splice(index, 1);
      setFieldValue("styles", updated);

      setTimeout(() => {
        const newIndex = Math.max(0, Math.min(index, updated.length - 1));
        setStyleTabIndex(newIndex);
      }, 0);
    };

    const verticalTabs = [
      "Style Detail",
      "Fabric Detail",
      "Piece Weight",
      "Bill Of Material",
      "Measurements",
      "Packing Detail",
      "Process Rate",
    ];

    return (
      <>
        {values.brandID != 0 && (
          <Paper sx={{ p: 0, border: "1px solid #ccc" }}>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Tabs
                value={Math.min(styleTabIndex, styles.length - 1)}
                onChange={(_, newIndex) => {
                  setStyleTabIndex(newIndex);
                }}
                variant="scrollable"
                scrollButtons="auto"
              >
                {styles.map((style, index) => (
                  <Tab
                    key={`${style.styleID}-${index}`}
                    label={
                      <Box display="flex" alignItems="center">
                        {style.styleName || `Style ${index + 1}`}
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveStyle(index);
                          }}
                        >
                          <HighlightOff fontSize="small" />
                        </IconButton>
                      </Box>
                    }
                  />
                ))}
              </Tabs>
              <Tooltip title="Add Style">
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={() => {
                    setNewStyle(null);
                    setStyleDialogOpen(true);
                  }}
                  startIcon={<AddCircleOutline />}
                  sx={{ m: 1 }}
                >
                  Add Style
                </Button>
              </Tooltip>
            </Box>

            {styles.length > 0 && currentStyle && (
              <Box
                display="flex"
                borderTop={1}
                borderColor="divider"
                maxHeight={500}
                overflow="hidden"
              >
                <Tabs
                  orientation="vertical"
                  value={verticalTabIndex}
                  onChange={(_, newIndex) => setVerticalTabIndex(newIndex)}
                  sx={{ borderRight: 1, borderColor: "divider", minWidth: 200 }}
                >
                  {verticalTabs.map((label, index) => (
                    <Tab key={index} label={label} />
                  ))}
                </Tabs>

                <Box
                  sx={{
                    flexGrow: 1,
                    p: 2,
                    overflow: "auto",
                    maxHeight: "100%",
                    borderLeft: "1px solid #ccc",
                  }}
                >
                  {verticalTabIndex === 0 && (
                    <Box display="flex" gap={1} mb={2}>
                      <FormControlLabel
                        label="Is Combo Pack"
                        control={
                          <Checkbox
                            checked={currentStyle.isComboPack}
                            onChange={(e) => {
                              setFieldValue(
                                `styles[${styleTabIndex}].isComboPack`,
                                e.target.checked
                              );
                              if (currentStyle.isComboPack != true) {
                                setFieldValue(
                                  `styles[${styleTabIndex}].comboStyleID`,
                                  0
                                );
                                setFieldValue(
                                  `styles[${styleTabIndex}].comboStyleName`,
                                  ""
                                );
                              }
                            }}
                          />
                        }
                      />
                      {currentStyle.isComboPack === true && (
                        <StyleDropdown
                          showLabel={true}
                          value={currentStyle.comboStyleID}
                          onChange={(_, value) => {
                            setFieldValue(
                              `styles[${styleTabIndex}].comboStyleID`,
                              value?.id
                            );
                            setFieldValue(
                              `styles[${styleTabIndex}].comboStyleName`,
                              value?.name
                            );
                          }}
                          sx={{ width: 400 }}
                          label="Combo Style"
                        />
                      )}
                    </Box>
                  )}
                  {verticalTabIndex === 1 && (
                    <>
                      <ConstructionFabrics
                        formik={formik}
                        styleIndex={styleTabIndex}
                      />
                    </>
                  )}

                  {verticalTabIndex === 2 && (
                    <ConstructionPieceWgt
                      formik={formik}
                      styleIndex={styleTabIndex}
                    />
                  )}
                  {verticalTabIndex === 3 && (
                    <ConstructionAccessories
                      formik={formik}
                      styleIndex={styleTabIndex}
                    />
                  )}
                  {verticalTabIndex === 4 && (
                    <ConstructionMeasurement
                      formik={formik}
                      styleIndex={styleTabIndex}
                    />
                  )}
                  {verticalTabIndex === 5 && (
                    <ConstructionStylePack
                      formik={formik}
                      styleIndex={styleTabIndex}
                    />
                  )}
                  {verticalTabIndex === 6 && (
                    <ConstructionProcRate
                      formik={formik}
                      styleIndex={styleTabIndex}
                    />
                  )}
                </Box>
              </Box>
            )}

            {styles.length === 0 && (
              <Typography variant="body2" p={2}>
                No styles added. Click ➕ to add.
              </Typography>
            )}
          </Paper>
        )}

        <Dialog
          open={styleDialogOpen}
          onClose={() => setStyleDialogOpen(false)}
          fullWidth
          TransitionProps={{
            onEntered: () => {
              styleNameRef.current?.focus();
            },
          }}
          onKeyDown={handleEnterKeyNavigation}
        >
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 1,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ bgcolor: deepOrange[500] }}>SS</Avatar>
              <Typography variant="h6">Select Style</Typography>
            </Box>
            <IconButton onClick={() => setStyleDialogOpen(false)} tabIndex={-1} color="error">
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <StyleDropdown
              showLabel
              autoFocus
              inputRefFocus={styleNameRef}
              value={newStyle?.id}
              onChange={(_e, selected) => {
                if (selected) {
                  setNewStyle({
                    id: selected.id || 0,
                    name: selected.name || "",
                  });
                } else {
                  setNewStyle(null);
                }
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleAddDialogConfirm}
              variant="contained"
              color="success"
              disabled={!newStyle}
              startIcon={<Add />}
            >
              Add
            </Button>
            <Button
              onClick={() => setStyleDialogOpen(false)}
              variant="contained"
              color="error"
              startIcon={<Cancel />}
              tabIndex={-1}
            >
              Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }
);

export default ConstructionStyles;

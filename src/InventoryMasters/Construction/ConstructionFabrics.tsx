import React, { useRef, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  MenuItem,
  Select,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Divider,
  FormLabel,
  ListItemAvatar,
  Chip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { FormikProps, useFormik } from "formik";
import { IConstFabrics, IConstruction } from "./ConstructionService";
import { Grid, Stack } from "@mui/system";
import * as Yup from "yup";
import { deepOrange } from "@mui/material/colors";
import { Cancel, Close, Save, Image } from "@mui/icons-material";
import useEnterKeyNavigation from "../../components/useEnterKeyNavigation";
import { FabricTypeDropdown } from "../StockItem/FabricType/FabricTypeDropdown";
import { FxOutlinedInput } from "../../components/FxOutlinedInput";
import { ColourDropdown } from "../StockItem/Colour/ColourDropdown";
import { IDropdownOptions } from "../../shared/shared.models";
import ConstructionYarns from "./ConstructionYarns";
import { PartDropdown } from "../StockItem/Part/PartDropdown";
import { GaugeDropdown } from "../StockItem/Gauge/GaugeDropdown";

interface ConstructionFabricsProps {
  formik: FormikProps<IConstruction>;
  styleIndex: number;
}

const bleachingOptions = ["Winch", "Soft flow"];
const finishingOptions = ["Calendaring", "Compacting"];
const finishingTypeOptions = ["Roll", "Flat"];

const ConstructionFabrics: React.FC<ConstructionFabricsProps> = ({
  formik,
  styleIndex,
}) => {
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<"edit" | "add">("edit");
  const fabricNameRef = useRef<HTMLInputElement>(null);

  const handleEnterKeyNavigation = useEnterKeyNavigation();

  const initialValues: IConstFabrics = {
    fabricTypeID: 0,
    fabricType: "",
    texOrGsm: 0,
    knittingMachines: "",
    bleachingOrDying: "",
    noOfColours: 1,
    gaugeID: 0,
    gauge: "",
    finishing: "",
    finishType: "",
    yarns: [],
    fabricColours: [],
    parts: [],
    constFabricID: 0,
    styleID: 0,
  };

  const validationSchema = Yup.object({
    fabricTypeID: Yup.number()
      .min(1, "Fabric Type is Required!")
      .required("Fabric Type is Required!"),
    texOrGsm: Yup.number()
      .typeError("Tex / GSM must be a number")
      .min(0)
      .max(1000)
      .required("Tex Or Gsm is Required!"),
    gaugeID: Yup.number()
      .typeError("Gauge must be a number")
      .min(1, "Gauge is Required!")
      .max(1000)
      .required("Gauge is Required!"),
    bleachingOrDying: Yup.string()
      .min(3)
      .max(200)
      .required("Bleaching is Required!"),
    noOfColours: Yup.number()
      .typeError("Gauge must be a number")
      .min(1, "Min 1 Colour is Required!")
      .required(" Colour is Required!"),
    finishing: Yup.string().min(3).max(200).required("Finishing is Required!"),
    finishType: Yup.string()
      .min(3)
      .max(200)
      .required("Finish Type is Required!"),
    parts: Yup.array().of(
      Yup.object().shape({
        partID: Yup.number()
          .required("Part is required")
          .min(1, "Part is required"),
        partName: Yup.string().required("PartName is Required!."),
      })
    ),
    yarns: Yup.array()
      .of(
        Yup.object().shape({
          countID: Yup.number()
            .required("Count is required")
            .min(1, "Count is required"),
          perc: Yup.number()
            .required("Percentage is required")
            .positive("Percentage must be greater than zero"),
        })
      )
      .min(1, "At least one yarn is required")
      .required("Yarn list is required")
      .test(
        "unique-countID",
        "Duplicate Counts are not allowed.",
        function (rows) {
          if (!rows) return true;
          const seen = new Set<number>();
          for (const row of rows) {
            if (row.countID === 0) continue;
            if (seen.has(row.countID)) {
              return this.createError({
                path: "yarns",
                message: "Duplicate Counts are not allowed.",
              });
            }
            seen.add(row.countID);
          }
          return true;
        }
      ),

    fabricColours: Yup.array()
      .min(1, "At least one colour is required")
      .required("Fabric colours are required"),
  });

  const fabrics = formik.values.styles?.[styleIndex]?.fabrics ?? [];

  const formikFabric = useFormik<IConstFabrics>({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      const updatedFabrics = [...fabrics];
      if (mode === "edit" && currentIndex !== null) {
        updatedFabrics[currentIndex] = values;
      } else {
        updatedFabrics.push(values);
      }
      formik.setFieldValue(`styles[${styleIndex}].fabrics`, updatedFabrics);
      setOpen(false);
    },
  });

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
  } = formikFabric;

  const handleAddClick = () => {
    setMode("add");
    setCurrentIndex(null);
    formikFabric.resetForm({ values: initialValues });
    setOpen(true);
  };

  const handleEditClick = (index: number) => {
    setMode("edit");
    setCurrentIndex(index);
    formikFabric.setValues(fabrics[index]);
    setOpen(true);
  };

  const handleDelete = (index: number) => {
    const updated = fabrics.filter((_, i) => i !== index);
    formik.setFieldValue(`styles[${styleIndex}].fabrics`, updated);
  };

  const handleDialogClose = (
    _event: React.MouseEvent<HTMLButtonElement>,
    reason: string = ""
  ) => {
    if (reason !== "backdropClick") {
      setOpen(false);
    }
  };

  return (
    <Paper sx={{ p: 2, overflow: "auto" }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Typography variant="h6">Fabric's</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddClick}
        >
          Add Fabric
        </Button>
      </Box>
      <List>
        {fabrics.map((fab, index) => (
          <ListItem
            key={index}
            divider
            secondaryAction={
              <React.Fragment>
                <IconButton
                  color="primary"
                  size="small"
                  edge="end"
                  onClick={() => handleEditClick(index)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  color="error"
                  size="small"
                  edge="end"
                  onClick={() => handleDelete(index)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </React.Fragment>
            }
          >
            <ListItemAvatar>
              <Avatar alt="Fabric Type">
                <Image />
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={fab.fabricType}
              secondary={
                <React.Fragment>
                  <Stack direction="column">
                    <span>{`GSM: ${fab.texOrGsm}, Gauge : ${fab.gauge}, Bleaching : ${fab.bleachingOrDying}`}</span>
                    <span>{`Finishing : ${fab.finishing} , Type : ${fab.finishType}`}</span>
                    <span>
                      Parts:{" "}
                      {(fab.parts || [])
                        .map((part) => part.partName)
                        .join(", ")}
                      , Yarn:{" "}
                      {(fab.yarns || [])
                        .map((yarn) => yarn.countName)
                        .join(", ")}
                    </span>
                    <Stack direction="row" spacing={0.5}>
                      <span>
                        <b>Colours :</b>
                      </span>
                      {fab.fabricColours?.map((fabColor) => (
                        <Chip
                          size="small"
                          color="info"
                          label={fabColor.colourName}
                        />
                      ))}
                    </Stack>
                  </Stack>
                </React.Fragment>
              }
            />
          </ListItem>
        ))}
      </List>

      <Dialog
        open={open}
        onClose={handleDialogClose}
        TransitionProps={{
          onEntered: () => {
            fabricNameRef.current?.focus();
          },
        }}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle
          sx={{ display: "flex", p: 1, justifyContent: "space-between" }}
        >
          <Box display={"flex"} gap={2}>
            <Avatar sx={{ bgcolor: deepOrange[500] }}>FB</Avatar>
            <Typography fontSize={"22px"} mt={1}>
              {mode === "edit"
                ? `Edit Fabric for ${formik.values.brandName} - ${formik.values.styles?.[styleIndex]?.styleName}`
                : `Add Fabric for ${formik.values.brandName} - ${formik.values.styles?.[styleIndex]?.styleName}`}
            </Typography>
          </Box>
          <IconButton
            onClick={(event) => handleDialogClose(event)}
            color="error"
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <form onSubmit={handleSubmit} onKeyDown={handleEnterKeyNavigation}>
            <Grid container size={12} spacing={1}>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FabricTypeDropdown
                  showLabel={true}
                  value={values.fabricTypeID}
                  onChange={(_e, value) => {
                    setFieldValue("fabricType", value?.name);
                    setFieldValue("fabricTypeID", value?.id);
                  }}
                  autoFocus
                  inputRef={fabricNameRef}
                  label="Fabric Type"
                  onBlur={handleBlur}
                  error={touched.fabricTypeID && Boolean(errors.fabricTypeID)}
                  helperText={touched.fabricTypeID ? errors.fabricTypeID : ""}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FxOutlinedInput
                  label="Tex / GSM"
                  name="texOrGsm"
                  type="number"
                  placeholder="Enter the Tex / GSM"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.texOrGsm}
                  error={touched.texOrGsm && Boolean(errors.texOrGsm)}
                  helperText={touched.texOrGsm ? errors.texOrGsm : ""}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <GaugeDropdown
                  value={values.gaugeID}
                  showLabel={true}
                  onChange={(_, value) => {
                    setFieldValue("gaugeID", value?.id);
                    setFieldValue("gauge", value?.name);
                  }}
                  error={touched.gaugeID && Boolean(errors.gaugeID)}
                  helperText={touched.gaugeID ? errors.gaugeID : ""}
                  onBlur={handleBlur}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FxOutlinedInput
                  label="Knitting Machines"
                  name="knittingMachines"
                  placeholder="Enter the value"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.knittingMachines}
                  error={
                    touched.knittingMachines && Boolean(errors.knittingMachines)
                  }
                  helperText={
                    touched.knittingMachines ? errors.knittingMachines : ""
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FormControl fullWidth>
                  <FormLabel>Bleaching / Dying</FormLabel>
                  <Select
                    name="bleachingOrDying"
                    value={values.bleachingOrDying}
                    onChange={handleChange}
                  >
                    {bleachingOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FxOutlinedInput
                  label="No Of Colours"
                  name="noOfColours"
                  placeholder="Enter the No of Colour"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  type="number"
                  value={values.noOfColours}
                  error={touched.noOfColours && Boolean(errors.noOfColours)}
                  helperText={touched.noOfColours ? errors.noOfColours : ""}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FormControl fullWidth>
                  <FormLabel>Finishing</FormLabel>
                  <Select
                    name="finishing"
                    value={values.finishing}
                    onChange={handleChange}
                  >
                    {finishingOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <FormControl fullWidth>
                  <FormLabel>Finish Type</FormLabel>
                  <Select
                    name="finishType"
                    value={values.finishType}
                    onChange={handleChange}
                  >
                    {finishingTypeOptions.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <ColourDropdown
                  showLabel
                  label="Fabric Colours"
                  value={values.fabricColours.map((opt) => ({
                    id: opt.colourID,
                    name: opt.colourName,
                  }))}
                  onChange={(_e, selected) => {
                    const mapped = (selected as IDropdownOptions[]).map(
                      (opt) => ({
                        colourID: opt.id,
                        colourName: opt.name,
                      })
                    );
                    setFieldValue("fabricColours", mapped);
                  }}
                  multiSelect
                  limitTags={values.noOfColours}
                  onBlur={handleBlur}
                  error={touched.fabricColours && Boolean(errors.fabricColours)}
                  helperText={
                    touched.fabricColours
                      ? (errors.fabricColours as string)
                      : ""
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4, xl: 4 }}>
                <PartDropdown
                  showLabel
                  label="Parts"
                  value={values?.parts?.map((opt) => ({
                    id: opt.partID,
                    name: opt.partName,
                  }))}
                  onChange={(_e, selected) => {
                    const mapped = (selected as IDropdownOptions[]).map(
                      (opt) => ({
                        partID: opt.id,
                        partName: opt.name,
                      })
                    );
                    setFieldValue("parts", mapped);
                  }}
                  multiSelect
                  onBlur={handleBlur}
                  error={touched.parts && Boolean(errors.parts)}
                  helperText={touched.parts ? (errors.parts as string) : ""}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 9, xl: 9 }}>
                <ConstructionYarns formik={formikFabric} />
              </Grid>
            </Grid>
            <DialogActions sx={{ mt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="success"
                onClick={() => console.log(formikFabric.errors)}
                startIcon={<Save />}
              >
                Ok
              </Button>
              <Button
                onClick={handleDialogClose}
                color="error"
                variant="contained"
                startIcon={<Cancel />}
              >
                Cancel
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default ConstructionFabrics;

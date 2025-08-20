import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
  TextField,
  Typography,
  Grid,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { IConstFabricColours } from "./ConstructionService";

interface ConstructionFabricColoursProps {
  fabricColours: IConstFabricColours[];
  onUpdate: (updated: IConstFabricColours[]) => void;
}

const defaultColour: IConstFabricColours = {
  constFabricID: 0,
  colourID: 0,
  colourName: "",
};

const ConstructionFabricColours: React.FC<ConstructionFabricColoursProps> = ({
  fabricColours,
  onUpdate,
}) => {
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<"add" | "edit">("add");

  const formik = useFormik<IConstFabricColours>({
    initialValues: defaultColour,
    validationSchema: Yup.object({
      colourName: Yup.string().required("Colour name is required"),
    }),
    onSubmit: (values) => {
      const updated = [...fabricColours];
      if (mode === "edit" && currentIndex !== null) {
        updated[currentIndex] = values;
      } else {
        updated.push(values);
      }
      onUpdate(updated);
      setOpen(false);
    },
  });

  const handleAddClick = () => {
    setMode("add");
    setCurrentIndex(null);
    formik.resetForm({ values: defaultColour });
    setOpen(true);
  };

  const handleEditClick = (index: number) => {
    setMode("edit");
    setCurrentIndex(index);
    formik.setValues(fabricColours[index]);
    setOpen(true);
  };

  const handleDelete = (index: number) => {
    const updated = fabricColours.filter((_, i) => i !== index);
    onUpdate(updated);
  };

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Typography variant="h6">Fabric Colours</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddClick}
        >
          Add Colour
        </Button>
      </Box>
      <List>
        {fabricColours.map((colour, index) => (
          <ListItem key={index} divider>
            <ListItemText
              primary={colour.colourName}
              secondary={`Colour ID: ${colour.colourID || "N/A"}`}
            />
            <ListItemSecondaryAction>
              <IconButton edge="end" onClick={() => handleEditClick(index)}>
                <EditIcon />
              </IconButton>
              <IconButton edge="end" onClick={() => handleDelete(index)}>
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>

      <Dialog open={open} onClose={() => setOpen(false)} fullScreen>
        <DialogTitle>
          {mode === "edit" ? "Edit Colour" : "Add Colour"}
        </DialogTitle>
        <DialogContent>
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={2} mt={1}>
              <Grid item xs={12}>
                <TextField
                  label="Colour Name"
                  name="colourName"
                  value={formik.values.colourName}
                  onChange={formik.handleChange}
                  error={
                    formik.touched.colourName &&
                    Boolean(formik.errors.colourName)
                  }
                  helperText={
                    formik.touched.colourName && formik.errors.colourName
                  }
                  fullWidth
                />
              </Grid>
              {/* Optional: Add colourID input here if needed */}
            </Grid>
            <DialogActions sx={{ mt: 2 }}>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained">
                Save
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default ConstructionFabricColours;

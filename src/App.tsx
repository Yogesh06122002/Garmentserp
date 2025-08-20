import React, { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import "./styles.css";
import { router } from "./Routes/routers";

const App: React.FC = () => {
  return (
    <Suspense
      fallback={
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          height="100vh"
        >
          <CircularProgress />
          <Box mt={2}>Loading...</Box>
        </Box>
      }
    >
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default App;

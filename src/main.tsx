import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { SnackBarProvider } from "./components/SnackBarContext.tsx";
import { MessageBoxProvider } from "./components/MessageBox.tsx";
import { registerLicense } from "@syncfusion/ej2-base";
import { Provider } from "react-redux";
import { store } from "./layout/Store";

registerLicense(
  "Ngo9BigBOggjHTQxAR8/V1NNaF5cXmBCf1FpRmJGdld5fUVHYVZUTXxaS00DNHVRdkdmWXpceHRVQmddUUN2W0ZWYUA="
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <MessageBoxProvider>
        <SnackBarProvider>
          <App />
        </SnackBarProvider>
      </MessageBoxProvider>
    </Provider>
  </StrictMode>
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./index.css";

import App from "./App";
import store from "./redux/store";
import SmoothScroll from "./components/motion/SmoothScroll";
import MaintenanceGate from "./components/MaintenanceGate";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      {/* SmoothScroll sits inside the Provider because it reads the UI slice to
          freeze the page behind the cart drawer and the menu. */}
      <SmoothScroll>
        <BrowserRouter>
          <MaintenanceGate>
            <App />
          </MaintenanceGate>
          <ToastContainer
            position="bottom-right"
            autoClose={2600}
            hideProgressBar
            closeButton={false}
            theme="light"
          />
        </BrowserRouter>
      </SmoothScroll>
    </Provider>
  </StrictMode>,
);

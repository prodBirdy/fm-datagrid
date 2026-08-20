import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "./App.tsx"
import { applyTheme, installFMWidget, scheduleHostDetection } from "@/lib/filemaker"
import "./index.css"

applyTheme()
installFMWidget()
scheduleHostDetection()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

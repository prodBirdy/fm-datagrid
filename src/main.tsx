import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "./App.tsx"
import { applyTheme, installFMGrid, scheduleHostDetection } from "@/lib/filemaker"
import "./index.css"

applyTheme()
installFMGrid()
scheduleHostDetection()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

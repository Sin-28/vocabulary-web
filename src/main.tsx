import { Prototype } from "./Prototype";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./style.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
if (import.meta.env.DEV) document.title = "SinVocab";
createRoot(root).render(import.meta.env.DEV ? <Prototype /> : <App />);

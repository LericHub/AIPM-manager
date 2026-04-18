import { createBrowserRouter } from "react-router";
import { ProjectList } from "./pages/ProjectList";
import { AIChat } from "./pages/AIChat";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: ProjectList,
  },
  {
    path: "/project/:projectId",
    Component: AIChat,
  },
]);

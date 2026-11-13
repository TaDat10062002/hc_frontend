import { BrowserRouter } from "react-router";
import { PlatformRoutes } from "@/router/platform/routes";

export function AppRouter() {
  return (
    <BrowserRouter>
      <PlatformRoutes />
    </BrowserRouter>
  );
}

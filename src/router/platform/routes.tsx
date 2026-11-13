import { Route, Routes } from "react-router";
import { NotFoundPage } from "@/pages/not-found-page";
import { PlatformPage } from "@/pages/platform/platform-page";

export function PlatformRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PlatformPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

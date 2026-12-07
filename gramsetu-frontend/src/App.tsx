import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, RequireRole, useAuth, homeFor } from "./auth";
import { DashboardLayout, PublicLayout } from "./layout";
import Home from "./pages/Home";
import Schemes from "./pages/Schemes";
import Prices from "./pages/Prices";
import Announcements from "./pages/Announcements";
import Queries from "./pages/Queries";
import Login from "./pages/Login";
import { AdminAnnouncements, AdminOverview, AdminQueries, AdminSchemes } from "./pages/admin";
import { OfficerAdvisories, OfficerHistory, OfficerOverview, OfficerPrices } from "./pages/officer";

function NotFound() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : "/"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login startInRegister />} />

        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="schemes" element={<Schemes />} />
          <Route path="prices" element={<Prices />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="queries" element={<RequireRole roles={["villager"]}><Queries /></RequireRole>} />
        </Route>

        <Route path="admin" element={<RequireRole roles={["admin"]}><DashboardLayout /></RequireRole>}>
          <Route index element={<AdminOverview />} />
          <Route path="schemes" element={<AdminSchemes />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="queries" element={<AdminQueries />} />
        </Route>

        <Route path="officer" element={<RequireRole roles={["officer"]}><DashboardLayout /></RequireRole>}>
          <Route index element={<OfficerOverview />} />
          <Route path="prices" element={<OfficerPrices />} />
          <Route path="advisories" element={<OfficerAdvisories />} />
          <Route path="history" element={<OfficerHistory />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

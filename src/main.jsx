import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import Login from "./pages/Login.jsx";
import NotAuthorized from "./pages/NotAuthorized.jsx";

import ChatBot from "./components/ChatBot.jsx";
import PrivateRoute from "./components/PrivateRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import UserRealisations from "./pages/user/UserRealisations.jsx";
import MyProfile from "./pages/account/MyProfile.jsx";

import UserChat from "./pages/user/UserChat.jsx";
import UserPages from "./pages/user/UserPages.jsx";
import UserDashboard from "./pages/user/UserDashboard.jsx";
import UserPlanning from "./pages/user/UserPlanning.jsx";
import UserReservations from "./pages/user/UserReservations.jsx";
import UserTickets from "./pages/user/UserTickets.jsx";
import UserAttendances from "./pages/user/UserAttendances.jsx";
import Workshop from "./pages/user/Workshop.jsx";
import VIDEO from "./pages/user/VIDEO.jsx";
import UserService from "./pages/user/UserService.jsx";
import UserPageDetail from "./pages/user/UserPageDetail.jsx";
import AdminRealisations from "./pages/admin/AdminRealisations.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminMachines from "./pages/admin/AdminMachines.jsx";
import AdminTickets from "./pages/admin/AdminTickets.jsx";
import AdminAttendances from "./pages/admin/AdminAttendances.jsx";
import AdminWorkshop from "./pages/admin/AdminWorkshop.jsx";
import AdminFormations from "./pages/admin/AdminFormations.jsx";
import UserFormations from "./pages/user/UserFormations.jsx";
import AdminVIDEO from "./pages/admin/AdminVIDEO.jsx";
import AdminService from "./pages/admin/AdminService.jsx";
import AdminPresence from "./pages/admin/AdminPrésence.jsx";
import AdminCmsAccess from "./pages/admin/AdminCmsAccess";
import AdminChatList from "./pages/admin/AdminChatList.jsx";
import AdminChatShow from "./pages/admin/AdminChatShow.jsx";

import ScanGrandFablab from "./pages/ScanGrandFablab.jsx";
import AdminFablabPresence from "./pages/admin/AdminFablabPresence.jsx";
import AdminFablabQr from "./pages/admin/AdminFablabQr.jsx";

function ChatBotWrapper() {
  const location = useLocation();

  if (location.pathname === "/") return null;

  const token = localStorage.getItem("token");
  if (!token) return null;

  return <ChatBot />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ChatBotWrapper />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/not-authorized" element={<NotAuthorized />} />

      

  

<Route path="/scan/grand-fablab/:token" element={<ScanGrandFablab />} />


        <Route
          path="/user"
          element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/planning"
          element={
            <PrivateRoute>
              <UserPlanning />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/reservations"
          element={
            <PrivateRoute>
              <UserReservations />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/tickets"
          element={
            <PrivateRoute>
              <UserTickets />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/pages"
          element={
            <PrivateRoute>
              <UserPages />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/pages/:slug"
          element={
            <PrivateRoute>
              <UserPageDetail />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/chat"
          element={
            <PrivateRoute>
              <UserChat />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/attendances"
          element={
            <PrivateRoute>
              <UserAttendances />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/me"
          element={
            <PrivateRoute>
              <MyProfile />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/workshop"
          element={
            <PrivateRoute>
              <Workshop />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/formations"
          element={
            <PrivateRoute>
              <UserFormations />
            </PrivateRoute>
          }
        />
        <Route
          path="/user/video"
          element={
            <PrivateRoute>
              <VIDEO />
            </PrivateRoute>
          }
        />
        <Route
  path="/user/realisations"
  element={
    <PrivateRoute>
      <UserRealisations />
    </PrivateRoute>
  }
/>
        <Route
          path="/user/service"
          element={
            <PrivateRoute>
              <UserService />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsers />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/machines"
          element={
            <AdminRoute>
              <AdminMachines />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/tickets"
          element={
            <AdminRoute>
              <AdminTickets />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/attendances"
          element={
            <AdminRoute>
              <AdminAttendances />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/workshop"
          element={
            <AdminRoute>
              <AdminWorkshop />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/formations"
          element={
            <AdminRoute>
              <AdminFormations />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/chat"
          element={
            <AdminRoute>
              <AdminChatList />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/chat/:id"
          element={
            <AdminRoute>
              <AdminChatShow />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/video"
          element={
            <AdminRoute>
              <AdminVIDEO />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/me"
          element={
            <AdminRoute>
              <MyProfile />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/service"
          element={
            <AdminRoute>
              <AdminService />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/presence"
          element={
            <AdminRoute>
              <AdminPresence />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/fablab-presence"
          element={
            <AdminRoute>
              <AdminFablabPresence />
            </AdminRoute>
          }
        />
        <Route
  path="/admin/realisations"
  element={
    <AdminRoute>
      <AdminRealisations />
    </AdminRoute>
  }
/>
        <Route
          path="/admin/fablab-qr"
          element={
            <AdminRoute>
              <AdminFablabQr />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/cms"
          element={
            <AdminRoute>
              <AdminCmsAccess />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
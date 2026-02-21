import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import Login from "./pages/Login.jsx";
import NotAuthorized from "./pages/NotAuthorized.jsx";

import ChatBot from "./components/ChatBot.jsx";

import PrivateRoute from "./components/PrivateRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminMachines from "./pages/admin/AdminMachines.jsx";
import AdminTickets from "./pages/admin/AdminTickets.jsx";
import AdminAttendances from "./pages/admin/AdminAttendances.jsx";
import AdminWorkshop from "./pages/admin/AdminWorkshop.jsx";
import AdminVIDEO from "./pages/admin/AdminVIDEO.jsx";
import AdminService from "./pages/admin/AdminService.jsx";
import AdminPresence from   "./pages/admin/AdminPrésence.jsx";


import UserDashboard from "./pages/user/UserDashboard.jsx";
import UserPlanning from "./pages/user/UserPlanning.jsx";
import UserReservations from "./pages/user/UserReservations.jsx";
import UserTickets from "./pages/user/UserTickets.jsx";
import UserAttendances from "./pages/user/UserAttendances.jsx";
import Workshop from "./pages/user/Workshop.jsx";
import VIDEO from "./pages/user/VIDEO.jsx";
import UserService from "./pages/user/UserService.jsx";
//import Workshop from "./pages/user/VIDEO.jsx";
        //import ChatBot from "./components/ChatBot.jsx";

function ChatBotWrapper() {
  const location = useLocation();

  // cacher sur la page login "/"
  if (location.pathname === "/") return null;

  // cacher si pas connecté
  const token = localStorage.getItem("token");
  if (!token) return null;

  return <ChatBot />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
<ChatBotWrapper />
      <Routes>

        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/not-authorized" element={<NotAuthorized />} />

        {/* USER */}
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
          path="/user/attendances"
          element={
            <PrivateRoute>
              <UserAttendances />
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
  path="/user/VIDEO"
  element={
    <PrivateRoute>
      <VIDEO />
    </PrivateRoute>
  }
/>

<Route
  path="/user/Service"
  element={
    <PrivateRoute>
      <UserService />
    </PrivateRoute>
  }
/>



 

        {/* ADMIN */}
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
  path="/admin/video"
  element={
    <AdminRoute>
      <AdminVIDEO />
    </AdminRoute>
  }
/>

   <Route
  path="/admin/service"
  element={
    <AdminRoute>
      <AdminService/>
    </AdminRoute>
  }
/>          

   <Route
  path="/admin/presence"
  element={
    <AdminRoute>
      <AdminPresence/>
    </AdminRoute>
  }
/>
        
        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

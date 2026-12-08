import React from "react";
import { ArrowUpRight, LayoutTemplate } from "lucide-react";
import AdminAttendance from "../../../components/admin/AdminAttendance";
import CourseRosterManagement from "../../../components/admin/CourseRosterManagement";
import CourseStructureManagement from "../../../components/admin/CourseStructureManagement";
import UserList from "../../../components/admin/UserList";
import SchoolDashboard from "./SchoolDashboard";
import AdminAcademicAlerts from "../components/AdminAcademicAlerts";
import AdminPermissionLetters from "../components/AdminPermissionLetters";
import AdminProfile from "../components/AdminProfile";
import AdminReportCards from "../components/AdminReportCards";
import { enableLandingAdminAccess } from "@/commons/Auth/services/auth.service";

interface AdminContentProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

const AdminContent: React.FC<AdminContentProps> = ({ activeModule, onModuleChange }) => {
  const handleOpenLandingEditor = () => {
    enableLandingAdminAccess();
    window.location.assign("/");
  };

  return (
    <div className="admin-content" data-module={activeModule}>
      {activeModule === "inicio" && (
        <SchoolDashboard
          onModuleChange={onModuleChange}
          landingAction={
            <button type="button" className="dashboard-home__admin-link" onClick={handleOpenLandingEditor}>
              <LayoutTemplate size={18} aria-hidden="true" />
              <span>Abrir landing institucional</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          }
        />
      )}

      {activeModule === "usuarios" && <UserList />}
      {activeModule === "cursos" && <CourseRosterManagement />}
      {activeModule === "estructuraCursos" && <CourseStructureManagement />}
      {activeModule === "boletines" && <AdminReportCards />}
      {activeModule === "permisos" && <AdminPermissionLetters />}
      {activeModule === "asistencia" && <AdminAttendance />}
      {activeModule === "alertasAcademicas" && <AdminAcademicAlerts />}
      {activeModule === "perfil" && <AdminProfile />}

      {activeModule === "configuracion" && (
        <div>
          <h2>Configuración del sistema</h2>
          <p>Próximamente...</p>
        </div>
      )}
    </div>
  );
};

export default AdminContent;

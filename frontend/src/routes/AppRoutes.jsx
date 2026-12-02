import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { LanguagePage } from "../pages/public/LanguagePage";
import { PreviewPage } from "../pages/public/PreviewPage";
import { AuthPage } from "../pages/public/AuthPage";
import { RolePage } from "../pages/public/RolePage";
import { PrivacyPage } from "../pages/public/PrivacyPage";
import { HelpPage } from "../pages/public/HelpPage";
import { NotificationsPage } from "../pages/public/NotificationsPage";
import { SettingsPage } from "../pages/public/SettingsPage";

import { SetupPage as FamilySetupPage } from "../pages/family/SetupPage";
import { HelpersPage } from "../pages/family/HelpersPage";
import { HelperDetailPage } from "../pages/family/HelperDetailPage";
import { RequestsPage as FamilyRequestsPage } from "../pages/family/RequestsPage";
import { ChatPage as FamilyChatPage } from "../pages/family/ChatPage";
import { HomePage } from "../pages/family/HomePage";
import { QrPage } from "../pages/family/QrPage";
import { AttendancePage } from "../pages/family/AttendancePage";
import { StatementsPage } from "../pages/family/StatementsPage";
import { RatePage } from "../pages/family/RatePage";
import { EndPage } from "../pages/family/EndPage";

import { SetupPage as HelperSetupPage } from "../pages/helper/SetupPage";
import { VerifyPage } from "../pages/helper/VerifyPage";
import { RequestsPage as HelperRequestsPage } from "../pages/helper/RequestsPage";
import { ChatPage as HelperChatPage } from "../pages/helper/ChatPage";
import { SchedulePage } from "../pages/helper/SchedulePage";
import { ScanPage } from "../pages/helper/ScanPage";
import { VisitPage } from "../pages/helper/VisitPage";
import { EarningsPage } from "../pages/helper/EarningsPage";
import { RecordPaymentPage } from "../pages/helper/RecordPaymentPage";
import { LeavePage } from "../pages/helper/LeavePage";
import { RatingsPage } from "../pages/helper/RatingsPage";

import { AdminLoginPage } from "../pages/admin/AdminLoginPage";
import { DashboardPage } from "../pages/admin/DashboardPage";
import { VerificationsPage } from "../pages/admin/VerificationsPage";
import { VerificationDetailPage } from "../pages/admin/VerificationDetailPage";
import { AssistPage } from "../pages/admin/AssistPage";
import { HelpersPage as AdminHelpersPage } from "../pages/admin/HelpersPage";
import { HelperDetailPage as AdminHelperDetailPage } from "../pages/admin/HelperDetailPage";
import { FamiliesPage as AdminFamiliesPage } from "../pages/admin/FamiliesPage";
import { FamilyDetailPage as AdminFamilyDetailPage } from "../pages/admin/FamilyDetailPage";
import { EngagementsPage as AdminEngagementsPage } from "../pages/admin/EngagementsPage";
import { LiveMapPage } from "../pages/admin/LiveMapPage";
import { VisitsLogPage as AdminVisitsLogPage } from "../pages/admin/VisitsLogPage";
import { SosCentrePage } from "../pages/admin/SosCentrePage";
import { DisputesPage } from "../pages/admin/DisputesPage";
import { StatementsPage as AdminStatementsPage } from "../pages/admin/StatementsPage";
import { PaymentsLogPage as AdminPaymentsLogPage } from "../pages/admin/PaymentsLogPage";
import { RatingsModPage } from "../pages/admin/RatingsModPage";
import { BroadcastPage as AdminBroadcastPage } from "../pages/admin/BroadcastPage";
import { SettingsPage as AdminSettingsPage } from "../pages/admin/SettingsPage";
import { AuditLogPage as AdminAuditLogPage } from "../pages/admin/AuditLogPage";

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<LanguagePage />} />
    <Route path="/preview" element={<PreviewPage />} />
    <Route path="/auth" element={<AuthPage />} />
    <Route path="/privacy" element={<PrivacyPage />} />
    <Route path="/help" element={<HelpPage />} />
    <Route path="/admin/login" element={<AdminLoginPage />} />

    <Route element={<ProtectedRoute />}>
      <Route path="/role" element={<RolePage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/settings" element={<SettingsPage />} />

      <Route element={<RoleRoute allowedRoles={["family"]} />}>
        <Route path="/family/setup" element={<FamilySetupPage />} />
        <Route path="/family/helpers" element={<HelpersPage />} />
        <Route path="/family/helpers/:id" element={<HelperDetailPage />} />
        <Route path="/family/requests" element={<FamilyRequestsPage />} />
        <Route path="/family/chat/:engagementId" element={<FamilyChatPage />} />
        <Route path="/family/home" element={<HomePage />} />
        <Route path="/family/qr/:engagementId" element={<QrPage />} />
        <Route path="/family/attendance/:engagementId" element={<AttendancePage />} />
        <Route path="/family/statements" element={<StatementsPage />} />
        <Route path="/family/rate/:engagementId" element={<RatePage />} />
        <Route path="/family/end/:engagementId" element={<EndPage />} />
      </Route>

      <Route element={<RoleRoute allowedRoles={["helper"]} />}>
        <Route path="/helper/setup" element={<HelperSetupPage />} />
        <Route path="/helper/verify" element={<VerifyPage />} />
        <Route path="/helper/requests" element={<HelperRequestsPage />} />
        <Route path="/helper/chat/:engagementId" element={<HelperChatPage />} />
        <Route path="/helper/schedule" element={<SchedulePage />} />
        <Route path="/helper/scan/:engagementId" element={<ScanPage />} />
        <Route path="/helper/visit/:visitId" element={<VisitPage />} />
        <Route path="/helper/earnings" element={<EarningsPage />} />
        <Route path="/helper/statements/:id" element={<RecordPaymentPage />} />
        <Route path="/helper/leave/:engagementId" element={<LeavePage />} />
        <Route path="/helper/ratings" element={<RatingsPage />} />
      </Route>

      <Route element={<RoleRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/admin/verifications" element={<VerificationsPage />} />
        <Route path="/admin/verifications/:id" element={<VerificationDetailPage />} />
        <Route path="/admin/assist" element={<AssistPage />} />
        <Route path="/admin/helpers" element={<AdminHelpersPage />} />
        <Route path="/admin/helpers/:id" element={<AdminHelperDetailPage />} />
        <Route path="/admin/families" element={<AdminFamiliesPage />} />
        <Route path="/admin/families/:id" element={<AdminFamilyDetailPage />} />
        <Route path="/admin/engagements" element={<AdminEngagementsPage />} />
        <Route path="/admin/live" element={<LiveMapPage />} />
        <Route path="/admin/visits" element={<AdminVisitsLogPage />} />
        <Route path="/admin/sos" element={<SosCentrePage />} />
        <Route path="/admin/disputes" element={<DisputesPage />} />
        <Route path="/admin/statements" element={<AdminStatementsPage />} />
        <Route path="/admin/payments" element={<AdminPaymentsLogPage />} />
        <Route path="/admin/ratings" element={<RatingsModPage />} />
        <Route path="/admin/broadcast" element={<AdminBroadcastPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
        <Route path="/admin/audit" element={<AdminAuditLogPage />} />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/preview" replace />} />
  </Routes>
);
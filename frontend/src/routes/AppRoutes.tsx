import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import PublicRoute from './PublicRoute';
import WorkerGuard from './WorkerGuard';
import AdminLayout from '../layouts/AdminLayout';
import WorkerOnboardingLayout from '../layouts/WorkerOnboardingLayout';
import { Loader2 } from 'lucide-react';

// Lazy Loaded Steps
import Step1Profile from '../pages/worker/onboarding/Step1Profile';
import Step2Skills from '../pages/worker/onboarding/Step2Skills';
import Step3Resume from '../pages/worker/onboarding/Step3Resume';
import Step4Portfolio from '../pages/worker/onboarding/Step4Portfolio';
import Step5IDProof from '../pages/worker/onboarding/Step5IDProof';
import Step6Submit from '../pages/worker/onboarding/Step6Submit';

// Suspense Loader component
const PageLoader = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
  </div>
);

// Lazy Loaded Pages
// Public
const Landing = lazy(() => import('../pages/public/Landing'));
const Login = lazy(() => import('../pages/public/Login'));
const ClientLogin = lazy(() => import('../pages/public/ClientLogin'));
const Register = lazy(() => import('../pages/public/Register'));
const ForgotPassword = lazy(() => import('../pages/public/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/public/ResetPassword'));
const VerifyEmail = lazy(() => import('../pages/public/VerifyEmail'));
const AffiliateSignup = lazy(() => import('../pages/public/AffiliateSignup'));

// Worker
const WorkerDashboard = lazy(() => import('../pages/worker/Dashboard'));
const WorkerProfile = lazy(() => import('../pages/worker/Profile'));
const WorkerJobs = lazy(() => import('../pages/worker/Jobs'));
const WorkerPayments = lazy(() => import('../pages/worker/Payments'));
const WorkerReferral = lazy(() => import('../pages/worker/Referral'));
const WorkerTests = lazy(() => import('../pages/worker/Tests'));

// Client
const ClientDashboard = lazy(() => import('../pages/client/Dashboard'));
const ClientProfile = lazy(() => import('../pages/client/Profile'));
const ClientSubmitJob = lazy(() => import('../pages/client/SubmitJob'));
const ClientPayments = lazy(() => import('../pages/client/Payments'));
const ClientJobs = lazy(() => import('../pages/client/Jobs'));
const ClientJobDetail = lazy(() => import('../pages/client/JobDetail'));

// Admin
const AdminLogin = lazy(() => import('../pages/admin/Login'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const AdminUsers = lazy(() => import('../pages/admin/Users'));
const Workers = lazy(() => import('../pages/admin/Workers'));
const WorkerDetail = lazy(() => import('../pages/admin/WorkerDetail'));
const WorkersVerification = lazy(() => import('../pages/admin/WorkersVerification'));
const VerificationQueue = lazy(() => import('../pages/admin/VerificationQueue'));
const WorkerReview = lazy(() => import('../pages/admin/WorkerReview'));
const JobConversion = lazy(() => import('../pages/admin/JobConversion'));
const AdminClientJobs = lazy(() => import('../pages/admin/AdminClientJobs'));
const JobInbox = lazy(() => import('../pages/admin/JobInbox'));
const CreateListing = lazy(() => import('../pages/admin/CreateListing'));

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Guest Routes */}
        <Route path="/" element={<Landing />} />
        
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        <Route 
          path="/client/login" 
          element={
            <PublicRoute>
              <ClientLogin />
            </PublicRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } 
        />
        <Route 
          path="/forgot-password" 
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          } 
        />
        <Route 
          path="/reset-password" 
          element={
            <PublicRoute>
              <ResetPassword />
            </PublicRoute>
          } 
        />
        
        {/* Email verification */}
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        
        <Route path="/affiliate-signup" element={<AffiliateSignup />} />

        {/* Worker Portal Onboarding Steps */}
        <Route
          path="/w/onboarding"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerOnboardingLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/w/onboarding/1" replace />} />
          <Route path="1" element={<Step1Profile />} />
          <Route path="2" element={<Step2Skills />} />
          <Route path="3" element={<Step3Resume />} />
          <Route path="4" element={<Step4Portfolio />} />
          <Route path="5" element={<Step5IDProof />} />
          <Route path="6" element={<Step6Submit />} />
        </Route>

        {/* Worker Portal Routes - Guarded by Verification Status */}
        <Route
          path="/w/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerDashboard />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/w/profile"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerProfile />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/w/jobs"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerJobs />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/w/payments"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerPayments />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/w/referral"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerReferral />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/w/tests"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['worker']}>
                <WorkerGuard>
                  <WorkerTests />
                </WorkerGuard>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Client Portal Routes */}
        <Route
          path="/c/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientDashboard />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/c/jobs"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientJobs />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/c/jobs/new"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientSubmitJob />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/c/jobs/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientJobDetail />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/c/profile"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientProfile />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/c/payments"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['client']}>
                <ClientPayments />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Admin Portal Guest Routes */}
        <Route 
          path="/admin/login" 
          element={
            <PublicRoute>
              <AdminLogin />
            </PublicRoute>
          } 
        />

        {/* Protected Nested Admin Portal Dashboard Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['admin']}>
                <AdminLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="verify" element={<VerificationQueue />} />
          <Route path="workers" element={<Workers />} />
          <Route path="workers/:id" element={<WorkerDetail />} />
          <Route path="workers/verification" element={<WorkersVerification />} />
          <Route path="workers/:id/review" element={<WorkerReview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="client-jobs" element={<AdminClientJobs />} />
          <Route path="client-jobs/:id/convert" element={<JobConversion />} />
          <Route path="jobs/inbox" element={<JobInbox />} />
          <Route path="jobs/new" element={<CreateListing />} />
          
          {/* Side panel placeholder view integrations */}
          <Route path="clients" element={<div className="p-8"><h2 className="text-xl font-bold mb-2">Clients Management</h2><p className="text-slate-400 text-xs">Client registration triggers and portals list.</p></div>} />
          <Route path="payments" element={<div className="p-8"><h2 className="text-xl font-bold mb-2">Financial Settlements</h2><p className="text-slate-400 text-xs">India payouts bank clearance audits.</p></div>} />
          <Route path="settings" element={<div className="p-8"><h2 className="text-xl font-bold mb-2">Platform Settings</h2><p className="text-slate-400 text-xs">Manage system environment parameters.</p></div>} />
        </Route>

        {/* Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;

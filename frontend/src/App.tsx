/**
 * App Component
 * Main application with routing and providers
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 6: Error boundaries for all providers
 * - Rule 7: Use hooks, not direct store access
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { ViewAsProvider } from './contexts/ViewAsContext';
import { useTenantBranding } from './hooks/useTenantBranding';
import { useSessionTracker } from './hooks/useSessionTracker';
import { LandingPage } from './pages/LandingPage';
import { Register } from './pages/Register';
import { ResetPassword } from './pages/ResetPassword';
import { EmailVerification } from './pages/EmailVerification';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import TenantAdminDashboard from './pages/tenant-admin/EnhancedTenantAdminDashboard';
import TeamMemberDashboard from './pages/TeamMemberDashboard';
import ClientDashboard from './pages/ClientDashboard';
import TeamMemberViewDetailsPage from './pages/tenant-admin/TeamMemberViewDetailsPage';
import ClientViewDetailsPage from './pages/tenant-admin/ClientViewDetailsPage';
import ViewPage from './pages/tenant-admin/ViewPage';

// Note: All page components are now dynamically imported via routes.config.ts
// This prevents bundle size warnings and improves code splitting

// Only import pages that are not in routes.config.ts
import ViewDetailsPage from './pages/super-admin/ViewDetailsPage';
import UserDetailView from './pages/super-admin/UserDetailView';

import { useAuthStore } from './stores/auth-store';
import { getRouteByPath } from './config/routes.config';

/**
 * Dynamic Route Component
 * Loads components dynamically from routes.config.ts
 */
const DynamicRoute: React.FC<{ path: string }> = ({ path }) => {
  const route = getRouteByPath(path);
  
  if (!route) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Page Not Found</h1>
          <p className="text-gray-600">The requested page could not be found.</p>
        </div>
      </div>
    );
  }

  const Component = route.component;
  
  return (
    <React.Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    }>
      <Component />
    </React.Suspense>
  );
};

/**
 * App Component
 * 
 * Following CORE-CRITICAL Rule 6: Error boundaries wrapping providers
 */
const App: React.FC = () => {
  // Initialize auth on app start
  const { initializeAuth } = useAuthStore();
  
  // CRITICAL FIX: Load tenant branding automatically when user logs in
  useTenantBranding();
  
  // Track user session activity
  useSessionTracker();

  // Following CORE-CRITICAL Rule 2: Cleanup in useEffect
  useEffect(() => {
    let isMounted = true;

    const initialize = async (): Promise<void> => {
      if (isMounted) {
        await initializeAuth();
      }
    };

    initialize();

    // Cleanup
    return () => {
      isMounted = false;
    };
  }, [initializeAuth]);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <ViewAsProvider>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true
              }}
            >
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<EmailVerification />} />
            
            {/* RCIC System Protected Routes */}
            <Route
              path="/super-admin/dashboard"
              element={
                <ProtectedRoute>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/dashboard"
              element={
                <ProtectedRoute>
                  <TenantAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/team-member/dashboard"
              element={
                <ProtectedRoute>
                  <TeamMemberDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/dashboard"
              element={
                <ProtectedRoute>
                  <ClientDashboard />
                </ProtectedRoute>
              }
            />

            {/* Super Admin Pages */}
            <Route
              path="/super-admin/tenants"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/tenants" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/subscription-plans"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/subscription-plans" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/audit-logs"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/audit-logs" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/system-health"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/system-health" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/analytics"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/analytics" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/settings"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/super-admin/settings" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/view-as/:userId"
              element={
                <ProtectedRoute>
                  <UserDetailView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/super-admin/view-details"
              element={
                <ProtectedRoute>
                  <ViewDetailsPage />
                </ProtectedRoute>
              }
            />

            {/* Tenant Admin Pages */}
            <Route
              path="/tenant-admin/team-members"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/team-members" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/view"
              element={
                <ProtectedRoute>
                  <ViewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/team-member-view-details"
              element={
                <ProtectedRoute>
                  <TeamMemberViewDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/client-view-details"
              element={
                <ProtectedRoute>
                  <ClientViewDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/clients"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/clients" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/reports"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/reports" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/documents"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/documents" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/notifications"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/notifications" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/settings"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/settings" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/branding"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/branding" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant-admin/finance"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/tenant-admin/finance" />
                </ProtectedRoute>
              }
            />

            {/* Team Member Pages */}
            <Route
              path="/team-member/assigned-clients"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/team-member/assigned-clients" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/team-member/tasks"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/team-member/tasks" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/team-member/profile"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/team-member/profile" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/team-member/documents"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/team-member/documents" />
                </ProtectedRoute>
              }
            />

            {/* Client Pages */}
            <Route
              path="/client/documents"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/documents" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/profile"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/profile" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/messages"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/messages" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/visa-history"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/visa-history" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/visa-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/visa-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/personal-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/personal-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/education-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/education-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/work-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/work-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/travel-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/travel-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/dependents-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/dependents-info" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/family-info"
              element={
                <ProtectedRoute>
                  <DynamicRoute path="/client/family-info" />
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
            </BrowserRouter>
          </ViewAsProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;


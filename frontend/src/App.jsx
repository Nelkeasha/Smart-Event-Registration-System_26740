import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import PublicLayout from './components/layout/PublicLayout';
import Home from './pages/Home';
import PersonList from './pages/PersonList';
import EventList from './pages/EventList';
import EventDetails from './pages/EventDetails';
import EditEvent from './pages/EditEvent';
import CreateEvent from './pages/CreateEvent';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import Login from './pages/Login';
import Signup from './pages/Signup';
import EmailVerification from './pages/EmailVerification';
import OAuth2RedirectHandler from './pages/OAuth2RedirectHandler';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/auth/ProtectedRoute'; // Updated path
import DashboardRedirect from './components/DashboardRedirect';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import MyTickets from './pages/MyTickets';
import RegistrationDetails from './pages/RegistrationDetails';
import AttendeeDashboard from './pages/dashboards/AttendeeDashboard';
import OrganizerDashboard from './pages/dashboards/OrganizerDashboard';
import OrgAdminDashboard from './pages/dashboards/OrgAdminDashboard';
import SystemAdminDashboard from './pages/dashboards/SystemAdminDashboard';
import ScannerDashboard from './pages/dashboards/ScannerDashboard';
import Scan from './pages/Scan';
import OrgSettings from './pages/OrgSettings';
import SystemHealth from './pages/SystemHealth';
import Organizations from './pages/Organizations';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import ScannerCamera from './pages/ScannerCamera';
import Setup2FA from './pages/Setup2FA';
import Analytics from './pages/Analytics';
import Explore from './pages/Explore';
import Favorites from './pages/Favorites';
import CalendarView from './pages/CalendarView';
import ContactUs from './pages/ContactUs';
import HelpCenter from './pages/HelpCenter';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Pricing from './pages/Pricing';

const queryClient = new QueryClient();

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <Router>
            <Routes>
            {/* OAuth2 Redirect Handler - No layout needed */}
            <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
            
            {/* Public Routes - Using PublicLayout (includes PublicHeader and Footer) */}
            <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/verify-email" element={<EmailVerification />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                
                {/* Public Event Routes - Browse and view events without login */}
                <Route path="/explore" element={<Explore />} />
                <Route path="/calendar" element={<CalendarView />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/help" element={<HelpCenter />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/checkout/:id" element={<Checkout />} />
                <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
                <Route path="/setup-2fa" element={<Setup2FA />} />
            </Route>
            
            {/* Dashboard Redirect Logic - Optional, only for users who want to access dashboards */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            } />

            {/* Authenticated Routes - Inside MainLayout */}
            <Route element={<MainLayout />}>
              {/* Dashboard Routes */}
              <Route path="/dashboard/attendee" element={
                <ProtectedRoute allowedRoles={['ATTENDEE']}>
                  <AttendeeDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/organizer" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <OrganizerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/org-admin" element={
                <ProtectedRoute allowedRoles={['ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <OrgAdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/admin" element={
                <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                  <SystemAdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/scanner" element={
                <ProtectedRoute allowedRoles={['SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <ScannerDashboard />
                </ProtectedRoute>
              } />

              {/* Event Routes - Inside MainLayout for authenticated users */}
              <Route path="/events" element={<EventList />} />
              <Route path="/events/create" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <CreateEvent />
                </ProtectedRoute>
              } />
              <Route path="/events/:id/edit" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <EditEvent />
                </ProtectedRoute>
              } />

              {/* Orders Workspace - for Organizers/Admins */}
              <Route path="/orders" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <Orders />
                </ProtectedRoute>
              } />
              
              {/* Enhanced Scanner with Camera */}
              <Route path="/scanner/camera" element={
                <ProtectedRoute allowedRoles={['SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <ScannerCamera />
                </ProtectedRoute>
              } />
              
              {/* Tickets/My Tickets */}
              <Route path="/tickets" element={
                <ProtectedRoute allowedRoles={['ATTENDEE']}>
                  <MyTickets />
                </ProtectedRoute>
              } />
              <Route path="/registrations/:id" element={
                <ProtectedRoute allowedRoles={['ATTENDEE']}>
                  <RegistrationDetails />
                </ProtectedRoute>
              } />

              {/* Manual Scan */}
              <Route path="/scan" element={
                <ProtectedRoute allowedRoles={['SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <Scan />
                </ProtectedRoute>
              } />

              {/* Organization Management */}
              <Route path="/persons" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <PersonList />
                </ProtectedRoute>
              } />
              <Route path="/org-settings" element={
                <ProtectedRoute allowedRoles={['ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <OrgSettings />
                </ProtectedRoute>
              } />
              <Route path="/orgs" element={
                <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                  <Organizations />
                </ProtectedRoute>
              } />

              {/* Analytics */}
              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN']}>
                  <Analytics />
                </ProtectedRoute>
              } />

              {/* System Health */}
              <Route path="/system" element={
                <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                  <SystemHealth />
                </ProtectedRoute>
              } />

              {/* User Profile and Settings */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              
              {/* Favorites & Calendar */}
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/calendar" element={<CalendarView />} />

              {/* Catch-all route - redirect to appropriate dashboard */}
              <Route path="*" element={
                <ProtectedRoute>
                  <DashboardRedirect />
                </ProtectedRoute>
              } />
            </Route>
            </Routes>
          </Router>
        </AuthProvider>
        </ToastProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

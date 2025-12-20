import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const DashboardRedirect = () => {
    const { user } = useAuth();
    const role = user?.role || localStorage.getItem('role');
    
    switch (role) {
        case 'ATTENDEE':
            return <Navigate to="/dashboard/attendee" replace />;
        case 'EVENT_ORGANIZER':
            return <Navigate to="/dashboard/organizer" replace />;
        case 'ORG_ADMIN':
            return <Navigate to="/dashboard/org-admin" replace />;
        case 'SYSTEM_ADMIN':
            return <Navigate to="/dashboard/admin" replace />;
        case 'SCANNER_OPERATOR':
            return <Navigate to="/dashboard/scanner" replace />;
        default:
            return <Navigate to="/login" replace />;
    }
};

export default DashboardRedirect;


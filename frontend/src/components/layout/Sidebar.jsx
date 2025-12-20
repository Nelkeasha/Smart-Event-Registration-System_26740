import { Home, Users, Calendar, Settings, LogOut, Ticket, ScanLine, Building2, Activity, QrCode, User, FileText, BarChart3, Camera, Compass, Heart, CalendarDays } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = () => {
    const location = useLocation();
    const { logout, user } = useAuth(); // Get user from context for role

    // Define role-specific menus
    const getMenuItems = (role) => {
        switch (role) {
            case 'ATTENDEE':
                return [
                    { icon: Home, label: 'Dashboard', path: '/dashboard/attendee' },
                    { icon: Compass, label: 'Explore', path: '/explore' },
                    { icon: Heart, label: 'Favorites', path: '/favorites' },
                    { icon: CalendarDays, label: 'Calendar', path: '/calendar' },
                    { icon: Ticket, label: 'My Tickets', path: '/tickets' },
                    { icon: Calendar, label: 'Events', path: '/events' },
                    { icon: User, label: 'Profile', path: '/profile' },
                    { icon: Settings, label: 'Settings', path: '/settings' }
                ];
            case 'EVENT_ORGANIZER':
                return [
                    { icon: Home, label: 'Dashboard', path: '/dashboard/organizer' },
                    { icon: Compass, label: 'Explore', path: '/explore' },
                    { icon: Calendar, label: 'Events', path: '/events' },
                    { icon: FileText, label: 'Orders', path: '/orders' },
                    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
                    { icon: Camera, label: 'Scanner', path: '/scanner/camera' },
                    { icon: User, label: 'Profile', path: '/profile' },
                    { icon: Settings, label: 'Settings', path: '/settings' }
                ];
            case 'ORG_ADMIN':
                return [
                    { icon: Home, label: 'Dashboard', path: '/dashboard/org-admin' },
                    { icon: Compass, label: 'Explore', path: '/explore' },
                    { icon: Calendar, label: 'Events', path: '/events' },
                    { icon: FileText, label: 'Orders', path: '/orders' },
                    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
                    { icon: Camera, label: 'Scanner', path: '/scanner/camera' },
                    { icon: Building2, label: 'Organization', path: '/org-settings' },
                    { icon: Users, label: 'Team', path: '/persons' },
                    { icon: User, label: 'Profile', path: '/profile' },
                    { icon: Settings, label: 'Settings', path: '/settings' }
                ];
            case 'SYSTEM_ADMIN':
                return [
                    { icon: Home, label: 'Dashboard', path: '/dashboard/admin' },
                    { icon: Compass, label: 'Explore', path: '/explore' },
                    { icon: Activity, label: 'System Health', path: '/system' },
                    { icon: Users, label: 'Users', path: '/persons' },
                    { icon: Building2, label: 'Organizations', path: '/orgs' },
                    { icon: Calendar, label: 'Events', path: '/events' },
                    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
                    { icon: User, label: 'Profile', path: '/profile' },
                    { icon: Settings, label: 'Settings', path: '/settings' }
                ];
            case 'SCANNER_OPERATOR':
                return [
                    { icon: Home, label: 'Dashboard', path: '/dashboard/scanner' },
                    { icon: Camera, label: 'Camera Scanner', path: '/scanner/camera' },
                    { icon: QrCode, label: 'Manual Scan', path: '/scan' },
                    { icon: User, label: 'Profile', path: '/profile' },
                    { icon: Settings, label: 'Settings', path: '/settings' }
                ];
            default:
                // Fallback for unauthenticated or unknown role
                return [];
        }
    };

    const menuItems = getMenuItems(user?.role);

    return (
        <div className="h-screen w-64 bg-sidebar text-sidebar-foreground flex flex-col fixed left-0 top-0 border-r border-sidebar-border">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-primary">EventEase</h1>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors",
                                isActive
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                    : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                            )}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-sidebar-border">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground hover:text-sidebar-foreground"
                    onClick={logout}
                >
                    <LogOut size={20} className="mr-2" />
                    <span>Logout</span>
                </Button>
            </div>
        </div>
    );
};

export default Sidebar;

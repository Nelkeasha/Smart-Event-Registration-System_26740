import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Activity, ShieldCheck, Users, Calendar, Building2, Ticket } from 'lucide-react';
import personService from '../../services/personService';
import eventService from '../../services/eventService';
import registrationService from '../../services/registrationService';
import organizerService from '../../services/organizerService';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';

const SystemAdminDashboard = () => {
    const { user } = useAuth();
    
    // All hooks must be called unconditionally at the top level
    // Fetch system-wide statistics
    const { data: totalUsers = 0, isLoading: usersLoading } = useQuery({
        queryKey: ['persons-count'],
        queryFn: () => personService.countPersons.all(),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    const { data: totalEvents = 0, isLoading: eventsLoading } = useQuery({
        queryKey: ['events-count'],
        queryFn: () => eventService.countEvents.all(),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    const { data: totalRegistrations = 0, isLoading: regsLoading } = useQuery({
        queryKey: ['registrations-count'],
        queryFn: () => registrationService.countAllRegistrations(),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    const { data: organizers = [], isLoading: orgsLoading } = useQuery({
        queryKey: ['organizers'],
        queryFn: () => organizerService.getAllOrganizers(),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    const activeEvents = useQuery({
        queryKey: ['active-events'],
        queryFn: () => eventService.searchEvents.byStatus('ACTIVE'),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    const { data: allEvents = [] } = useQuery({
        queryKey: ['all-events'],
        queryFn: () => eventService.getAllEvents(),
        enabled: !!user && user.role === 'SYSTEM_ADMIN'
    });

    // Prepare chart data
    const eventStatusData = useMemo(() => {
        const statusCounts = allEvents.reduce((acc, event) => {
            acc[event.status] = (acc[event.status] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, [allEvents]);

    // Mock monthly data (in production, fetch from backend)
    // Using fixed values instead of Math.random to avoid impure function calls
    const monthlyData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.map((month, index) => ({
            month,
            events: (index * 2) + 5,
            registrations: (index * 10) + 20,
            users: (index * 5) + 10
        }));
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-purple-700">System Admin Dashboard</h1>
                <div className="flex gap-2">
                    <Button variant="outline" asChild>
                        <Link to="/persons">Manage Users</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link to="/events">Manage Events</Link>
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{usersLoading ? '...' : totalUsers.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Registered users</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{eventsLoading ? '...' : totalEvents}</div>
                        <p className="text-xs text-muted-foreground">{activeEvents.data?.length || 0} Active</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{regsLoading ? '...' : totalRegistrations.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">All time registrations</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Organizers</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{orgsLoading ? '...' : organizers.length}</div>
                        <p className="text-xs text-muted-foreground">Active organizers</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Event Status Distribution</CardTitle>
                        <CardDescription>All events by status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {eventStatusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={eventStatusData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                    <XAxis dataKey="name" fontSize={12} />
                                    <YAxis fontSize={12} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#f05537" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center">
                                <Skeleton className="h-full w-full" />
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Trends</CardTitle>
                        <CardDescription>Events, registrations, and user growth</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f05537" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#f05537" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#39364f" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#39364f" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                <XAxis dataKey="month" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Legend />
                                <Area type="monotone" dataKey="events" stroke="#f05537" fillOpacity={1} fill="url(#colorEvents)" name="Events" />
                                <Area type="monotone" dataKey="registrations" stroke="#39364f" fillOpacity={1} fill="url(#colorRegistrations)" name="Registrations" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default SystemAdminDashboard;

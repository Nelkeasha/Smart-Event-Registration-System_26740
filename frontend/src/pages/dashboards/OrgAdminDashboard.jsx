import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Building2, Users, Calendar, TrendingUp, Ticket, Activity } from 'lucide-react';
import organizerService from '../../services/organizerService';
import eventService from '../../services/eventService';
import personService from '../../services/personService';
import registrationService from '../../services/registrationService';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const OrgAdminDashboard = () => {
    const { user } = useAuth();
    const organizerId = user?.organizer?.id;
    const allowedRoles = ['ORG_ADMIN', 'SYSTEM_ADMIN'];
    
    // All hooks must be called unconditionally at the top level
    // Fetch organizer summary
    const { data: summary, isLoading: summaryLoading } = useQuery({
        queryKey: ['organizer-summary', organizerId],
        queryFn: () => organizerService.getOrganizerSummary(organizerId),
        enabled: !!organizerId && !!user && allowedRoles.includes(user?.role),
        retry: 1
    });

    // Fetch all events count
    const { data: totalEvents = 0, isLoading: eventsLoading } = useQuery({
        queryKey: ['events-count'],
        queryFn: () => eventService.countEvents.all(),
        enabled: !!user && allowedRoles.includes(user?.role)
    });

    // Fetch all persons count
    const { data: totalPersons = 0, isLoading: personsLoading } = useQuery({
        queryKey: ['persons-count'],
        queryFn: () => personService.countPersons.all(),
        enabled: !!user && allowedRoles.includes(user?.role)
    });

    // Fetch all registrations count
    const { isLoading: regsLoading } = useQuery({
        queryKey: ['registrations-count'],
        queryFn: () => registrationService.countAllRegistrations(),
        enabled: !!user && allowedRoles.includes(user?.role)
    });

    // Fetch organizer's events
    const { data: events = [], isLoading: eventsListLoading } = useQuery({
        queryKey: ['my-events', organizerId],
        queryFn: () => eventService.getMyEvents(organizerId),
        enabled: !!organizerId && !!user && allowedRoles.includes(user?.role)
    });

    const isLoading = summaryLoading || eventsLoading || personsLoading || regsLoading || eventsListLoading;

    // Prepare chart data - MUST be before any conditional returns (React Hooks rule)
    const statusData = useMemo(() => {
        if (!events || events.length === 0) return [];
        const statusCounts = events.reduce((acc, event) => {
            acc[event.status] = (acc[event.status] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, [events]);

    const revenueData = useMemo(() => {
        if (!events || events.length === 0) return [];
        return events.map(event => ({
            name: event.title?.substring(0, 20) || 'Event',
            revenue: (event.currentRegistrations || 0) * (event.price || 0)
        }));
    }, [events]);

    // Show message if organizer entity is missing - AFTER all hooks
    if (!organizerId && !isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <Building2 className="h-8 w-8" />
                        Organization Admin Dashboard
                    </h1>
                    <p className="text-muted-foreground">Manage your organization, events, and team members</p>
                </div>
                <Card>
                    <CardContent className="py-8 text-center">
                        <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-semibold mb-2">Organization Profile Not Found</h3>
                        <p className="text-muted-foreground mb-4">
                            Your account doesn't have an associated organization profile. Please contact support to set up your organization.
                        </p>
                        <Link to="/org-settings">
                            <Button>Go to Organization Settings</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-64" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Building2 className="h-8 w-8" />
                    Organization Admin Dashboard
                </h1>
                <p className="text-muted-foreground">Manage your organization, events, and team members</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Events</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.activeEvents || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            out of {summary?.totalEvents || 0} total events
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.totalRegistrations || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {summary?.totalCheckedIn || 0} checked in
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPersons}</div>
                        <p className="text-xs text-muted-foreground">
                            across all organizations
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">System Events</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalEvents}</div>
                        <p className="text-xs text-muted-foreground">
                            total events in system
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Event Status Distribution</CardTitle>
                        <CardDescription>Breakdown of events by status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {statusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                                No events data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Event Revenue</CardTitle>
                        <CardDescription>Revenue by event</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {revenueData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={revenueData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="revenue" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                                No revenue data available
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common tasks and navigation</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link to="/org-settings">
                            <Button variant="outline" className="w-full">
                                <Building2 className="h-4 w-4 mr-2" />
                                Organization Settings
                            </Button>
                        </Link>
                        <Link to="/events/create">
                            <Button variant="outline" className="w-full">
                                <Calendar className="h-4 w-4 mr-2" />
                                Create Event
                            </Button>
                        </Link>
                        <Link to="/persons">
                            <Button variant="outline" className="w-full">
                                <Users className="h-4 w-4 mr-2" />
                                Manage Team
                            </Button>
                        </Link>
                        <Link to="/events">
                            <Button variant="outline" className="w-full">
                                <Activity className="h-4 w-4 mr-2" />
                                View All Events
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Events */}
            <Card>
                <CardHeader>
                    <CardTitle>Your Organization Events</CardTitle>
                    <CardDescription>Recent events you're managing</CardDescription>
                </CardHeader>
                <CardContent>
                    {events.length > 0 ? (
                        <div className="space-y-4">
                            {events.slice(0, 5).map((event) => (
                                <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex-1">
                                        <h3 className="font-semibold">{event.title}</h3>
                                        <p className="text-sm text-muted-foreground">{event.location}</p>
                                        <div className="flex gap-2 mt-2">
                                            <Badge variant={event.status === 'ACTIVE' ? 'default' : 'secondary'}>
                                                {event.status}
                                            </Badge>
                                            <span className="text-sm text-muted-foreground">
                                                {event.currentRegistrations || 0} / {event.maxCapacity || 0} registered
                                            </span>
                                        </div>
                                    </div>
                                    <Link to={`/events/${event.id}`}>
                                        <Button variant="outline" size="sm">View</Button>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No events found</p>
                            <Link to="/events/create">
                                <Button variant="outline" className="mt-4">Create Your First Event</Button>
                            </Link>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default OrgAdminDashboard;

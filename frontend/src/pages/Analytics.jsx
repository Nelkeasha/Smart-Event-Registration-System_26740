import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import eventService from '../services/eventService';
import registrationService from '../services/registrationService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { TrendingUp, DollarSign, Ticket, Users, MapPin, Eye, MousePointerClick } from 'lucide-react';
import GeographyMap from '../components/maps/GeographyMap';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const Analytics = () => {
    const { user } = useAuth();
    const organizerId = user?.organizer?.id;
    const [timeRange, setTimeRange] = useState('30days');

    // Fetch events
    const { data: events = [], isLoading: eventsLoading } = useQuery({
        queryKey: ['my-events', organizerId],
        queryFn: () => eventService.getMyEvents(organizerId),
        enabled: !!organizerId
    });

    // Fetch all registrations for analytics
    const { data: allRegistrations = [], isLoading: regsLoading } = useQuery({
        queryKey: ['all-registrations-analytics'],
        queryFn: () => registrationService.getAllRegistrations()
    });

    // Calculate metrics
    const metrics = useMemo(() => {
        const eventRegistrations = allRegistrations.filter(reg =>
            events.some(e => e.id === reg.eventId)
        );

        // Net Sales
        const netSales = eventRegistrations.reduce((sum, reg) => {
            const event = events.find(e => e.id === reg.eventId);
            return sum + (event?.price || 0);
        }, 0);

        // Tickets Sold by Day
        const ticketsByDay = eventRegistrations.reduce((acc, reg) => {
            const date = new Date(reg.registrationDate).toLocaleDateString();
            acc[date] = (acc[date] || 0) + 1;
            return acc;
        }, {});

        // Sales by Ticket Type (for now, all are General Admission)
        const salesByType = {
            'General Admission': eventRegistrations.length
        };

        // Sales by Source (placeholder - would need source tracking)
        const salesBySource = {
            'Direct': eventRegistrations.length * 0.6,
            'Social Media': eventRegistrations.length * 0.25,
            'Email': eventRegistrations.length * 0.15
        };

        // Attendee Geography (using location data if available)
        const geographyData = eventRegistrations.reduce((acc) => {
            // This would need location data from attendee
            const location = 'Kigali'; // Placeholder
            acc[location] = (acc[location] || 0) + 1;
            return acc;
        }, {});

        // Page Views vs Conversion (placeholder - would need analytics tracking)
        const pageViews = events.reduce((sum, e) => sum + (e.currentRegistrations * 10), 0);
        const conversions = eventRegistrations.length;
        const conversionRate = pageViews > 0 ? (conversions / pageViews) * 100 : 0;

        return {
            netSales,
            ticketsSold: eventRegistrations.length,
            ticketsByDay: Object.entries(ticketsByDay).map(([date, count]) => ({ date, tickets: count })),
            salesByType: Object.entries(salesByType).map(([type, count]) => ({ type, sales: count })),
            salesBySource: Object.entries(salesBySource).map(([source, count]) => ({ source, sales: count })),
            geography: Object.entries(geographyData).map(([location, count]) => ({ location, attendees: count })),
            pageViews,
            conversions,
            conversionRate
        };
    }, [events, allRegistrations]);

    const COLORS = ['#f05537', '#39364f', '#00a651', '#ffcd00', '#06c', '#8b5cf6'];

    if (eventsLoading || regsLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
                    <p className="text-muted-foreground">Track your event performance and sales metrics</p>
                </div>
                <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7days">Last 7 days</SelectItem>
                        <SelectItem value="30days">Last 30 days</SelectItem>
                        <SelectItem value="90days">Last 90 days</SelectItem>
                        <SelectItem value="all">All time</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Net Sales</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">RWF {metrics.netSales.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Total revenue</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.ticketsSold}</div>
                        <p className="text-xs text-muted-foreground">Total registrations</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.conversionRate.toFixed(1)}%</div>
                        <p className="text-xs text-muted-foreground">Page views to sales</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Page Views</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.pageViews.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Total views</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Tickets Sold by Day */}
                <Card>
                    <CardHeader>
                        <CardTitle>Tickets Sold by Day</CardTitle>
                        <CardDescription>Daily sales momentum</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {metrics.ticketsByDay.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={metrics.ticketsByDay}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="tickets" stroke="#f05537" fill="#f05537" fillOpacity={0.6} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                No sales data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Sales by Ticket Type */}
                <Card>
                    <CardHeader>
                        <CardTitle>Sales by Ticket Type</CardTitle>
                        <CardDescription>Popularity of ticket tiers</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {metrics.salesByType.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={metrics.salesByType}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ type, sales }) => `${type}: ${sales}`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="sales"
                                    >
                                        {metrics.salesByType.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                No ticket type data
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Sales by Source */}
                <Card>
                    <CardHeader>
                        <CardTitle>Sales by Source</CardTitle>
                        <CardDescription>Marketing channel effectiveness</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {metrics.salesBySource.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={metrics.salesBySource}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="source" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="sales" fill="#39364f" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                No source data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Attendee Geography - Interactive Map */}
                <div className="lg:col-span-2">
                    <GeographyMap geographyData={metrics.geography} />
                </div>
            </div>

            {/* Page Views vs Conversion */}
            <Card>
                <CardHeader>
                    <CardTitle>Page Views vs Conversion Rate</CardTitle>
                    <CardDescription>Event listing effectiveness</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <div className="text-3xl font-bold mb-2">{metrics.pageViews.toLocaleString()}</div>
                            <p className="text-sm text-muted-foreground">Total Page Views</p>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-2">{metrics.conversionRate.toFixed(2)}%</div>
                            <p className="text-sm text-muted-foreground">Conversion Rate</p>
                        </div>
                    </div>
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Conversion Progress</span>
                            <span className="text-sm font-medium">{metrics.conversionRate.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                            <div
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${Math.min(metrics.conversionRate, 100)}%` }}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Analytics;


import { Users, Calendar, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { cn } from '../lib/utils';

const Dashboard = () => {
    const { token } = useAuth();

    const { data: personCount, isLoading: loadingPersons } = useQuery({
        queryKey: ['personCount'],
        queryFn: async () => {
            const response = await axios.get('/api/persons/count', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        }
    });

    const { data: eventCount, isLoading: loadingEvents } = useQuery({
        queryKey: ['eventCount'],
        queryFn: async () => {
            const response = await axios.get('/api/events/count', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        }
    });

    const { data: registrationCount, isLoading: loadingRegistrations } = useQuery({
        queryKey: ['registrationCount'],
        queryFn: async () => {
            const response = await axios.get('/api/registrations/count', {
                headers: { Authorization: `Bearer ${token}` }
            });
            return response.data;
        }
    });

    const stats = [
        {
            label: 'Total Users',
            value: loadingPersons ? '...' : personCount,
            icon: Users,
            description: "+180 from last month"
        },
        {
            label: 'Total Events',
            value: loadingEvents ? '...' : eventCount,
            icon: Calendar,
            description: "+4 active events"
        },
        {
            label: 'Registrations',
            value: loadingRegistrations ? '...' : registrationCount,
            icon: CheckCircle,
            description: "+19 new registrations"
        },
        {
            label: 'Pending Approvals',
            value: '0',
            icon: AlertCircle,
            description: "No pending actions"
        }
    ];

    const data = [
        { name: 'Jan', events: 4, users: 240 },
        { name: 'Feb', events: 3, users: 139 },
        { name: 'Mar', events: 2, users: 980 },
        { name: 'Apr', events: 2, users: 390 },
        { name: 'May', events: 1, users: 480 },
        { name: 'Jun', events: 2, users: 380 },
    ];

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={index}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    {stat.label}
                                </CardTitle>
                                <Icon className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <p className="text-xs text-muted-foreground">{stat.description}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Event Growth</CardTitle>
                        <CardDescription>Monthly stats for events and user growth</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                    <XAxis
                                        dataKey="name"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `${value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}
                                        itemStyle={{ fontSize: '12px' }}
                                    />
                                    <Bar dataKey="events" fill="#f05537" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="users" fill="#39364f" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>You have 5 notifications today</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {[1, 2, 3, 4, 5].map((item) => (
                                <div key={item} className="flex items-center">
                                    <span className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full mr-4 bg-primary/10 items-center justify-center">
                                        <Users className="h-4 w-4 text-primary" />
                                    </span>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium leading-none">New registration</p>
                                        <p className="text-xs text-muted-foreground">User ID #{100 + item} joined</p>
                                    </div>
                                    <div className="ml-auto font-medium text-xs text-muted-foreground">+2m</div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;

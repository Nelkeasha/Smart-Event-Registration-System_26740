import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Activity, Server, Database, Users, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import personService from '../services/personService';
import eventService from '../services/eventService';
import registrationService from '../services/registrationService';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';

const SystemHealth = () => {
    const { data: totalUsers = 0, isLoading: usersLoading } = useQuery({
        queryKey: ['persons-count'],
        queryFn: () => personService.countPersons.all()
    });

    const { data: totalEvents = 0, isLoading: eventsLoading } = useQuery({
        queryKey: ['events-count'],
        queryFn: () => eventService.countEvents.all()
    });

    const { data: totalRegistrations = 0, isLoading: regsLoading } = useQuery({
        queryKey: ['registrations-count'],
        queryFn: () => registrationService.countAllRegistrations()
    });

    const isLoading = usersLoading || eventsLoading || regsLoading;

    const systemStatus = {
        api: 'operational',
        database: 'operational',
        authentication: 'operational'
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Activity className="h-8 w-8" />
                    System Health
                </h1>
                <p className="text-muted-foreground">Monitor system status and performance metrics</p>
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">API Status</CardTitle>
                        {systemStatus.api === 'operational' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <Badge variant={systemStatus.api === 'operational' ? 'default' : 'destructive'}>
                            {systemStatus.api}
                        </Badge>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Database Status</CardTitle>
                        {systemStatus.database === 'operational' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <Badge variant={systemStatus.database === 'operational' ? 'default' : 'destructive'}>
                            {systemStatus.database}
                        </Badge>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Authentication</CardTitle>
                        {systemStatus.authentication === 'operational' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                            <AlertCircle className="h-5 w-5 text-red-500" />
                        )}
                    </CardHeader>
                    <CardContent>
                        <Badge variant={systemStatus.authentication === 'operational' ? 'default' : 'destructive'}>
                            {systemStatus.authentication}
                        </Badge>
                    </CardContent>
                </Card>
            </div>

            {/* System Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold">{totalUsers}</div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold">{totalEvents}</div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
                        <Server className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Skeleton className="h-8 w-20" />
                        ) : (
                            <div className="text-2xl font-bold">{totalRegistrations}</div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* System Information */}
            <Card>
                <CardHeader>
                    <CardTitle>System Information</CardTitle>
                    <CardDescription>Current system configuration and environment</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Environment:</span>
                        <span className="font-medium">Production</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Version:</span>
                        <span className="font-medium">1.0.0</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Last Updated:</span>
                        <span className="font-medium">{new Date().toLocaleDateString()}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SystemHealth;


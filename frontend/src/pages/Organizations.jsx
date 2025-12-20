import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Building2, Users, Calendar, Mail, Phone, MapPin, Activity, Badge as BadgeIcon } from 'lucide-react';
import organizerService from '../services/organizerService';
import eventService from '../services/eventService';
import { Skeleton } from '../components/ui/skeleton';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

const Organizations = () => {
    const { data: organizers = [], isLoading } = useQuery({
        queryKey: ['organizers'],
        queryFn: () => organizerService.getAllOrganizers()
    });

    // Fetch event counts for each organizer
    const { data: allEvents = [] } = useQuery({
        queryKey: ['all-events'],
        queryFn: () => eventService.getAllEvents(),
        enabled: !isLoading && organizers.length > 0
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Building2 className="h-8 w-8" />
                    Organizations
                </h1>
                <p className="text-muted-foreground">Manage all organizations in the system</p>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-6 w-32" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-4 w-full mb-2" />
                                <Skeleton className="h-4 w-3/4" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {organizers.map((organizer) => {
                        const organizerEvents = allEvents.filter(e => e.organizer?.id === organizer.id);
                        const activeEvents = organizerEvents.filter(e => e.status === 'ACTIVE').length;
                        
                        return (
                            <Card key={organizer.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-5 w-5 text-primary" />
                                            <CardTitle>{organizer.organizationName}</CardTitle>
                                        </div>
                                        <Badge variant={organizer.isActive ? 'default' : 'secondary'}>
                                            {organizer.isActive ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                    {organizer.description && (
                                        <CardDescription className="mt-2">{organizer.description}</CardDescription>
                                    )}
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            <span>
                                                {organizer.person?.firstName} {organizer.person?.lastName}
                                            </span>
                                        </div>
                                        {organizer.person?.email && (
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Mail className="h-4 w-4" />
                                                <span className="truncate">{organizer.person.email}</span>
                                            </div>
                                        )}
                                        {organizer.role && (
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <BadgeIcon className="h-4 w-4" />
                                                <span className="capitalize">{organizer.role.toLowerCase()}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t">
                                        <div className="flex items-center gap-4 text-sm">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">{organizerEvents.length}</span>
                                                <span className="text-muted-foreground">events</span>
                                            </div>
                                            {activeEvents > 0 && (
                                                <div className="flex items-center gap-1">
                                                    <Activity className="h-4 w-4 text-green-500" />
                                                    <span className="text-green-600 font-medium">{activeEvents}</span>
                                                    <span className="text-muted-foreground">active</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <Link to="/org-settings" className="flex-1">
                                            <Button variant="outline" size="sm" className="w-full">
                                                View Settings
                                            </Button>
                                        </Link>
                                        {organizerEvents.length > 0 && (
                                            <Link to={`/events?organizer=${organizer.id}`} className="flex-1">
                                                <Button variant="default" size="sm" className="w-full">
                                                    View Events
                                                </Button>
                                            </Link>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {!isLoading && organizers.length === 0 && (
                <Card>
                    <CardContent className="py-8 text-center">
                        <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No organizations found</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default Organizations;


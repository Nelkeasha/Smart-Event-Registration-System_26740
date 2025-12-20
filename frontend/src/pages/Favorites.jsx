import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Heart, Calendar } from 'lucide-react';
import eventFavoriteService from '../services/eventFavoriteService';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { EventCard } from '../components/common/EventCard';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';

const Favorites = () => {
    const { user, isAuthenticated } = useAuth();

    const { data: favoriteEvents = [], isLoading } = useQuery({
        queryKey: ['my-favorites'],
        queryFn: () => eventFavoriteService.getMyFavorites(),
        enabled: isAuthenticated && !!user,
    });

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-muted/30 py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <Card className="p-12 text-center">
                        <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h2 className="text-2xl font-bold mb-2">Login Required</h2>
                        <p className="text-muted-foreground mb-6">
                            Please login to view your favorite events.
                        </p>
                        <Button asChild>
                            <Link to="/login">Login</Link>
                        </Button>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 py-8 px-4">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <Heart className="h-8 w-8 text-primary fill-primary" />
                            My Favorites
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Events you've saved for later
                        </p>
                    </div>
                    <Button asChild variant="outline">
                        <Link to="/explore">
                            <Calendar className="mr-2 h-4 w-4" />
                            Explore More Events
                        </Link>
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <Card key={i}>
                                <Skeleton className="h-48 w-full" />
                                <CardContent className="p-4 space-y-2">
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : favoriteEvents.length > 0 ? (
                    <>
                        <div className="flex items-center gap-2 mb-4">
                            <Badge variant="secondary" className="text-sm">
                                {favoriteEvents.length} {favoriteEvents.length === 1 ? 'event' : 'events'}
                            </Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {favoriteEvents.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    </>
                ) : (
                    <Card className="p-12 text-center">
                        <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                        <p className="text-muted-foreground mb-6">
                            Start exploring events and save your favorites by clicking the heart icon.
                        </p>
                        <Button asChild>
                            <Link to="/explore">Explore Events</Link>
                        </Button>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Favorites;



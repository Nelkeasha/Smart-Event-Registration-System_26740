import { Link } from 'react-router-dom';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { MapPin, Heart } from 'lucide-react';
import { formatDate, getCapacityStatus, getAvailableSpots } from '../../lib/utils';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import eventFavoriteService from '../../services/eventFavoriteService';
import { useToast } from '../../hooks/useToast';

export function EventCard({ event }) {
    const [imgError, setImgError] = useState(false);
    const { user, isAuthenticated } = useAuth();
    const toast = useToast();
    const queryClient = useQueryClient();

    const registrationCount = event.currentRegistrations || 0;
    const availableSpots = getAvailableSpots(registrationCount, event.maxCapacity);
    const capacityStatus = getCapacityStatus(registrationCount, event.maxCapacity);

    // Check if event is favorited
    const { data: favoriteStatus = { favorited: false } } = useQuery({
        queryKey: ['favorite-status', event.id],
        queryFn: () => eventFavoriteService.getFavoriteStatus(event.id),
        enabled: isAuthenticated && !!user,
        retry: false
    });

    const favoriteMutation = useMutation({
        mutationFn: (isFavorited) => 
            isFavorited 
                ? eventFavoriteService.removeFavorite(event.id)
                : eventFavoriteService.addFavorite(event.id),
        onSuccess: (_, isFavorited) => {
            queryClient.invalidateQueries(['favorite-status', event.id]);
            queryClient.invalidateQueries(['favorite-count', event.id]);
            toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
        },
        onError: () => {
            toast.error('Failed to update favorite');
        }
    });

    const handleFavoriteClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) {
            toast.error('Please login to favorite events');
            return;
        }
        favoriteMutation.mutate(favoriteStatus.favorited);
    };

    // Fallback image if event has no image or error loading
    const imageUrl = !imgError && event.imageUrl ? event.imageUrl : "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80";

    return (
        <Link to={`/events/${event.id}`} className="group block h-full">
            <Card className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                <div className="aspect-[16/9] relative overflow-hidden bg-muted">
                    <img
                        src={imageUrl}
                        alt={event.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        onError={() => setImgError(true)}
                    />
                    {/* Status Badge */}
                    <div className="absolute top-3 right-3 flex gap-2">
                        <Badge
                            variant={event.status === 'ACTIVE' ? 'default' : 'secondary'}
                            className="backdrop-blur-sm shadow-sm"
                        >
                            {event.status}
                        </Badge>
                    </div>
                    {/* Favorite Button */}
                    {isAuthenticated && (
                        <div className="absolute top-3 left-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`h-9 w-9 rounded-full backdrop-blur-sm ${
                                    favoriteStatus.favorited 
                                        ? 'bg-red-500/90 text-white hover:bg-red-600/90' 
                                        : 'bg-white/80 text-gray-700 hover:bg-white/90'
                                }`}
                                onClick={handleFavoriteClick}
                            >
                                <Heart className={`h-4 w-4 ${favoriteStatus.favorited ? 'fill-current' : ''}`} />
                            </Button>
                        </div>
                    )}
                </div>
                <CardContent className="p-5 space-y-3 flex flex-col flex-grow">
                    <div className="space-y-1">
                        <p className="text-sm text-primary uppercase tracking-wide font-medium">
                            {formatDate(event.startDateTime)}
                        </p>
                        <h3 className="text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                            {event.title}
                        </h3>
                    </div>

                    <div className="space-y-2 flex-grow">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 flex-shrink-0" />
                            <span className="line-clamp-1">{event.location}</span>
                        </div>

                        {availableSpots <= 10 && availableSpots > 0 && (
                            <p className="text-sm text-destructive font-medium">
                                Only {availableSpots} spots left!
                            </p>
                        )}

                        {capacityStatus === 'full' && (
                            <p className="text-sm text-muted-foreground font-medium">
                                Event Full
                            </p>
                        )}
                    </div>

                    {/* Price or Type */}
                    <div className="pt-2 border-t mt-auto">
                        <p className="text-sm font-medium">
                            {event.price && event.price > 0
                                ? `RWF ${event.price.toLocaleString()}`
                                : 'Free Registration'}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

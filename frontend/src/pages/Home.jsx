import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, TrendingUp, Music, Film, Users, Coffee, GraduationCap, ArrowRight, Clock, Globe, ArrowUpRight } from 'lucide-react';
import eventService from '../services/eventService';
import eventRecommendationService from '../services/eventRecommendationService';
import externalEventService from '../services/externalEventService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../hooks/useAuth';
import { Skeleton } from '../components/ui/skeleton';
import { EventCard } from '../components/common/EventCard';
import { EventCarousel } from '../components/common/EventCarousel';
import { HeroSlider } from '../components/common/HeroSlider';

const categories = [
    { id: 'music', name: 'Music', icon: Music, color: 'bg-purple-100 text-purple-700' },
    { id: 'business', name: 'Business', icon: TrendingUp, color: 'bg-blue-100 text-blue-700' },
    { id: 'food', name: 'Food & Drink', icon: Coffee, color: 'bg-orange-100 text-orange-700' },
    { id: 'education', name: 'Education', icon: GraduationCap, color: 'bg-green-100 text-green-700' },
    { id: 'arts', name: 'Arts & Culture', icon: Film, color: 'bg-pink-100 text-pink-700' },
    { id: 'sports', name: 'Sports & Fitness', icon: Users, color: 'bg-red-100 text-red-700' },
];

const Home = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');

    // Fetch featured/upcoming events
    const { data: featuredEvents = [], isLoading: featuredLoading } = useQuery({
        queryKey: ['featured-events'],
        queryFn: async () => {
            const data = await eventService.searchEvents.available();
            const events = Array.isArray(data) ? data : [];
            return events.slice(0, 6);
        }
    });

    // Fetch trending events
    const { data: trendingEvents = [] } = useQuery({
        queryKey: ['trending-events'],
        queryFn: async () => {
            try {
                const events = await eventRecommendationService.getTrendingEvents();
                if (Array.isArray(events) && events.length > 0) return events;
            } catch {
                // Fallback to client-side calculation
            }
            const data = await eventService.searchEvents.available();
            const events = Array.isArray(data) ? data : [];
            return events
                .sort((a, b) => (b.currentRegistrations || 0) - (a.currentRegistrations || 0))
                .slice(0, 6);
        }
    });

    // Fetch this week events
    const { data: thisWeekEvents = [] } = useQuery({
        queryKey: ['this-week-events'],
        queryFn: async () => {
            try {
                const events = await eventRecommendationService.getThisWeekEvents();
                if (Array.isArray(events) && events.length > 0) return events;
            } catch {
                // Fallback to client-side calculation
            }
            const data = await eventService.searchEvents.available();
            const events = Array.isArray(data) ? data : [];
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            return events
                .filter(event => {
                    const date = new Date(event.startDateTime);
                    return date > new Date() && date <= nextWeek;
                })
                .slice(0, 6);
        }
    });

    // Fetch live events from Ticketmaster via our backend facade
    const { data: globalEvents = [], isLoading: globalLoading } = useQuery({
        queryKey: ['global-events'],
        queryFn: () => externalEventService.getExternalEvents('', '', 12),
        staleTime: 5 * 60 * 1000
    });

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.set('q', searchQuery);
        if (selectedLocation) params.set('location', selectedLocation);
        // Navigate to Explore page which has better filtering capabilities
        navigate(`/explore?${params.toString()}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            {/* Hero Section with Slider */}
            <section className="relative py-8 px-4">
                <div className="container mx-auto max-w-7xl">
                    {/* Hero Slider - Shows featured events with images */}
                    {featuredEvents.length > 0 && featuredEvents.some(e => e.imageUrl) ? (
                        <div className="mb-8">
                            <HeroSlider 
                                events={featuredEvents.filter(e => e.imageUrl).slice(0, 5)} 
                                autoPlayInterval={6000}
                            />
                        </div>
                    ) : (
                        <div className="text-center space-y-6 mb-12 py-12">
                            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
                                Discover Amazing Events
                                <span className="block text-primary mt-2">Near You</span>
                            </h1>
                            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                                Find and attend events that matter to you. From concerts to conferences, 
                                connect with your community in Rwanda.
                            </p>
                        </div>
                    )}

                    {/* Search Bar */}
                    <Card className="shadow-lg border-2">
                        <CardContent className="p-6">
                            <form onSubmit={handleSearch} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder="Search events..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-10 h-12"
                                        />
                                    </div>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder="Location (e.g., Kigali)"
                                            value={selectedLocation}
                                            onChange={(e) => setSelectedLocation(e.target.value)}
                                            className="pl-10 h-12"
                                        />
                                    </div>
                                    <Button type="submit" size="lg" className="w-full h-12">
                                        <Search className="mr-2 h-5 w-5" />
                                        Search Events
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* Categories */}
            <section className="py-12 px-4 bg-background">
                <div className="container mx-auto max-w-6xl">
                    <h2 className="text-3xl font-bold mb-6">Browse by Category</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {categories.map((category) => {
                            const Icon = category.icon;
                            return (
                                <Link
                                    key={category.id}
                                    to={`/explore?category=${category.id}`}
                                    className="group"
                                >
                                    <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                                        <CardContent className="p-6 text-center space-y-3">
                                            <div className={`${category.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform`}>
                                                <Icon className="h-8 w-8" />
                                            </div>
                                            <h3 className="font-semibold">{category.name}</h3>
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Trending Events - Carousel */}
            {trendingEvents.length > 0 && (
                <section className="py-12 px-4 bg-gradient-to-b from-background to-muted/30">
                    <div className="container mx-auto max-w-7xl">
                        <EventCarousel 
                            events={trendingEvents} 
                            title="Trending Now"
                            viewAllLink="/explore?sort=trending"
                            autoPlay={true}
                            autoPlayInterval={4000}
                        />
                    </div>
                </section>
            )}

            {/* This Week Events - Carousel */}
            {thisWeekEvents.length > 0 && (
                <section className="py-12 px-4 bg-muted/30">
                    <div className="container mx-auto max-w-7xl">
                        <EventCarousel 
                            events={thisWeekEvents} 
                            title="Happening This Week"
                            viewAllLink="/explore?tab=upcoming"
                            autoPlay={true}
                            autoPlayInterval={4500}
                        />
                    </div>
                </section>
            )}

            {/* Featured Events - Carousel */}
            <section className="py-12 px-4 bg-muted/30">
                <div className="container mx-auto max-w-7xl">
                    {featuredLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Card key={i}>
                                    <Skeleton className="h-48 w-full" />
                                    <CardContent className="p-4">
                                        <Skeleton className="h-6 w-3/4 mb-2" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : featuredEvents.length > 0 ? (
                        <EventCarousel 
                            events={featuredEvents} 
                            title="Featured Events"
                            viewAllLink="/events"
                            autoPlay={true}
                            autoPlayInterval={5000}
                        />
                    ) : (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">No Featured Events</h3>
                                <p className="text-muted-foreground mb-4">
                                    Check back soon for exciting events!
                                </p>
                                <Button asChild>
                                    <Link to="/events">Browse All Events</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </section>

            {/* Global Events from Ticketmaster */}
            <section className="py-12 px-4 bg-background">
                <div className="container mx-auto max-w-7xl">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <Globe className="h-7 w-7 text-primary" />
                            <h2 className="text-3xl font-bold">Global Events</h2>
                            <Badge variant="secondary" className="text-xs">Live via Ticketmaster</Badge>
                        </div>
                    </div>

                    {globalLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {[...Array(8)].map((_, i) => (
                                <Card key={i}>
                                    <Skeleton className="h-40 w-full rounded-t-lg" />
                                    <CardContent className="p-4 space-y-2">
                                        <Skeleton className="h-5 w-3/4" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : globalEvents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {globalEvents.map((event) => (
                                <a
                                    key={event.id}
                                    href={event.ticketUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block"
                                >
                                    <Card className="h-full hover:shadow-lg transition-all duration-200 overflow-hidden">
                                        {event.imageUrl && (
                                            <div className="relative h-40 overflow-hidden">
                                                <img
                                                    src={event.imageUrl}
                                                    alt={event.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                <div className="absolute top-2 right-2">
                                                    <Badge className="bg-black/70 text-white text-xs">
                                                        {event.category || 'Event'}
                                                    </Badge>
                                                </div>
                                            </div>
                                        )}
                                        <CardContent className="p-4 space-y-2">
                                            <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                                                {event.name}
                                            </h3>
                                            {event.date && (
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Calendar className="h-3 w-3" />
                                                    <span>{event.date}{event.time !== 'TBA' ? ` · ${event.time}` : ''}</span>
                                                </div>
                                            )}
                                            {(event.city || event.venue) && (
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <MapPin className="h-3 w-3" />
                                                    <span className="truncate">{[event.venue, event.city, event.country].filter(Boolean).join(', ')}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1 text-xs text-primary font-medium pt-1">
                                                <ArrowUpRight className="h-3 w-3" />
                                                <span>View on Ticketmaster</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-8">No global events available right now.</p>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            {!isAuthenticated && (
                <section className="py-16 px-4 bg-primary/5">
                    <div className="container mx-auto max-w-4xl text-center space-y-6">
                        <h2 className="text-4xl font-bold">Ready to Get Started?</h2>
                        <p className="text-xl text-muted-foreground">
                            Join thousands of event organizers and attendees in Rwanda
                        </p>
                        <div className="flex gap-4 justify-center">
                            <Button size="lg" asChild>
                                <Link to="/signup">Create Account</Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link to="/events">Browse Events</Link>
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            {/* Stats Section */}
            <section className="py-12 px-4 bg-background">
                <div className="container mx-auto max-w-6xl">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary mb-2">500+</div>
                            <div className="text-muted-foreground">Events</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary mb-2">10K+</div>
                            <div className="text-muted-foreground">Attendees</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary mb-2">50+</div>
                            <div className="text-muted-foreground">Organizers</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-primary mb-2">30+</div>
                            <div className="text-muted-foreground">Cities</div>
                        </div>
                    </div>
                </div>
                    </section>
        </div>
    );
};

export default Home;


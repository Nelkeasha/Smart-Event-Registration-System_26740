import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { 
    Search, MapPin, Calendar, TrendingUp, Music, Film, Users, Coffee, 
    GraduationCap, Heart, ArrowRight, Filter, Sparkles, Clock, Star,
    Grid3x3, List, Compass
} from 'lucide-react';
import eventService from '../services/eventService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { EventCard } from '../components/common/EventCard';
import { Skeleton } from '../components/ui/skeleton';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const categories = [
    { id: 'all', name: 'All Events', icon: Grid3x3, color: 'bg-gray-100 text-gray-700' },
    { id: 'music', name: 'Music', icon: Music, color: 'bg-purple-100 text-purple-700' },
    { id: 'business', name: 'Business', icon: TrendingUp, color: 'bg-blue-100 text-blue-700' },
    { id: 'food', name: 'Food & Drink', icon: Coffee, color: 'bg-orange-100 text-orange-700' },
    { id: 'education', name: 'Education', icon: GraduationCap, color: 'bg-green-100 text-green-700' },
    { id: 'arts', name: 'Arts & Culture', icon: Film, color: 'bg-pink-100 text-pink-700' },
    { id: 'sports', name: 'Sports & Fitness', icon: Users, color: 'bg-red-100 text-red-700' },
];

const Explore = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const categoryFromUrl = searchParams.get('category') || 'all';
    const queryFromUrl = searchParams.get('q') || '';
    const locationFromUrl = searchParams.get('location') || '';
    
    const [searchQuery, setSearchQuery] = useState(queryFromUrl);
    const [selectedLocation, setSelectedLocation] = useState(locationFromUrl);
    const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [sortBy, setSortBy] = useState('trending'); // 'trending', 'date', 'popular'

    // Update category when URL param changes
    useEffect(() => {
        const categoryParam = searchParams.get('category');
        if (categoryParam && categoryParam !== selectedCategory) {
            setSelectedCategory(categoryParam);
        } else if (!categoryParam && selectedCategory !== 'all') {
            setSelectedCategory('all');
        }
    }, [searchParams, selectedCategory]);

    // Update search query and location when URL params change
    useEffect(() => {
        const queryParam = searchParams.get('q') || '';
        const locationParam = searchParams.get('location') || '';
        if (queryParam !== searchQuery) {
            setSearchQuery(queryParam);
        }
        if (locationParam !== selectedLocation) {
            setSelectedLocation(locationParam);
        }
    }, [searchParams]);

    // Fetch all available events
    const { data: allEvents = [], isLoading } = useQuery({
        queryKey: ['explore-events'],
        queryFn: () => eventService.searchEvents.available(),
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // Filter and sort events
    const filteredEvents = useMemo(() => {
        let filtered = [...allEvents];

        // Category filter (placeholder - would need category field in Event entity)
        if (selectedCategory !== 'all') {
            // For now, filter by title/description keywords
            const categoryKeywords = {
                music: ['music', 'concert', 'festival', 'band', 'dj'],
                business: ['business', 'conference', 'networking', 'workshop', 'seminar'],
                food: ['food', 'drink', 'culinary', 'tasting', 'restaurant'],
                education: ['education', 'learning', 'course', 'training', 'workshop'],
                arts: ['art', 'culture', 'exhibition', 'gallery', 'theater'],
                sports: ['sport', 'fitness', 'marathon', 'race', 'game']
            };
            const keywords = categoryKeywords[selectedCategory] || [];
            filtered = filtered.filter(event =>
                keywords.some(keyword =>
                    event.title?.toLowerCase().includes(keyword) ||
                    event.description?.toLowerCase().includes(keyword)
                )
            );
        }

        // Search filter (keyword)
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(event =>
                event.title?.toLowerCase().includes(query) ||
                event.description?.toLowerCase().includes(query) ||
                event.location?.toLowerCase().includes(query)
            );
        }

        // Location filter
        if (selectedLocation) {
            const locationQuery = selectedLocation.toLowerCase();
            filtered = filtered.filter(event =>
                event.location?.toLowerCase().includes(locationQuery)
            );
        }

        // Sort
        if (sortBy === 'date') {
            filtered.sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
        } else if (sortBy === 'popular') {
            filtered.sort((a, b) => (b.currentRegistrations || 0) - (a.currentRegistrations || 0));
        } else if (sortBy === 'trending') {
            // Trending = high registration count + recent
            filtered.sort((a, b) => {
                const aScore = (a.currentRegistrations || 0) * 0.7 + 
                              (new Date() - new Date(a.createdAt || 0)) / (1000 * 60 * 60 * 24) * 0.3;
                const bScore = (b.currentRegistrations || 0) * 0.7 + 
                              (new Date() - new Date(b.createdAt || 0)) / (1000 * 60 * 60 * 24) * 0.3;
                return bScore - aScore;
            });
        }

        return filtered;
    }, [allEvents, selectedCategory, searchQuery, selectedLocation, sortBy]);

    // Get trending events (top 6 by registration count)
    const trendingEvents = useMemo(() => {
        return [...allEvents]
            .sort((a, b) => (b.currentRegistrations || 0) - (a.currentRegistrations || 0))
            .slice(0, 6);
    }, [allEvents]);

    // Get upcoming events (next 7 days)
    const upcomingEvents = useMemo(() => {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        return allEvents
            .filter(event => {
                const eventDate = new Date(event.startDateTime);
                return eventDate > new Date() && eventDate <= nextWeek;
            })
            .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime))
            .slice(0, 6);
    }, [allEvents]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-background py-16 px-4">
                <div className="container mx-auto max-w-7xl">
                    <div className="text-center space-y-4 mb-8">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <Compass className="h-8 w-8 text-primary" />
                            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                                Explore Events
                            </h1>
                        </div>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Discover amazing events happening around you. Find concerts, conferences, workshops, and more.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <Card className="shadow-lg border-2 max-w-4xl mx-auto">
                        <CardContent className="p-6">
                            <form onSubmit={(e) => {
                                e.preventDefault();
                                // Update URL with search params
                                const newParams = new URLSearchParams(searchParams);
                                if (searchQuery) {
                                    newParams.set('q', searchQuery);
                                } else {
                                    newParams.delete('q');
                                }
                                if (selectedLocation) {
                                    newParams.set('location', selectedLocation);
                                } else {
                                    newParams.delete('location');
                                }
                                setSearchParams(newParams, { replace: true });
                            }} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative md:col-span-2">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder="Search events, locations, organizers..."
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
                                </div>
                                <div className="flex items-center justify-between">
                                    <Button type="submit" size="lg" className="w-full md:w-auto">
                                        <Search className="mr-2 h-5 w-5" />
                                        Search Events
                                    </Button>
                                    <Select value={sortBy} onValueChange={setSortBy}>
                                        <SelectTrigger className="w-40 h-12">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="trending">
                                                <div className="flex items-center gap-2">
                                                    <TrendingUp className="h-4 w-4" />
                                                    Trending
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="date">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    Date
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="popular">
                                                <div className="flex items-center gap-2">
                                                    <Star className="h-4 w-4" />
                                                    Popular
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <div className="container mx-auto px-4 py-8 max-w-7xl">
                {/* Categories */}
                <section className="mb-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold">Browse by Category</h2>
                        <div className="flex items-center gap-2">
                            <Button
                                variant={viewMode === 'grid' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setViewMode('grid')}
                            >
                                <Grid3x3 className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'list' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setViewMode('list')}
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3 mb-8">
                        {categories.map((category) => {
                            const Icon = category.icon;
                            return (
                                <Button
                                    key={category.id}
                                    variant={selectedCategory === category.id ? 'default' : 'outline'}
                                    onClick={() => {
                                        setSelectedCategory(category.id);
                                        // Update URL without navigation
                                        const newSearchParams = new URLSearchParams(searchParams);
                                        if (category.id === 'all') {
                                            newSearchParams.delete('category');
                                        } else {
                                            newSearchParams.set('category', category.id);
                                        }
                                        setSearchParams(newSearchParams, { replace: true });
                                    }}
                                    className={`flex items-center gap-2 ${selectedCategory === category.id ? category.color : ''}`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {category.name}
                                </Button>
                            );
                        })}
                    </div>
                </section>

                {/* Tabs for different views */}
                <Tabs defaultValue="all" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="all">All Events ({filteredEvents.length})</TabsTrigger>
                        <TabsTrigger value="trending">
                            <TrendingUp className="h-4 w-4 mr-2" />
                            Trending ({trendingEvents.length})
                        </TabsTrigger>
                        <TabsTrigger value="upcoming">
                            <Clock className="h-4 w-4 mr-2" />
                            This Week ({upcomingEvents.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="space-y-6">
                        {isLoading ? (
                            <div className={viewMode === 'grid' 
                                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                                : "space-y-4"}>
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
                        ) : filteredEvents.length > 0 ? (
                            <div className={viewMode === 'grid' 
                                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                                : "space-y-4"}>
                                {filteredEvents.map((event) => (
                                    <EventCard key={event.id} event={event} />
                                ))}
                            </div>
                        ) : (
                            <Card className="p-12 text-center">
                                <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                                <h3 className="text-lg font-medium mb-2">No events found</h3>
                                <p className="text-muted-foreground">
                                    Try adjusting your search or category filters.
                                </p>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="trending" className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {trendingEvents.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="upcoming" className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {upcomingEvents.map((event) => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default Explore;



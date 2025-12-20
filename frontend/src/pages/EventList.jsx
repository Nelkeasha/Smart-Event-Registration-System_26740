import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { EventCard } from '../components/common/EventCard';
import eventService from '../services/eventService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Filter, Plus, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Badge } from '../components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';
import {
    Card,
    CardContent,
} from '../components/ui/card';
import { Link } from 'react-router-dom';
import { Skeleton } from '../components/ui/skeleton';
import { useToast } from '../hooks/useToast';

const EventList = () => {
    const [page, setPage] = useState(0);
    const [pageSize] = useState(12);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [useBackendSearch, setUseBackendSearch] = useState(false);
    const toast = useToast();
    const { user } = useAuth();

    // Debounce search query
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
            setUseBackendSearch(searchQuery.length > 2);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Fetch Events - use pagination when no filters are active
    const { data: eventsData, isLoading, isError, error } = useQuery({
        queryKey: ['events', page, pageSize, debouncedSearchQuery, selectedStatus, startDate, endDate],
        queryFn: async () => {
            // Use backend search for keyword if query is long enough
            if (debouncedSearchQuery && debouncedSearchQuery.length > 2) {
                try {
                    const results = await eventService.searchEvents.byKeyword(debouncedSearchQuery);
                    // Convert to paginated format for consistency
                    return {
                        content: results,
                        totalElements: results.length,
                        totalPages: Math.ceil(results.length / pageSize),
                        number: 0,
                        size: pageSize,
                        first: true,
                        last: results.length <= pageSize
                    };
                } catch (err) {
                    console.error('Backend search failed, falling back to paginated events', err);
                    return await eventService.getEventsPaged(page, pageSize);
                }
            }

            // Use date range search if dates are provided
            if (startDate && endDate) {
                try {
                    const results = await eventService.searchEvents.byDateRange(startDate, endDate);
                    return {
                        content: results,
                        totalElements: results.length,
                        totalPages: Math.ceil(results.length / pageSize),
                        number: 0,
                        size: pageSize,
                        first: true,
                        last: results.length <= pageSize
                    };
                } catch (err) {
                    console.error('Date range search failed', err);
                    toast.error('Failed to search by date range');
                    return await eventService.getEventsPaged(page, pageSize);
                }
            }

            // Use status filter if selected
            if (selectedStatus !== 'all' && selectedStatus !== 'upcoming') {
                try {
                    const results = await eventService.searchEvents.byStatus(selectedStatus.toUpperCase());
                    return {
                        content: results,
                        totalElements: results.length,
                        totalPages: Math.ceil(results.length / pageSize),
                        number: 0,
                        size: pageSize,
                        first: true,
                        last: results.length <= pageSize
                    };
                } catch (err) {
                    console.error('Status search failed', err);
                    return await eventService.getEventsPaged(page, pageSize);
                }
            }

            // Default: use paginated events
            return await eventService.getEventsPaged(page, pageSize);
        },
        staleTime: 30000, // Cache for 30 seconds
        keepPreviousData: true,
    });

    const events = useMemo(() => eventsData?.content || [], [eventsData?.content]);

    const filteredEvents = useMemo(() => {
        if (!events) return [];

        // If we used backend search, return results as-is (already filtered)
        if (useBackendSearch || (startDate && endDate) || (selectedStatus !== 'all' && selectedStatus !== 'upcoming')) {
            // Apply client-side filters only for "upcoming" logic
            if (selectedStatus === 'upcoming') {
                return events.filter(event =>
                    event.status === 'ACTIVE' && new Date(event.startDateTime) > new Date()
                );
            }
            return events;
        }

        // Client-side filtering for short queries
        return events.filter((event) => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesSearch =
                    event.title?.toLowerCase().includes(query) ||
                    event.description?.toLowerCase().includes(query);
                if (!matchesSearch) return false;
            }

            // Status filter
            if (selectedStatus !== 'all') {
                if (selectedStatus === 'upcoming') {
                    return event.status === 'ACTIVE' && new Date(event.startDateTime) > new Date();
                }
                if (selectedStatus === 'active') {
                    return event.status === 'ACTIVE';
                }
                if (selectedStatus === 'completed') {
                    return event.status === 'COMPLETED';
                }
                if (event.status !== selectedStatus.toUpperCase()) return false;
            }

            return true;
        });
    }, [events, searchQuery, selectedStatus, useBackendSearch, startDate, endDate]);

    const activeFilterCount = [
        searchQuery,
        selectedStatus !== 'all' ? selectedStatus : '',
        startDate ? 'startDate' : '',
        endDate ? 'endDate' : '',
    ].filter(Boolean).length;

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedStatus('all');
        setStartDate('');
        setEndDate('');
        setUseBackendSearch(false);
        setPage(0); // Reset to first page when clearing filters
    };

    if (isError) {
        return (
            <div className="min-h-screen bg-muted/10">
                <div className="container mx-auto px-4 py-6">
                    <div className="text-destructive p-8 text-center">Error loading events: {error.message}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/10">
            <div className="container mx-auto px-4 py-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Events</h1>
                        <p className="text-muted-foreground">Discover and manage upcoming events.</p>
                    </div>
                    {user && ['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'].includes(user.role) && (
                        <Button asChild>
                            <Link to="/events/create">
                                <Plus className="mr-2 h-4 w-4" /> Create Event
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Search and Filter Bar */}
                <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
                    <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search events..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <Button
                                variant={showFilters ? 'default' : 'outline'}
                                onClick={() => setShowFilters(!showFilters)}
                                className="shrink-0"
                            >
                                <Filter className="mr-2 h-4 w-4" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                                        {activeFilterCount}
                                    </Badge>
                                )}
                            </Button>
                        </div>

                        {showFilters && (
                            <div className="mt-4 pt-4 border-t grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <div className="space-y-2">
                                    <span className="text-sm font-medium">Status</span>
                                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Statuses</SelectItem>
                                            <SelectItem value="upcoming">Upcoming (Active & Future)</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <span className="text-sm font-medium flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Start Date
                                    </span>
                                    <Input
                                        type="datetime-local"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <span className="text-sm font-medium flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        End Date
                                    </span>
                                    <Input
                                        type="datetime-local"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        min={startDate}
                                    />
                                </div>
                                {activeFilterCount > 0 && (
                                    <div className="flex items-end">
                                        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground hover:text-foreground">
                                            Clear all filters
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Events Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <Card key={i} className="overflow-hidden">
                                <Skeleton className="h-48 w-full" />
                                <CardContent className="p-4 space-y-2">
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-2/3" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : filteredEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredEvents.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-muted/30 rounded-lg">
                        <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium">No events found</h3>
                        <p className="text-muted-foreground mt-2">
                            Try adjusting your search or filters.
                        </p>
                        <Button variant="link" onClick={clearFilters} className="mt-4">
                            Clear Filters
                        </Button>
                    </div>
                )}

                {/* Pagination Controls */}
                {eventsData && eventsData.totalPages > 1 && (
                    <div className="flex items-center justify-center space-x-2 py-6">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(0, p - 1))}
                            disabled={page === 0 || isLoading || eventsData.first}
                        >
                            Previous
                        </Button>
                        <span className="text-sm text-muted-foreground px-4">
                            Page {eventsData.number + 1} of {eventsData.totalPages} ({eventsData.totalElements} total)
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => p + 1)}
                            disabled={eventsData.last || isLoading}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EventList;

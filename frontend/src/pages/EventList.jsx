import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { EventCard } from '../components/common/EventCard';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Filter, Plus } from 'lucide-react';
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

const EventList = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [showFilters, setShowFilters] = useState(false);

    // Fetch Events
    const { data: events = [], isLoading, isError, error } = useQuery({
        queryKey: ['events'],
        queryFn: async () => {
            const response = await axios.get('/api/events');
            return response.data;
        }
    });

    const filteredEvents = useMemo(() => {
        if (!events) return [];
        return events.filter((event) => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesSearch =
                    event.title?.toLowerCase().includes(query) ||
                    event.description?.toLowerCase().includes(query);
                if (!matchesSearch) return false;
            }

            // Status filter (Mapping Backend Status to UI options)
            if (selectedStatus !== 'all') {
                // Backend: DRAFT, ACTIVE, COMPLETED, CANCELLED
                if (selectedStatus === 'upcoming') {
                    // Simple logic: Active and in future? Or just Active.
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
    }, [events, searchQuery, selectedStatus]);

    const activeFilterCount = [
        searchQuery,
        selectedStatus !== 'all' ? selectedStatus : '',
    ].filter(Boolean).length;

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedStatus('all');
    };

    if (isError) {
        return <div className="text-destructive p-8 text-center">Error loading events: {error.message}</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Events</h1>
                    <p className="text-muted-foreground">Discover and manage upcoming events.</p>
                </div>
                <Button asChild>
                    <Link to="/events/create">
                        <Plus className="mr-2 h-4 w-4" /> Create Event
                    </Link>
                </Button>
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
                        <div className="mt-4 pt-4 border-t grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <span className="text-sm font-medium">Status</span>
                                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All/Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="upcoming">Upcoming (Active & Future)</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {/* Add Date Range or other filters here later */}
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
                <div className="text-center py-20 text-muted-foreground">Loading events...</div>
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
        </div>
    );
};

export default EventList;

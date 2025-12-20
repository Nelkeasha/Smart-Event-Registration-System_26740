import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import eventService from '../services/eventService';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';

const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const { data: events = [], isLoading } = useQuery({
        queryKey: ['calendar-events'],
        queryFn: () => eventService.searchEvents.available(),
        staleTime: 5 * 60 * 1000,
    });

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const startingDayOfWeek = firstDayOfMonth.getDay();

    const daysInMonth = lastDayOfMonth.getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    // Group events by date
    const eventsByDate = useMemo(() => {
        const grouped = {};
        events.forEach(event => {
            const eventDate = new Date(event.startDateTime);
            const dateKey = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}-${String(eventDate.getDate()).padStart(2, '0')}`;
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(event);
        });
        return grouped;
    }, [events]);

    const getEventsForDay = (day) => {
        const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return eventsByDate[dateKey] || [];
    };

    const goToPreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const today = new Date();
    const isToday = (day) => {
        return currentDate.getMonth() === today.getMonth() &&
               currentDate.getFullYear() === today.getFullYear() &&
               day === today.getDate();
    };

    return (
        <div className="min-h-screen bg-muted/30 py-8 px-4">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <CalendarIcon className="h-8 w-8 text-primary" />
                            Event Calendar
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Browse events by date
                        </p>
                    </div>
                    <Button onClick={goToToday} variant="outline">
                        Today
                    </Button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <Card key={i}>
                                <Skeleton className="h-64 w-full" />
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Calendar Header */}
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <h2 className="text-2xl font-bold">
                                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                                    </h2>
                                    <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Calendar Grid */}
                                <div className="grid grid-cols-7 gap-2">
                                    {/* Day headers */}
                                    {dayNames.map(day => (
                                        <div key={day} className="text-center font-semibold text-sm text-muted-foreground py-2">
                                            {day}
                                        </div>
                                    ))}

                                    {/* Empty cells for days before month starts */}
                                    {Array.from({ length: startingDayOfWeek }).map((_, i) => (
                                        <div key={`empty-${i}`} className="aspect-square" />
                                    ))}

                                    {/* Days of the month */}
                                    {days.map(day => {
                                        const dayEvents = getEventsForDay(day);
                                        const todayClass = isToday(day) ? 'ring-2 ring-primary bg-primary/5' : '';
                                        return (
                                            <div
                                                key={day}
                                                className={`aspect-square border rounded-lg p-2 ${todayClass} ${
                                                    dayEvents.length > 0 ? 'bg-primary/10' : ''
                                                }`}
                                            >
                                                <div className="text-sm font-medium mb-1">{day}</div>
                                                <div className="space-y-1">
                                                    {dayEvents.slice(0, 2).map(event => (
                                                        <Link
                                                            key={event.id}
                                                            to={`/events/${event.id}`}
                                                            className="block text-xs bg-primary text-primary-foreground rounded px-1 py-0.5 truncate hover:opacity-80"
                                                        >
                                                            {event.title}
                                                        </Link>
                                                    ))}
                                                    {dayEvents.length > 2 && (
                                                        <div className="text-xs text-muted-foreground">
                                                            +{dayEvents.length - 2} more
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Events List for Selected Month */}
                        <div>
                            <h3 className="text-xl font-semibold mb-4">Events This Month</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {events
                                    .filter(event => {
                                        const eventDate = new Date(event.startDateTime);
                                        return eventDate.getMonth() === currentDate.getMonth() &&
                                               eventDate.getFullYear() === currentDate.getFullYear();
                                    })
                                    .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime))
                                    .map(event => (
                                        <Link key={event.id} to={`/events/${event.id}`}>
                                            <Card className="hover:shadow-lg transition-shadow h-full">
                                                <CardContent className="p-4 space-y-2">
                                                    <div className="flex items-start justify-between">
                                                        <h4 className="font-semibold line-clamp-2">{event.title}</h4>
                                                        <Badge variant={event.status === 'ACTIVE' ? 'default' : 'secondary'}>
                                                            {event.status}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Clock className="h-4 w-4" />
                                                        <span>
                                                            {new Date(event.startDateTime).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <MapPin className="h-4 w-4" />
                                                        <span className="line-clamp-1">{event.location}</span>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalendarView;


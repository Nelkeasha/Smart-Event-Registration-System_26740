import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, MapPin, Users } from 'lucide-react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export function HeroSlider({ events = [], autoPlayInterval = 5000 }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Filter events that have images
    const eventsWithImages = events.filter(event => event.imageUrl);

    // If no events with images, return null
    if (eventsWithImages.length === 0) {
        return null;
    }

    // Auto-play functionality
    useEffect(() => {
        if (!isAutoPlaying || eventsWithImages.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % eventsWithImages.length);
        }, autoPlayInterval);

        return () => clearInterval(interval);
    }, [isAutoPlaying, eventsWithImages.length, autoPlayInterval]);

    const goToSlide = (index) => {
        setCurrentIndex(index);
        setIsAutoPlaying(false);
        // Resume auto-play after 10 seconds
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const goToPrevious = () => {
        setCurrentIndex((prev) => 
            prev === 0 ? eventsWithImages.length - 1 : prev - 1
        );
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % eventsWithImages.length);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const currentEvent = eventsWithImages[currentIndex];

    return (
        <div className="relative w-full h-[500px] md:h-[600px] rounded-xl overflow-hidden group">
            {/* Background Image */}
            <div 
                className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
                style={{ 
                    backgroundImage: `url(${currentEvent.imageUrl})`,
                    opacity: 0.9
                }}
            >
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
            </div>

            {/* Content */}
            <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-12">
                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">
                        {currentEvent.title}
                    </h2>
                    {currentEvent.description && (
                        <p className="text-white/90 text-lg md:text-xl mb-6 line-clamp-2 drop-shadow-md">
                            {currentEvent.description.length > 150 
                                ? currentEvent.description.substring(0, 150) + '...'
                                : currentEvent.description}
                        </p>
                    )}
                    
                    {/* Event Details */}
                    <div className="flex flex-wrap gap-4 mb-6 text-white/90">
                        {currentEvent.startDateTime && (
                            <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                <span className="text-sm md:text-base">
                                    {new Date(currentEvent.startDateTime).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </span>
                            </div>
                        )}
                        {currentEvent.location && (
                            <div className="flex items-center gap-2">
                                <MapPin className="h-5 w-5" />
                                <span className="text-sm md:text-base">
                                    {typeof currentEvent.location === 'string' 
                                        ? currentEvent.location 
                                        : currentEvent.location.name || 'Location TBD'}
                                </span>
                            </div>
                        )}
                        {currentEvent.currentRegistrations !== undefined && (
                            <div className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                <span className="text-sm md:text-base">
                                    {currentEvent.currentRegistrations} registered
                                </span>
                            </div>
                        )}
                    </div>

                    {/* CTA Button */}
                    <Button size="lg" asChild className="w-fit">
                        <Link to={`/events/${currentEvent.id}`}>
                            View Event Details
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Navigation Arrows */}
            {eventsWithImages.length > 1 && (
                <>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white rounded-full h-12 w-12 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={goToPrevious}
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white rounded-full h-12 w-12 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={goToNext}
                        aria-label="Next slide"
                    >
                        <ChevronRight className="h-6 w-6" />
                    </Button>
                </>
            )}

            {/* Slide Indicators */}
            {eventsWithImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                    {eventsWithImages.map((_, index) => (
                        <button
                            key={index}
                            className={cn(
                                "h-2 rounded-full transition-all duration-300",
                                index === currentIndex
                                    ? "w-8 bg-white"
                                    : "w-2 bg-white/50 hover:bg-white/75"
                            )}
                            onClick={() => goToSlide(index)}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

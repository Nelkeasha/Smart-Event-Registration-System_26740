import React, { useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { EventCard } from './EventCard';
import { cn } from '../../lib/utils';

export function EventCarousel({ events, title, viewAllLink, className, autoPlay = false, autoPlayInterval = 5000 }) {
    const scrollRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const [isPaused, setIsPaused] = useState(false);

    const checkScrollability = useCallback(() => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    }, []);

    const scroll = useCallback((direction) => {
        if (scrollRef.current) {
            const scrollAmount = scrollRef.current.clientWidth * 0.8;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
            // Check scrollability after scrolling
            setTimeout(checkScrollability, 300);
        }
    }, [checkScrollability]);

    // Auto-play functionality
    React.useEffect(() => {
        if (!autoPlay || isPaused || !canScrollRight) return;

        const interval = setInterval(() => {
            if (scrollRef.current && canScrollRight) {
                scroll('right');
            }
        }, autoPlayInterval);

        return () => clearInterval(interval);
    }, [autoPlay, isPaused, canScrollRight, autoPlayInterval, scroll]);

    React.useEffect(() => {
        checkScrollability();
        const handleResize = () => checkScrollability();
        const handleScroll = () => checkScrollability();
        
        window.addEventListener('resize', handleResize);
        if (scrollRef.current) {
            scrollRef.current.addEventListener('scroll', handleScroll);
        }
        
        return () => {
            window.removeEventListener('resize', handleResize);
            if (scrollRef.current) {
                scrollRef.current.removeEventListener('scroll', handleScroll);
            }
        };
    }, [events, checkScrollability]);

    if (!events || events.length === 0) {
        return null;
    }

    return (
        <div className={cn("relative", className)}>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
                {viewAllLink && (
                    <Button variant="ghost" size="sm" asChild>
                        <a href={viewAllLink} className="text-primary hover:underline flex items-center gap-1">
                            View All <ChevronRight className="h-4 w-4" />
                        </a>
                    </Button>
                )}
            </div>
            
            <div 
                className="relative group"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                {/* Left Arrow */}
                {canScrollLeft && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full h-10 w-10 flex items-center justify-center"
                        onClick={() => {
                            scroll('left');
                            setIsPaused(true);
                            setTimeout(() => setIsPaused(false), 10000);
                        }}
                        aria-label="Scroll left"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </Button>
                )}
                
                {/* Scrollable Container */}
                <div
                    ref={scrollRef}
                    className="flex gap-4 overflow-x-auto scroll-smooth pb-4 hide-scrollbar"
                    onScroll={checkScrollability}
                >
                    {events.map((event) => (
                        <div key={event.id} className="flex-shrink-0 w-[280px] md:w-[320px] lg:w-[360px]">
                            <EventCard event={event} />
                        </div>
                    ))}
                </div>
                
                {/* Right Arrow */}
                {canScrollRight && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full h-10 w-10 flex items-center justify-center"
                        onClick={() => {
                            scroll('right');
                            setIsPaused(true);
                            setTimeout(() => setIsPaused(false), 10000);
                        }}
                        aria-label="Scroll right"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </Button>
                )}
            </div>
        </div>
    );
}


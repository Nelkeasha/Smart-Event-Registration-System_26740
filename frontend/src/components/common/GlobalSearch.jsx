import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, X, Calendar, User, ArrowRight } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import searchService from '../../services/searchService';
import { cn } from '../../lib/utils';

const GlobalSearch = ({ className }) => {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const searchRef = useRef(null);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    // Debounce search query (reduced delay for faster response)
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query);
        }, 200);

        return () => clearTimeout(timer);
    }, [query]);

    // Fetch search results
    const { data: results = [], isLoading, isError, error } = useQuery({
        queryKey: ['global-search', debouncedQuery],
        queryFn: async () => {
            try {
                return await searchService.globalSearch(debouncedQuery);
            } catch (error) {
                // If server error, return empty array instead of throwing
                if (error.response?.status >= 500) {
                    console.error('Global search server error:', error);
                    return [];
                }
                throw error;
            }
        },
        enabled: debouncedQuery.length >= 2,
        staleTime: 5000,
        retry: false, // Don't retry on error to avoid spam
    });

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsOpen(false);
                setSelectedIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Highlight matching text in results
    const highlightText = (text, query) => {
        if (!query || !text) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        const parts = text.split(regex);
        return parts.map((part, index) => 
            regex.test(part) ? (
                <span key={index} className="font-semibold">{part}</span>
            ) : (
                part
            )
        );
    };

    const handleInputChange = (e) => {
        setQuery(e.target.value);
        setIsOpen(true);
        setSelectedIndex(-1);
    };

    const handleResultClick = (result) => {
        if (result.type === 'Event') {
            navigate(`/events/${result.id}`);
        } else if (result.type === 'Person') {
            navigate(`/persons`);
        }
        setIsOpen(false);
        setQuery('');
        setSelectedIndex(-1);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
            handleResultClick(results[selectedIndex]);
        } else if (results.length > 0) {
            handleResultClick(results[0]);
        } else if (query.trim()) {
            navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
            setIsOpen(false);
        }
    };

    // Keyboard navigation
    const handleKeyDown = (e) => {
        if (!isOpen || results.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            handleResultClick(results[selectedIndex]);
        } else if (e.key === 'Escape') {
            setIsOpen(false);
            setSelectedIndex(-1);
        }
    };

    const showResults = isOpen && debouncedQuery.length >= 2;
    const hasResults = results.length > 0;

    return (
        <div ref={searchRef} className={cn("relative w-full max-w-lg", className)}>
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                        ref={inputRef}
                        type="text"
                        placeholder="Search events, people..."
                        value={query}
                        onChange={handleInputChange}
                        onFocus={() => {
                            if (debouncedQuery.length >= 2) {
                                setIsOpen(true);
                            }
                        }}
                        onKeyDown={handleKeyDown}
                        className="pl-9 pr-9 h-10 text-sm border-gray-300 focus:border-primary focus:ring-primary"
                    />
                    {query && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0 hover:bg-gray-100"
                            onClick={() => {
                                setQuery('');
                                setIsOpen(false);
                                setSelectedIndex(-1);
                                inputRef.current?.focus();
                            }}
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    )}
                </div>
            </form>

            {/* Dropdown Results - Eventbrite Style */}
            {showResults && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-xl max-h-[400px] overflow-y-auto">
                        {isLoading ? (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                            <div className="flex items-center justify-center gap-2">
                                <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                <span>Searching...</span>
                            </div>
                        </div>
                    ) : isError && error?.response?.status >= 500 ? (
                        <div className="p-4">
                            <div className="text-sm text-muted-foreground mb-2">
                                Search temporarily unavailable. Showing cached results.
                            </div>
                            {results.length > 0 && (
                                <div className="text-xs text-muted-foreground">
                                    {results.length} result(s) found
                            </div>
                            )}
                            </div>
                    ) : !hasResults ? (
                        <div className="p-4">
                            <div className="text-sm text-muted-foreground mb-2">
                                No results found for "{debouncedQuery}"
                            </div>
                            <button
                                onClick={() => {
                                    navigate(`/explore?q=${encodeURIComponent(debouncedQuery)}`);
                                    setIsOpen(false);
                                }}
                                className="text-sm text-primary hover:underline flex items-center gap-1"
                            >
                                View all results <ArrowRight className="h-3 w-3" />
                            </button>
                            </div>
                        ) : (
                        <div className="py-1">
                            {results.map((result, index) => {
                                const isSelected = index === selectedIndex;
                                return (
                                    <button
                                        key={`${result.type}-${result.id}`}
                                        onClick={() => handleResultClick(result)}
                                        className={cn(
                                            "w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex items-start gap-3 border-l-2",
                                            isSelected ? "bg-gray-50 border-l-primary" : "border-l-transparent"
                                        )}
                                    >
                                        <div className="mt-0.5 flex-shrink-0">
                                            {result.type === 'Event' ? (
                                                <Calendar className="h-4 w-4 text-primary" />
                                            ) : (
                                                <User className="h-4 w-4 text-primary" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm text-gray-900">
                                                {highlightText(result.title, debouncedQuery)}
                                            </div>
                                            {result.description && (
                                                <div className="text-xs text-gray-500 truncate mt-0.5">
                                                    {result.description}
                                                </div>
                                            )}
                                            <div className="text-xs text-gray-400 mt-1 uppercase tracking-wide">
                                                {result.type}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                            {results.length > 0 && (
                                <div className="border-t border-gray-100 px-4 py-2">
                                    <button
                                        onClick={() => {
                                            navigate(`/explore?q=${encodeURIComponent(debouncedQuery)}`);
                                            setIsOpen(false);
                                        }}
                                        className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 w-full"
                                    >
                                        View all results for "{debouncedQuery}"
                                        <ArrowRight className="h-3 w-3" />
                                    </button>
                                </div>
                        )}
                    </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;


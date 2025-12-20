import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Globe, Clock, X } from 'lucide-react';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';

const LOCATIONS = [
    { id: 'kigali', name: 'Kigali City', type: 'city' },
    { id: 'musanze', name: 'Musanze', type: 'city' },
    { id: 'huye', name: 'Huye', type: 'city' },
    { id: 'rubavu', name: 'Rubavu', type: 'city' },
    { id: 'online', name: 'Browse Online Events', type: 'online' },
];

export function LocationSelector() {
    const [selectedLocation, setSelectedLocation] = useState('Rwanda');
    const [isDetecting, setIsDetecting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // Try to detect location from localStorage first
        const savedLocation = localStorage.getItem('selectedLocation');
        if (savedLocation) {
            setSelectedLocation(savedLocation);
            return;
        }

        // Try to detect current location
        if (navigator.geolocation) {
            setIsDetecting(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    // For Rwanda, we can approximate based on coordinates
                    // This is a simplified version - in production, use reverse geocoding API
                    const { latitude, longitude } = position.coords;
                    
                    // Approximate check for Rwanda/Kigali region
                    // Rwanda is approximately: lat -2.0 to -1.0, lon 28.8 to 30.9
                    if (latitude >= -2.5 && latitude <= -1.0 && longitude >= 28.0 && longitude <= 31.0) {
                        // Check if near Kigali (approximately -1.9441, 30.0619)
                        if (latitude >= -2.1 && latitude <= -1.8 && longitude >= 29.8 && longitude <= 30.3) {
                            setSelectedLocation('Kigali City');
                            localStorage.setItem('selectedLocation', 'Kigali City');
                        } else {
                            setSelectedLocation('Rwanda');
                            localStorage.setItem('selectedLocation', 'Rwanda');
                        }
                    }
                    setIsDetecting(false);
                },
                () => {
                    // Default to Rwanda if geolocation fails
                    setSelectedLocation('Rwanda');
                    setIsDetecting(false);
                },
                { timeout: 5000 }
            );
        }
    }, []);

    const handleLocationSelect = (location) => {
        if (location.type === 'online') {
            setSelectedLocation('Online Events');
            localStorage.setItem('selectedLocation', 'Online Events');
            navigate('/events?type=online');
        } else {
            setSelectedLocation(location.name);
            localStorage.setItem('selectedLocation', location.name);
            navigate(`/events?location=${encodeURIComponent(location.name)}`);
        }
    };

    const handleUseCurrentLocation = () => {
        setIsDetecting(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    if (latitude >= -2.1 && latitude <= -1.8 && longitude >= 29.8 && longitude <= 30.3) {
                        setSelectedLocation('Kigali City');
                        localStorage.setItem('selectedLocation', 'Kigali City');
                        navigate('/events?location=Kigali City');
                    } else {
                        setSelectedLocation('Rwanda');
                        localStorage.setItem('selectedLocation', 'Rwanda');
                        navigate('/events?location=Rwanda');
                    }
                    setIsDetecting(false);
                },
                () => {
                    setIsDetecting(false);
                }
            );
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="hidden sm:inline">{selectedLocation}</span>
                    <span className="sm:hidden">Location</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Choose a location</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleUseCurrentLocation} disabled={isDetecting}>
                    <Navigation className="h-4 w-4 mr-2" />
                    {isDetecting ? 'Detecting...' : 'Use my current location'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleLocationSelect({ id: 'online', name: 'Browse Online Events', type: 'online' })}>
                    <Globe className="h-4 w-4 mr-2" />
                    Browse online events
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {LOCATIONS.filter(loc => loc.type !== 'online').map((location) => (
                    <DropdownMenuItem 
                        key={location.id} 
                        onClick={() => handleLocationSelect(location)}
                        className={selectedLocation === location.name ? 'bg-muted' : ''}
                    >
                        <Clock className="h-4 w-4 mr-2" />
                        {location.name}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}


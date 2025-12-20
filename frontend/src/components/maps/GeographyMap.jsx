import React, { useMemo, useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { MapPin, Navigation, Loader2, AlertCircle } from 'lucide-react';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Rwanda approximate center coordinates
const RWANDA_CENTER = [-1.9403, 29.8739];
const RWANDA_ZOOM = 8;

// Province coordinates for Rwanda (approximate)
const PROVINCE_COORDINATES = {
    'Kigali City': [-1.9441, 30.0619],
    'Northern Province': [-1.6333, 29.9167],
    'Southern Province': [-2.4833, 29.7333],
    'Eastern Province': [-1.9333, 30.5833],
    'Western Province': [-2.1167, 29.3833],
};

// Component to center map on user location
function CenterMap({ center, zoom }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, zoom || 13);
        }
    }, [center, zoom, map]);
    return null;
}

const GeographyMap = ({ geographyData = [] }) => {
    const [userLocation, setUserLocation] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState(null);
    const [mapCenter, setMapCenter] = useState(RWANDA_CENTER);
    const [mapZoom, setMapZoom] = useState(RWANDA_ZOOM);

    // Calculate max attendees for color intensity
    const maxAttendees = useMemo(() => {
        if (!geographyData || geographyData.length === 0) return 1;
        return Math.max(...geographyData.map(d => d.attendees || 0), 1);
    }, [geographyData]);

    // Get user's current location using browser geolocation API
    const getCurrentLocation = () => {
        setIsLocating(true);
        setLocationError(null);

        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser.');
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const location = [latitude, longitude];
                setUserLocation(location);
                setMapCenter(location);
                setMapZoom(13);
                setIsLocating(false);
            },
            (error) => {
                let errorMessage = 'Unable to retrieve your location.';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location access denied by user.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out.';
                        break;
                }
                setLocationError(errorMessage);
                setIsLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    // Create markers from geography data
    const locationMarkers = useMemo(() => {
        if (!geographyData || geographyData.length === 0) return [];

        return geographyData
            .filter(item => item.attendees > 0)
            .map((item, index) => {
                // Try to match location name to province coordinates
                const locationName = item.location || '';
                let coordinates = null;

                // Find matching province
                for (const [province, coords] of Object.entries(PROVINCE_COORDINATES)) {
                    if (locationName.toLowerCase().includes(province.toLowerCase()) ||
                        province.toLowerCase().includes(locationName.toLowerCase())) {
                        coordinates = coords;
                        break;
                    }
                }

                // If no match, use approximate Rwanda location with slight offset
                if (!coordinates) {
                    coordinates = [
                        RWANDA_CENTER[0] + (Math.random() - 0.5) * 0.5,
                        RWANDA_CENTER[1] + (Math.random() - 0.5) * 0.5
                    ];
                }

                // Calculate marker size based on attendee count
                const radius = Math.max(500, Math.min(5000, (item.attendees / maxAttendees) * 5000));

                // Color intensity based on attendee count
                const intensity = Math.min(1, item.attendees / maxAttendees);
                const color = `rgba(240, 85, 55, ${0.3 + intensity * 0.7})`; // Primary color with opacity

                return {
                    id: index,
                    coordinates,
                    location: locationName,
                    attendees: item.attendees,
                    radius,
                    color
                };
            });
    }, [geographyData, maxAttendees]);

    // Custom icon for user location
    const userLocationIcon = L.divIcon({
        className: 'custom-user-marker',
        html: `<div style="
            width: 24px;
            height: 24px;
            background-color: #3b82f6;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Attendee Geography
                        </CardTitle>
                        <CardDescription>Distribution of attendees by location with real-time geolocation</CardDescription>
                    </div>
                    <Button
                        onClick={getCurrentLocation}
                        disabled={isLocating}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                    >
                        {isLocating ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Locating...
                            </>
                        ) : (
                            <>
                                <Navigation className="h-4 w-4" />
                                My Location
                            </>
                        )}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {locationError && (
                    <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4" />
                        <span>{locationError}</span>
                    </div>
                )}

                <div className="relative w-full h-[500px] rounded-lg overflow-hidden border-2 border-border">
                    <MapContainer
                        center={mapCenter}
                        zoom={mapZoom}
                        style={{ height: '100%', width: '100%', zIndex: 0 }}
                        scrollWheelZoom={true}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* Center map on location changes */}
                        <CenterMap center={mapCenter} zoom={mapZoom} />

                        {/* User location marker */}
                        {userLocation && (
                            <>
                                <Marker position={userLocation} icon={userLocationIcon}>
                                    <Popup>
                                        <div className="text-center">
                                            <strong>Your Location</strong>
                                            <br />
                                            <span className="text-xs text-muted-foreground">
                                                {userLocation[0].toFixed(6)}, {userLocation[1].toFixed(6)}
                                            </span>
                                        </div>
                                    </Popup>
                                </Marker>
                                <Circle
                                    center={userLocation}
                                    radius={500}
                                    pathOptions={{
                                        color: '#3b82f6',
                                        fillColor: '#3b82f6',
                                        fillOpacity: 0.1,
                                        weight: 2
                                    }}
                                />
                            </>
                        )}

                        {/* Attendee location markers with circles */}
                        {locationMarkers.map((marker) => (
                            <React.Fragment key={marker.id}>
                                <Marker
                                    position={marker.coordinates}
                                    icon={L.divIcon({
                                        className: 'custom-attendee-marker',
                                        html: `<div style="
                                            width: 16px;
                                            height: 16px;
                                            background-color: ${marker.color};
                                            border: 2px solid white;
                                            border-radius: 50%;
                                            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                                        "></div>`,
                                        iconSize: [16, 16],
                                        iconAnchor: [8, 8]
                                    })}
                                >
                                    <Popup>
                                        <div>
                                            <strong>{marker.location}</strong>
                                            <br />
                                            <span className="text-primary font-semibold">{marker.attendees}</span> attendees
                                        </div>
                                    </Popup>
                                </Marker>
                                <Circle
                                    key={`circle-${marker.id}`}
                                    center={marker.coordinates}
                                    radius={marker.radius}
                                    pathOptions={{
                                        color: marker.color,
                                        fillColor: marker.color,
                                        fillOpacity: 0.2,
                                        weight: 2
                                    }}
                                />
                            </React.Fragment>
                        ))}
                    </MapContainer>
                </div>

                {/* Legend */}
                <div className="mt-4 p-4 bg-muted/50 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold">Legend</span>
                        <span className="text-xs text-muted-foreground">Max: {maxAttendees} attendees</span>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
                            <span className="text-xs">Your Location</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-primary/70 border-2 border-white shadow-sm" />
                            <span className="text-xs">Attendee Locations</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-primary/30 border border-primary/50" />
                            <span className="text-xs">Attendance Area (size = count)</span>
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                {geographyData.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <h4 className="text-sm font-semibold">Detailed Breakdown</h4>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                            {geographyData.map((item, index) => (
                                <div key={index} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
                                    <span className="font-medium">{item.location}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 bg-muted rounded-full h-2">
                                            <div
                                                className="bg-primary h-2 rounded-full"
                                                style={{ width: `${((item.attendees || 0) / maxAttendees) * 100}%` }}
                                            />
                                        </div>
                                        <span className="font-semibold w-12 text-right">{item.attendees || 0}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {geographyData.length === 0 && (
                    <div className="text-center py-8">
                        <MapPin className="h-12 w-12 mx-auto mb-2 text-muted-foreground opacity-50" />
                        <p className="text-sm text-muted-foreground">No geography data available</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default GeographyMap;

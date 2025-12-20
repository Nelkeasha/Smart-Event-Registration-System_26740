import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import eventService from '../services/eventService';
import registrationService from '../services/registrationService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { CheckCircle2, Download, Calendar, QrCode, ArrowLeft, Share2, Mail } from 'lucide-react';

const OrderConfirmation = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const registrationIds = searchParams.get('registrations')?.split(',') || [];
    const [qrImages, setQrImages] = useState({});

    const { data: event, isLoading: eventLoading } = useQuery({
        queryKey: ['event', id],
        queryFn: () => eventService.getEventById(id),
        enabled: !!id
    });

    const { data: registrations = [], isLoading: regsLoading } = useQuery({
        queryKey: ['registrations', registrationIds],
        queryFn: async () => {
            const regs = await Promise.all(
                registrationIds.map(id => registrationService.getRegistrationById(id))
            );
            // Issue QR codes for all registrations that don't have one
            for (const reg of regs) {
                if (reg.status === 'CONFIRMED' && !reg.qrCodeHash) {
                    try {
                        await registrationService.issueQr(reg.id);
                        // Refetch to get updated QR hash
                        const updated = await registrationService.getRegistrationById(reg.id);
                        regs[regs.indexOf(reg)] = updated;
                    } catch (error) {
                        console.error('Failed to issue QR for registration', reg.id, error);
                    }
                }
            }
            return regs;
        },
        enabled: registrationIds.length > 0
    });

    useEffect(() => {
        // Load QR images for all registrations
        const loadQrImages = async () => {
            const images = {};
            for (const reg of registrations) {
                if (reg.qrCodeHash) {
                    try {
                        const imageUrl = await registrationService.getQrImage(reg.id);
                        images[reg.id] = imageUrl;
                    } catch (error) {
                        console.error('Failed to load QR image', error);
                    }
                }
            }
            setQrImages(images);
        };
        if (registrations.length > 0) {
            loadQrImages();
        }
    }, [registrations]);

    const handleDownloadTicket = async (registrationId) => {
        try {
            const imageUrl = qrImages[registrationId] || await registrationService.getQrImage(registrationId);
            const link = document.createElement('a');
            link.href = imageUrl;
            link.download = `ticket-${registrationId}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Failed to download ticket', error);
        }
    };

    const handleAddToCalendar = () => {
        if (!event) return;
        const startDate = new Date(event.startDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const endDate = new Date(event.endDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(event.description || '')}&location=${encodeURIComponent(event.location)}`;
        window.open(calendarUrl, '_blank');
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: `I'm attending: ${event?.title}`,
                text: `Check out this event: ${event?.title}`,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };

    if (eventLoading || regsLoading) {
        return (
            <div className="min-h-screen bg-muted/10">
                <div className="container mx-auto px-4 py-8 max-w-4xl">
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-background">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                        <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <h1 className="text-4xl font-bold mb-2">Order Confirmed!</h1>
                    <p className="text-lg text-muted-foreground">
                        You're all set. Your tickets are ready.
                    </p>
                </div>

                {/* Event Summary */}
                {event && (
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Event Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                                    <p className="text-muted-foreground">{event.description}</p>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-muted-foreground">Date & Time</span>
                                        <p className="font-medium">
                                            {new Date(event.startDateTime).toLocaleString('en-US', {
                                                weekday: 'long',
                                                month: 'long',
                                                day: 'numeric',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground">Location</span>
                                        <p className="font-medium">{event.location}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2 pt-4 border-t">
                                    <Button variant="outline" onClick={handleAddToCalendar}>
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Add to Calendar
                                    </Button>
                                    <Button variant="outline" onClick={handleShare}>
                                        <Share2 className="mr-2 h-4 w-4" />
                                        Share Event
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Tickets */}
                <div className="space-y-4 mb-6">
                    <h2 className="text-2xl font-bold">Your Tickets</h2>
                    {registrations.map((registration, index) => (
                        <Card key={registration.id} className="overflow-hidden">
                            <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    {/* QR Code */}
                                    <div className="flex-shrink-0">
                                        {qrImages[registration.id] ? (
                                            <div className="bg-white p-4 rounded-lg border-2 border-dashed">
                                                <img
                                                    src={qrImages[registration.id]}
                                                    alt="QR Code"
                                                    className="w-48 h-48"
                                                />
                                            </div>
                                        ) : registration.qrCodeHash ? (
                                            <div className="w-48 h-48 bg-muted flex items-center justify-center rounded-lg">
                                                <QrCode className="h-16 w-16 text-muted-foreground" />
                                                <p className="text-xs text-muted-foreground">Loading QR...</p>
                                            </div>
                                        ) : (
                                            <div className="w-48 h-48 bg-muted flex items-center justify-center rounded-lg">
                                                <QrCode className="h-16 w-16 text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Ticket Details */}
                                    <div className="flex-1 space-y-4">
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-semibold text-lg">Ticket #{index + 1}</h3>
                                                <Badge variant={registration.status === 'CONFIRMED' ? 'default' : 'secondary'}>
                                                    {registration.status}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {registration.attendeeName}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {registration.attendeeEmail}
                                            </p>
                                        </div>

                                        {registration.qrCodeHash && (
                                            <div className="space-y-2">
                                                <p className="text-xs text-muted-foreground">
                                                    QR Code Hash: <code className="bg-muted px-2 py-1 rounded">{registration.qrCodeHash.substring(0, 16)}...</code>
                                                </p>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleDownloadTicket(registration.id)}
                                                    >
                                                        <Download className="mr-2 h-4 w-4" />
                                                        Download Ticket
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="flex-1">
                        <Link to="/events">Browse More Events</Link>
                    </Button>
                    {user && (
                        <Button variant="outline" asChild className="flex-1">
                            <Link to="/tickets">View All My Tickets</Link>
                        </Button>
                    )}
                </div>

                {/* Help Text */}
                <div className="mt-8 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                    <p className="font-medium mb-2">What's next?</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>You'll receive a confirmation email with your tickets</li>
                        <li>Present your QR code at the event entrance</li>
                        <li>Add the event to your calendar so you don't forget</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;


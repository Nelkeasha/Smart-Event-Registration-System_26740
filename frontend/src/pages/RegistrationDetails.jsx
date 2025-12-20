import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import registrationService from '../services/registrationService';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft, Calendar, MapPin, Clock, QrCode, Download, CheckCircle2, User, Mail, Ticket } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

const RegistrationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const toast = useToast();
    const [qrImageUrl, setQrImageUrl] = useState(null);

    const { data: registration, isLoading, isError } = useQuery({
        queryKey: ['registration', id],
        queryFn: () => registrationService.getRegistrationById(id),
        enabled: !!id
    });

    const issueQrMutation = useMutation({
        mutationFn: (registrationId) => registrationService.issueQr(registrationId),
        onSuccess: async (data, registrationId) => {
            try {
                const imageUrl = await registrationService.getQrImage(registrationId);
                setQrImageUrl(imageUrl);
                toast.success('QR code generated successfully!');
            } catch (error) {
                console.error('Failed to load QR image', error);
                toast.error('Failed to load QR code image');
            }
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to generate QR code');
        }
    });

    const handleViewQr = async () => {
        if (registration.qrCodeHash) {
            try {
                const imageUrl = await registrationService.getQrImage(registration.id);
                setQrImageUrl(imageUrl);
            } catch (error) {
                console.error('Failed to load QR image', error);
                toast.error('Failed to load QR code image');
            }
        } else {
            await issueQrMutation.mutateAsync(registration.id);
        }
    };

    const handleDownloadQr = () => {
        if (qrImageUrl) {
            const link = document.createElement('a');
            link.href = qrImageUrl;
            link.download = `qr-code-${registration.id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success('QR code downloaded!');
        }
    };

    const getStatusBadge = (status) => {
        const variants = {
            'PENDING': { variant: 'secondary', label: 'Pending' },
            'CONFIRMED': { variant: 'default', label: 'Confirmed' },
            'CHECKED_IN': { variant: 'default', label: 'Checked In' },
            'CHECKED_OUT': { variant: 'outline', label: 'Checked Out' },
            'CANCELLED': { variant: 'destructive', label: 'Cancelled' }
        };
        const config = variants[status] || { variant: 'secondary', label: status };
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-6 max-w-4xl">
                <div className="space-y-6">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        );
    }

    if (isError || !registration) {
        return (
            <div className="container mx-auto p-6 max-w-4xl">
                <Card>
                    <CardContent className="p-12 text-center">
                        <h2 className="text-2xl font-bold mb-4">Registration Not Found</h2>
                        <p className="text-muted-foreground mb-6">
                            The registration you're looking for doesn't exist or you don't have access to it.
                        </p>
                        <Button asChild>
                            <Link to="/tickets">Back to My Tickets</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Verify user owns this registration
    if (user && registration.attendeeId !== user.id && registration.attendee?.id !== user.id) {
        return (
            <div className="container mx-auto p-6 max-w-4xl">
                <Card>
                    <CardContent className="p-12 text-center">
                        <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
                        <p className="text-muted-foreground mb-6">
                            You don't have permission to view this registration.
                        </p>
                        <Button asChild>
                            <Link to="/tickets">Back to My Tickets</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const event = registration.event;
    const formattedDate = event?.startDateTime ? new Date(event.startDateTime).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }) : 'N/A';
    const formattedTime = event?.startDateTime ? new Date(event.startDateTime).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
    }) : 'N/A';

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" asChild>
                        <Link to="/tickets">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Tickets
                        </Link>
                    </Button>
                </div>

                {/* Main Content */}
                <div className="grid md:grid-cols-3 gap-6">
                    {/* Left Column - Main Details */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-2xl">{event?.title || 'Event'}</CardTitle>
                                        <CardDescription className="mt-2">
                                            Registration Details
                                        </CardDescription>
                                    </div>
                                    {getStatusBadge(registration.status)}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Event Information */}
                                <div>
                                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                                        <Ticket className="h-5 w-5" />
                                        Event Information
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center text-sm">
                                            <Calendar className="w-4 h-4 mr-3 text-muted-foreground" />
                                            <span className="text-muted-foreground mr-2">Date:</span>
                                            <span className="font-medium">{formattedDate}</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <Clock className="w-4 h-4 mr-3 text-muted-foreground" />
                                            <span className="text-muted-foreground mr-2">Time:</span>
                                            <span className="font-medium">{formattedTime}</span>
                                        </div>
                                        {event?.location && (
                                            <div className="flex items-center text-sm">
                                                <MapPin className="w-4 h-4 mr-3 text-muted-foreground" />
                                                <span className="text-muted-foreground mr-2">Location:</span>
                                                <span className="font-medium">{event.location}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Registration Information */}
                                <div className="border-t pt-6">
                                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Registration Information
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center text-sm">
                                            <span className="text-muted-foreground mr-2">Registration ID:</span>
                                            <span className="font-mono font-medium">#{registration.id}</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <span className="text-muted-foreground mr-2">Attendee Name:</span>
                                            <span className="font-medium">
                                                {registration.attendeeName || `${registration.attendee?.firstName || ''} ${registration.attendee?.lastName || ''}`.trim() || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <Mail className="w-4 h-4 mr-3 text-muted-foreground" />
                                            <span className="text-muted-foreground mr-2">Email:</span>
                                            <span className="font-medium">{registration.attendeeEmail || registration.attendee?.email || 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <span className="text-muted-foreground mr-2">Registration Date:</span>
                                            <span className="font-medium">
                                                {registration.registrationDate ? new Date(registration.registrationDate).toLocaleString() : 'N/A'}
                                            </span>
                                        </div>
                                        {registration.checkInTime && (
                                            <div className="flex items-center text-sm">
                                                <CheckCircle2 className="w-4 h-4 mr-3 text-green-500" />
                                                <span className="text-muted-foreground mr-2">Checked In:</span>
                                                <span className="font-medium text-green-600">
                                                    {new Date(registration.checkInTime).toLocaleString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* QR Code Section */}
                                <div className="border-t pt-6">
                                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                                        <QrCode className="h-5 w-5" />
                                        QR Code Ticket
                                    </h3>
                                    {registration.qrCodeHash ? (
                                        <div className="space-y-4">
                                            {qrImageUrl ? (
                                                <div className="flex flex-col items-center space-y-4">
                                                    <div className="flex justify-center p-4 bg-white rounded-lg border-2 border-dashed">
                                                        <img src={qrImageUrl} alt="QR Code" className="w-48 h-48" />
                                                    </div>
                                                    <Button onClick={handleDownloadQr} className="w-full">
                                                        <Download className="w-4 h-4 mr-2" />
                                                        Download QR Code
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button onClick={handleViewQr} className="w-full" disabled={issueQrMutation.isPending}>
                                                    <QrCode className="w-4 h-4 mr-2" />
                                                    {issueQrMutation.isPending ? 'Loading QR Code...' : 'View QR Code'}
                                                </Button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <p className="text-sm text-muted-foreground">
                                                QR code not yet issued. Click the button below to generate your QR code ticket.
                                            </p>
                                            <Button onClick={handleViewQr} className="w-full" disabled={issueQrMutation.isPending}>
                                                <QrCode className="w-4 h-4 mr-2" />
                                                {issueQrMutation.isPending ? 'Generating...' : 'Generate QR Code'}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Quick Actions */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="outline" className="w-full" asChild>
                                    <Link to={`/events/${event?.id}`}>
                                        View Event Details
                                    </Link>
                                </Button>
                                {registration.qrCodeHash && (
                                    <Button variant="outline" className="w-full" onClick={handleViewQr}>
                                        <QrCode className="w-4 h-4 mr-2" />
                                        View QR Code
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Status Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {getStatusBadge(registration.status)}
                                    {registration.status === 'CHECKED_IN' && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            You have been checked in for this event.
                                        </p>
                                    )}
                                    {registration.status === 'CONFIRMED' && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Your registration is confirmed. Don't forget to bring your QR code!
                                        </p>
                                    )}
                                    {registration.status === 'PENDING' && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Your registration is pending confirmation.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegistrationDetails;


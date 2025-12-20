import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import registrationService from '../services/registrationService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Calendar, MapPin, Clock, QrCode, Download, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyTickets = () => {
    const { user } = useAuth();
    const toast = useToast();
    const [selectedRegistration, setSelectedRegistration] = useState(null);
    const [qrImageUrl, setQrImageUrl] = useState(null);
    const [page, setPage] = useState(0);
    const [pageSize] = useState(9);

    const { data: registrationsData, isLoading } = useQuery({
        queryKey: ['my-registrations', user?.id, page, pageSize],
        queryFn: () => registrationService.getRegistrationsByAttendeePaged(user?.id, page, pageSize),
        enabled: !!user?.id,
        keepPreviousData: true,
    });

    const registrations = registrationsData?.content || [];

    const issueQrMutation = useMutation({
        mutationFn: (registrationId) => registrationService.issueQr(registrationId),
        onSuccess: async (data, registrationId) => {
            // Fetch QR image
            try {
                const imageUrl = await registrationService.getQrImage(registrationId);
                setQrImageUrl(imageUrl);
                setSelectedRegistration(data);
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

    const handleViewQr = async (registration) => {
        setSelectedRegistration(registration);
        if (registration.qrCodeHash) {
            // QR already issued, fetch image
            try {
                const imageUrl = await registrationService.getQrImage(registration.id);
                setQrImageUrl(imageUrl);
            } catch (error) {
                console.error('Failed to load QR image', error);
                toast.error('Failed to load QR code image');
            }
        } else {
            // Issue QR code
            await issueQrMutation.mutateAsync(registration.id);
        }
    };

    const handleDownloadQr = () => {
        if (qrImageUrl) {
            const link = document.createElement('a');
            link.href = qrImageUrl;
            link.download = `qr-code-${selectedRegistration.id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success('QR code downloaded!');
        }
    };

    const getStatusBadge = (status) => {
        const variants = {
            'PENDING': 'secondary',
            'CONFIRMED': 'default',
            'CHECKED_IN': 'default',
            'CHECKED_OUT': 'outline',
            'CANCELLED': 'destructive'
        };
        return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <Skeleton className="h-9 w-48 mb-2" />
                        <Skeleton className="h-5 w-64" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-6 w-3/4 mb-2" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-20 w-full mb-4" />
                                <Skeleton className="h-10 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">My Tickets</h1>
                    <p className="text-muted-foreground">View and manage your event registrations</p>
                </div>
                <Button asChild variant="outline">
                    <Link to="/events">Browse Events</Link>
                </Button>
            </div>

            {registrations.length === 0 && !isLoading ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium mb-2">No tickets yet</h3>
                        <p className="text-muted-foreground mb-4">You haven't registered for any events.</p>
                        <Button asChild>
                            <Link to="/events">Find Events</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {registrations.map((reg) => (
                        <Card key={reg.id} className="overflow-hidden">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    {getStatusBadge(reg.status)}
                                    {reg.qrCodeHash && (
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    )}
                                </div>
                                <CardTitle className="mt-2">{reg.event?.title || 'Event'}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {reg.event && (
                                    <>
                                        <div className="flex items-center text-sm text-muted-foreground">
                                            <Calendar className="w-4 h-4 mr-2" />
                                            <span>{new Date(reg.event.startDateTime).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex items-center text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4 mr-2" />
                                            <span>{new Date(reg.event.startDateTime).toLocaleTimeString()}</span>
                                        </div>
                                        <div className="flex items-center text-sm text-muted-foreground">
                                            <MapPin className="w-4 h-4 mr-2" />
                                            <span className="truncate">{reg.event.location}</span>
                                        </div>
                                    </>
                                )}
                                <div className="flex gap-2 pt-2 border-t">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => handleViewQr(reg)}
                                    >
                                        <QrCode className="w-4 h-4 mr-2" />
                                        {reg.qrCodeHash ? 'View QR' : 'Get QR'}
                                    </Button>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link to={`/registrations/${reg.id}`}>Details</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {registrationsData && registrationsData.totalPages > 1 && (
                        <div className="flex items-center justify-center space-x-2 py-6">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => Math.max(0, p - 1))}
                                disabled={page === 0 || isLoading || registrationsData.first}
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground px-4">
                                Page {registrationsData.number + 1} of {registrationsData.totalPages} ({registrationsData.totalElements} total)
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(p => p + 1)}
                                disabled={registrationsData.last || isLoading}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}

            {/* QR Code Modal */}
            {selectedRegistration && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-md w-full">
                        <CardHeader>
                            <CardTitle>QR Code Ticket</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-center space-y-2">
                                <p className="font-medium">{selectedRegistration.event?.title}</p>
                                <p className="text-sm text-muted-foreground">
                                    {selectedRegistration.attendee?.firstName} {selectedRegistration.attendee?.lastName}
                                </p>
                            </div>
                            {qrImageUrl ? (
                                <div className="flex justify-center p-4 bg-white rounded-lg">
                                    <img src={qrImageUrl} alt="QR Code" className="w-64 h-64" />
                                </div>
                            ) : issueQrMutation.isPending ? (
                                <div className="flex justify-center p-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground">Generating QR code...</p>
                            )}
                            {qrImageUrl && (
                                <Button className="w-full" onClick={handleDownloadQr}>
                                    <Download className="w-4 h-4 mr-2" />
                                    Download QR Code
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                    setSelectedRegistration(null);
                                    setQrImageUrl(null);
                                }}
                            >
                                Close
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default MyTickets;


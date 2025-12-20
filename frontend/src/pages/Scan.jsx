import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { QrCode, CheckCircle2, XCircle, Search } from 'lucide-react';
import registrationService from '../services/registrationService';
import { useToast } from '../hooks/useToast';

const Scan = () => {
    const [hash, setHash] = useState('');
    const [scannedRegistration, setScannedRegistration] = useState(null);
    const toast = useToast();
    const queryClient = useQueryClient();

    const validateMutation = useMutation({
        mutationFn: (hashValue) => registrationService.validateByHash(hashValue).catch(err => {
            throw err;
        }),
        onSuccess: (data) => {
            setScannedRegistration(data);
            // Check if already checked in
            const isAlreadyCheckedIn = data.status === 'CHECKED_IN' || 
                                      data.checkInTime != null ||
                                      data.attendanceRecord != null;
            if (isAlreadyCheckedIn) {
                toast.warning('This QR code has already been used. Attendee is already checked in.', {
                    duration: 5000
                });
            } else {
                toast.success('QR Code validated successfully!');
            }
        },
        onError: () => {
            toast.error('Invalid QR code or registration not found');
            setScannedRegistration(null);
        }
    });

    const checkInMutation = useMutation({
        mutationFn: ({ id, method, scannerId, scannerLocation }) => 
            registrationService.checkIn(id, method, scannerId, scannerLocation),
        onSuccess: () => {
            toast.success('Check-in successful!');
            setScannedRegistration(null);
            setHash('');
            queryClient.invalidateQueries(['registrations']);
        },
        onError: (error) => {
            const errorMessage = error.response?.data?.message || error.message || 'Check-in failed';
            
            // Check if it's a duplicate check-in error
            if (errorMessage.includes('already checked in') || 
                errorMessage.includes('already been used') ||
                errorMessage.includes('already exists')) {
                toast.error('This QR code has already been used. Duplicate check-ins are not allowed.', {
                    duration: 5000
                });
                // Refresh the registration to show updated status
                if (scannedRegistration?.id) {
                    validateMutation.mutate(hash);
                }
            } else {
                toast.error(errorMessage);
            }
        }
    });

    const handleScan = () => {
        if (!hash.trim()) {
            toast.error('Please enter a QR code hash');
            return;
        }
        validateMutation.mutate(hash);
    };

    const handleCheckIn = () => {
        if (!scannedRegistration) return;
        
        checkInMutation.mutate({
            id: scannedRegistration.id,
            method: 'QR_CODE',
            scannerId: 'scanner-1',
            scannerLocation: 'Main Entrance'
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">QR Code Scanner</h1>
                <p className="text-muted-foreground">Scan or enter QR code hash to validate and check-in attendees</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <QrCode className="h-5 w-5" />
                        Scan QR Code
                    </CardTitle>
                    <CardDescription>Enter the QR code hash from the attendee's ticket</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="hash">QR Code Hash</Label>
                        <div className="flex gap-2">
                            <Input
                                id="hash"
                                placeholder="Enter QR code hash..."
                                value={hash}
                                onChange={(e) => setHash(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                            />
                            <Button onClick={handleScan} disabled={validateMutation.isPending}>
                                <Search className="h-4 w-4 mr-2" />
                                Validate
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {scannedRegistration && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            {scannedRegistration.status === 'CONFIRMED' ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                            ) : (
                                <XCircle className="h-5 w-5 text-red-500" />
                            )}
                            Registration Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-muted-foreground">Attendee Name</Label>
                                <p className="font-medium">{scannedRegistration.attendeeName}</p>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">Email</Label>
                                <p className="font-medium">{scannedRegistration.attendeeEmail}</p>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">Event</Label>
                                <p className="font-medium">{scannedRegistration.eventTitle}</p>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">Status</Label>
                                <p className="font-medium">{scannedRegistration.status}</p>
                            </div>
                        </div>

                        {(scannedRegistration.status === 'CONFIRMED' || scannedRegistration.status === 'PENDING') && 
                         !scannedRegistration.attendanceRecord && 
                         scannedRegistration.status !== 'CHECKED_IN' && (
                            <Button 
                                onClick={handleCheckIn} 
                                className="w-full"
                                disabled={checkInMutation.isPending || scannedRegistration.status === 'CHECKED_IN'}
                            >
                                {checkInMutation.isPending ? 'Processing...' : 'Check In Attendee'}
                            </Button>
                        )}
                        
                        {scannedRegistration.status === 'CHECKED_IN' && !scannedRegistration.attendanceRecord && (
                            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                <p className="text-yellow-700 dark:text-yellow-400 font-medium">
                                    ⚠ This QR code has already been used. Check-in status: CHECKED_IN
                                </p>
                            </div>
                        )}

                        {scannedRegistration.attendanceRecord && (
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <p className="text-green-700 dark:text-green-400 font-medium">
                                    ✓ Already checked in at {new Date(scannedRegistration.attendanceRecord.checkInTime).toLocaleString()}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default Scan;


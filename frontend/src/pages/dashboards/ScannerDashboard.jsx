import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { QrCode, ScanLine, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import registrationService from '../../services/registrationService';
import eventService from '../../services/eventService';
import { useAuth } from '../../hooks/useAuth';

const ScannerDashboard = () => {
    const { user } = useAuth();
    const allowedRoles = ['SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'];
    
    // All hooks must be called unconditionally at the top level
    const [qrHash, setQrHash] = useState('');
    const [scanResult, setScanResult] = useState(null);
    const [isScanning, setIsScanning] = useState(false);

    // Fetch active events for context
    const { data: activeEvents = [] } = useQuery({
        queryKey: ['active-events'],
        queryFn: () => eventService.searchEvents.byStatus('ACTIVE'),
        enabled: !!user && allowedRoles.includes(user?.role)
    });

    const validateMutation = useMutation({
        mutationFn: (hash) => registrationService.validateQrHash(hash),
        onSuccess: (data) => {
            setScanResult({ success: true, registration: data });
            setQrHash('');
        },
        onError: (error) => {
            setScanResult({ success: false, error: error.response?.data?.message || 'Invalid QR code' });
        }
    });

    const checkInMutation = useMutation({
        mutationFn: ({ registrationId, checkInData }) => registrationService.checkIn(registrationId, checkInData),
        onSuccess: () => {
            setScanResult(prev => ({ ...prev, checkedIn: true }));
        }
    });

    // Security check: Verify user has required role (after all hooks)
    if (!user || !allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard based on user role
        const getDashboardPath = (role) => {
            switch (role) {
                case 'ATTENDEE': return '/dashboard/attendee';
                case 'EVENT_ORGANIZER': return '/dashboard/organizer';
                case 'ORG_ADMIN': return '/dashboard/org-admin';
                case 'SYSTEM_ADMIN': return '/dashboard/admin';
                default: return '/dashboard/attendee';
            }
        };
        return <Navigate to={getDashboardPath(user?.role) || '/dashboard/attendee'} replace />;
    }

    const handleScan = async () => {
        if (!qrHash.trim()) return;
        setIsScanning(true);
        setScanResult(null);
        try {
            await validateMutation.mutateAsync(qrHash);
        } finally {
            setIsScanning(false);
        }
    };

    const handleCheckIn = async (registrationId) => {
        await checkInMutation.mutateAsync({
            registrationId,
            checkInData: {
                method: 'QR_CODE',
                scannerId: `scanner-${user?.id || 'unknown'}`,
                scannerLocation: 'Main Entrance',
                checkedInByPersonId: user?.id
            }
        });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-orange-600">Scanner Portal</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-orange-50 border-orange-200">
                    <CardHeader>
                        <CardTitle>QR Code Scanner</CardTitle>
                        <CardDescription>Enter or scan QR code hash to validate registration</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="qr-hash">QR Code Hash</Label>
                            <Input
                                id="qr-hash"
                                placeholder="Enter QR hash or scan code"
                                value={qrHash}
                                onChange={(e) => setQrHash(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                            />
                        </div>
                        <Button 
                            size="lg" 
                            className="w-full" 
                            onClick={handleScan}
                            disabled={isScanning || !qrHash.trim()}
                        >
                            {isScanning ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Validating...
                                </>
                            ) : (
                                <>
                                    <QrCode className="mr-2 h-5 w-5" />
                                    Validate QR Code
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Events</CardTitle>
                        <ScanLine className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeEvents.length}</div>
                        <p className="text-xs text-muted-foreground">Events accepting check-ins</p>
                    </CardContent>
                </Card>
            </div>

            {/* Scan Result */}
            {scanResult && (
                <Card className={scanResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            {scanResult.success ? (
                                <>
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                    Valid Registration
                                </>
                            ) : (
                                <>
                                    <XCircle className="h-5 w-5 text-red-600" />
                                    Invalid QR Code
                                </>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {scanResult.success && scanResult.registration ? (
                            <>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Attendee:</span>
                                        <span className="font-medium">{scanResult.registration.attendee?.firstName} {scanResult.registration.attendee?.lastName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Event:</span>
                                        <span className="font-medium">{scanResult.registration.event?.title}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Status:</span>
                                        <Badge variant={scanResult.registration.status === 'CONFIRMED' ? 'default' : 'secondary'}>
                                            {scanResult.registration.status}
                                        </Badge>
                                    </div>
                                </div>
                                {!scanResult.checkedIn && scanResult.registration.status === 'CONFIRMED' && (
                                    <Button 
                                        className="w-full" 
                                        onClick={() => handleCheckIn(scanResult.registration.id)}
                                        disabled={checkInMutation.isPending}
                                    >
                                        {checkInMutation.isPending ? 'Checking in...' : 'Check In Attendee'}
                                    </Button>
                                )}
                                {scanResult.checkedIn && (
                                    <div className="bg-green-100 text-green-800 p-3 rounded-md text-center font-medium">
                                        ✓ Successfully checked in!
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-red-600">{scanResult.error}</p>
                        )}
                        <Button variant="outline" className="w-full" onClick={() => {
                            setScanResult(null);
                            setQrHash('');
                        }}>
                            Clear
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default ScannerDashboard;

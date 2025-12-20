import React, { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { QrCode, Camera, CameraOff, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import registrationService from '../services/registrationService';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { Html5Qrcode } from 'html5-qrcode';

const ScannerCamera = () => {
    const { user } = useAuth();
    const toast = useToast();
    const html5QrCodeRef = useRef(null);
    const recentlyScannedRef = useRef(new Set()); // Use ref for synchronous duplicate detection
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);
    const [isOffline, setIsOffline] = useState(!navigator.onLine);
    const [scannedCount, setScannedCount] = useState(0);

    // Check for offline mode
    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);
        
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Initialize camera with QR scanner
    const startCamera = async () => {
        // Set scanning state first so the DOM element renders
        setIsScanning(true);
        setError(null);
        
        // Wait for React to render the element
        await new Promise(resolve => setTimeout(resolve, 200));
        
        try {
            const elementId = "qr-reader";
            const element = document.getElementById(elementId);
            if (!element) {
                setIsScanning(false);
                throw new Error('Scanner element not found. Please refresh the page.');
            }
            
            const html5QrCode = new Html5Qrcode(elementId);
            html5QrCodeRef.current = html5QrCode;
            
            // Try to get available cameras first
            let devices = [];
            try {
                devices = await Html5Qrcode.getCameras();
            } catch (camErr) {
                console.warn('Could not enumerate cameras:', camErr);
            }
            
            if (devices && devices.length === 0) {
                // No cameras found, but try anyway with default config
                console.warn('No cameras enumerated, trying default configuration');
            }
            
            // Use the first available camera or try environment (back camera)
            const cameraIdOrConfig = devices && devices.length > 0 
                ? devices[0].id 
                : { facingMode: "environment" };
            
            await html5QrCode.start(
                cameraIdOrConfig,
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                },
                (decodedText) => {
                    // QR code detected - process immediately
                    // Don't pause here, let handleQrDetected handle it if needed
                    handleQrDetected(decodedText);
                },
                (errorMessage) => {
                    // Ignore scanning errors (just means no QR code detected yet)
                    // Only log if it's not a "not found" error
                    if (!errorMessage.includes('No QR code found') && 
                        !errorMessage.includes('NotFoundException')) {
                        console.debug('Scanning:', errorMessage);
                    }
                }
            );
            
        } catch (err) {
            console.error('Camera access error:', err);
            setIsScanning(false);
            let errorMsg = 'Unable to access camera. ';
            
            if (err.name === 'NotAllowedError' || err.message?.includes('permission')) {
                errorMsg += 'Please allow camera permissions in your browser settings and try again.';
            } else if (err.name === 'NotFoundError' || err.message?.includes('No cameras')) {
                errorMsg += 'No camera found on this device.';
            } else if (err.message?.includes('Device in use') || err.message?.includes('NotReadableError')) {
                errorMsg += 'Camera is already in use by another application. Please close other apps using the camera and try again.';
            } else if (err.message) {
                errorMsg += err.message;
            } else {
                errorMsg += 'Please check your browser settings and try again.';
            }
            
            setError(errorMsg);
            toast.error(errorMsg);
            
            // Clean up on error
            if (html5QrCodeRef.current) {
                try {
                    html5QrCodeRef.current.clear();
                } catch {
                    // Ignore cleanup errors
                }
                html5QrCodeRef.current = null;
            }
        }
    };

    const stopCamera = async () => {
        try {
            if (html5QrCodeRef.current) {
                if (html5QrCodeRef.current.isScanning) {
                    await html5QrCodeRef.current.stop();
                }
                html5QrCodeRef.current.clear();
            }
        } catch (err) {
            console.error('Error stopping camera:', err);
        } finally {
            setIsScanning(false);
            html5QrCodeRef.current = null;
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    const validateMutation = useMutation({
        mutationFn: (hash) => registrationService.validateQrHash(hash),
        onSuccess: (data) => {
            // Check if already checked in
            const isAlreadyCheckedIn = data.status === 'CHECKED_IN' || 
                                       data.checkInTime != null;
            
            setScanResult({ 
                success: true, 
                registration: data,
                alreadyCheckedIn: isAlreadyCheckedIn
            });
            setScannedCount(prev => prev + 1);
            
            if (isAlreadyCheckedIn) {
                toast.warning('This attendee is already checked in!', {
                    duration: 4000
                });
            } else {
                toast.success('QR Code validated successfully!');
            }
            
            // Resume scanning after a delay (only if scanner exists and was paused)
            // Don't auto-clear if there's a check-in button - let user check in first
            const shouldAutoClear = isAlreadyCheckedIn || 
                                  (data.status !== 'PENDING' && data.status !== 'CONFIRMED');
            if (shouldAutoClear) {
                setTimeout(() => {
                    if (html5QrCodeRef.current) {
                        try {
                            if (!html5QrCodeRef.current.isScanning) {
                                html5QrCodeRef.current.resume();
                            }
                        } catch (err) {
                            console.debug('Could not resume scanner:', err);
                        }
                    }
                    setScanResult(null);
                }, isAlreadyCheckedIn ? 4000 : 3000);
            }
        },
        onError: (error) => {
            setScanResult({ 
                success: false, 
                error: error.response?.data?.message || 'Invalid QR code' 
            });
            toast.error('Invalid QR code or registration not found');
            // Resume scanning after error (only if scanner exists and was paused)
            setTimeout(() => {
                if (html5QrCodeRef.current) {
                    try {
                        if (!html5QrCodeRef.current.isScanning) {
                            html5QrCodeRef.current.resume();
                        }
                    } catch (err) {
                        console.debug('Could not resume scanner:', err);
                    }
                }
            }, 2000);
        }
    });

    const checkInMutation = useMutation({
        mutationFn: ({ registrationId, checkInData }) => 
            registrationService.checkIn(
                registrationId,
                checkInData.method || 'QR_CODE',
                checkInData.scannerId,
                checkInData.scannerLocation,
                checkInData.checkedInByPersonId
            ),
        onSuccess: async (data, variables) => {
            toast.success('Check-in successful!');
            
            // Refresh the registration data to get updated status
            try {
                const updatedRegistration = await registrationService.getRegistrationById(variables.registrationId);
                setScanResult(prev => ({
                    ...prev,
                    checkedIn: true,
                    alreadyCheckedIn: true,
                    registration: {
                        ...prev.registration,
                        ...updatedRegistration,
                        status: 'CHECKED_IN',
                        checkInTime: updatedRegistration.checkInTime || new Date().toISOString(),
                        attendanceRecord: updatedRegistration.attendanceRecord
                    }
                }));
            } catch (err) {
                // If refresh fails, just update the status locally
                setScanResult(prev => ({
                    ...prev,
                    checkedIn: true,
                    alreadyCheckedIn: true,
                    registration: {
                        ...prev.registration,
                        status: 'CHECKED_IN',
                        checkInTime: new Date().toISOString()
                    }
                }));
            }
            
            // Keep the result visible longer so user can see the success
            setTimeout(() => {
                setScanResult(null);
                // Resume scanning after clearing result
                if (html5QrCodeRef.current) {
                    try {
                        if (!html5QrCodeRef.current.isScanning) {
                            html5QrCodeRef.current.resume();
                        }
                    } catch (err) {
                        console.debug('Could not resume scanner:', err);
                    }
                }
            }, 5000); // Increased from 2000 to 5000ms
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
                // Mark as already checked in to prevent further attempts
                setScanResult(prev => ({
                    ...prev,
                    alreadyCheckedIn: true,
                    checkedIn: true
                }));
            } else {
                toast.error(errorMessage);
            }
        }
    });

    // QR code detection is handled automatically by html5-qrcode
    // This function is called when a QR code is detected

    const handleQrDetected = (qrData) => {
        const data = qrData.trim();
        
        // Prevent duplicate scans within 5 seconds - check synchronously using ref
        if (recentlyScannedRef.current.has(data)) {
            console.log('Duplicate scan detected, ignoring...');
            return; // Silently ignore, don't show toast to avoid spam
        }
        
        // Immediately add to recently scanned set to prevent rapid duplicates (synchronous)
        recentlyScannedRef.current.add(data);
        
        // Remove from set after 5 seconds
        setTimeout(() => {
            recentlyScannedRef.current.delete(data);
        }, 5000);
        
        console.log('QR Code detected:', data);
        
        // Pause scanning while processing (only if actually scanning, wrap in try-catch)
        let wasScanning = false;
        if (html5QrCodeRef.current) {
            try {
                if (html5QrCodeRef.current.isScanning) {
                    html5QrCodeRef.current.pause();
                    wasScanning = true;
                }
            } catch (err) {
                // Ignore pause errors (scanner might already be paused/stopped)
                console.debug('Could not pause scanner:', err);
            }
        }
        
        // Check if it's a REG: payload format (REG:registrationId:token)
        if (data.startsWith('REG:')) {
            
            // Use the payload validation endpoint
            toast.info('QR code detected, validating...');
            registrationService.validateQrPayload(data)
                .then(registration => {
                    // Check if already checked in
                    const isAlreadyCheckedIn = registration.status === 'CHECKED_IN' || 
                                               registration.checkInTime != null;
                    
                    setScanResult({ 
                        success: true, 
                        registration,
                        alreadyCheckedIn: isAlreadyCheckedIn
                    });
                    setScannedCount(prev => prev + 1);
                    
                    if (isAlreadyCheckedIn) {
                        toast.warning('This attendee is already checked in!', {
                            duration: 4000
                        });
                    } else {
                        toast.success('QR Code validated successfully!');
                    }
                    
                    // Resume scanning after a delay (only if we paused it)
                    // Don't auto-clear if there's a check-in button - let user check in first
                    const shouldAutoClear = isAlreadyCheckedIn || 
                                          (registration.status !== 'PENDING' && registration.status !== 'CONFIRMED');
                    if (shouldAutoClear) {
                        setTimeout(() => {
                            if (html5QrCodeRef.current && wasScanning) {
                                try {
                                    if (!html5QrCodeRef.current.isScanning) {
                                        html5QrCodeRef.current.resume();
                                    }
                                } catch (err) {
                                    console.debug('Could not resume scanner:', err);
                                }
                            }
                            setScanResult(null);
                        }, isAlreadyCheckedIn ? 4000 : 3000);
                    }
                })
                .catch(error => {
                    setScanResult({ 
                        success: false, 
                        error: error.response?.data?.message || 'Invalid QR code' 
                    });
                    toast.error('Invalid QR code or registration not found');
                    // Resume scanning after error (only if we paused it)
                    setTimeout(() => {
                        if (html5QrCodeRef.current && wasScanning) {
                            try {
                                if (!html5QrCodeRef.current.isScanning) {
                                    html5QrCodeRef.current.resume();
                                }
                            } catch (err) {
                                console.debug('Could not resume scanner:', err);
                            }
                        }
                    }, 2000);
                });
            return;
        }
        
        // If it's a URL, extract the hash
        let hash = data;
        if (data.includes('/')) {
            hash = data.split('/').pop() || data;
        }
        
        // If it contains 'hash=' or similar, extract it
        if (data.includes('hash=')) {
            hash = data.split('hash=')[1].split('&')[0].split('#')[0];
        }
        
        // Clean up the hash
        hash = hash.trim();
        
        // Validate the hash (should be hexadecimal, typically 32-64 chars for SHA-256)
        if (hash && /^[a-f0-9]{32,64}$/i.test(hash)) {
            // Note: wasScanning is already set above if we paused
            validateMutation.mutate(hash);
        } else {
            console.warn('QR code format not recognized:', hash.substring(0, 50));
            toast.error(`Invalid QR code format. Detected: ${hash.substring(0, 20)}... Please scan a valid registration QR code.`);
            // Resume scanning after error (only if we paused it)
            setTimeout(() => {
                if (html5QrCodeRef.current && wasScanning) {
                    try {
                        if (!html5QrCodeRef.current.isScanning) {
                            html5QrCodeRef.current.resume();
                        }
                    } catch (err) {
                        console.debug('Could not resume scanner:', err);
                    }
                }
            }, 2000);
        }
    };

    const handleCheckIn = (registrationId) => {
        // Prevent check-in if already checked in
        if (scanResult?.alreadyCheckedIn || 
            scanResult?.registration?.status === 'CHECKED_IN' ||
            scanResult?.registration?.checkInTime != null) {
            toast.error('This QR code has already been used. Duplicate check-ins are not allowed.', {
                duration: 5000
            });
            return;
        }
        
        // Double-check registration status before attempting check-in
        if (scanResult?.registration?.status && 
            ['CHECKED_IN', 'CHECKED_OUT'].includes(scanResult.registration.status)) {
            toast.error('This attendee has already been checked in. QR code is one-time use only.', {
                duration: 5000
            });
            return;
        }
        
        checkInMutation.mutate({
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
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">QR Code Scanner</h1>
                    <p className="text-muted-foreground">Scan attendee QR codes to validate and check-in</p>
                </div>
                {isOffline && (
                    <Badge variant="secondary" className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Offline Mode
                    </Badge>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Camera View */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Camera className="h-5 w-5" />
                            Camera Scanner
                        </CardTitle>
                        <CardDescription>
                            {isScanning ? 'Position QR code within the frame' : 'Click start to begin scanning'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!isScanning ? (
                            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                                <div className="text-center space-y-4">
                                    <CameraOff className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
                                    <p className="text-muted-foreground">Camera not active</p>
                                    <Button onClick={startCamera} size="lg">
                                        <Camera className="mr-2 h-5 w-5" />
                                        Start Camera
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="relative">
                                <div 
                                    id="qr-reader" 
                                    className="w-full aspect-video bg-black rounded-lg"
                                    style={{ minHeight: '300px' }}
                                />
                                <div className="mt-4 flex gap-2">
                                    <Button variant="outline" onClick={stopCamera} className="w-full">
                                        <CameraOff className="mr-2 h-4 w-4" />
                                        Stop Camera
                                    </Button>
                                </div>
                                <p className="text-sm text-muted-foreground mt-2 text-center">
                                    Position the QR code within the frame. Scanning automatically...
                                </p>
                            </div>
                        )}
                        {error && (
                            <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg">
                                {error}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Scan Results */}
                <Card>
                    <CardHeader>
                        <CardTitle>Scan Results</CardTitle>
                        <CardDescription>
                            {scannedCount > 0 && `${scannedCount} QR codes scanned today`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {scanResult ? (
                            <div className="space-y-4">
                                {scanResult.success ? (
                                    <>
                                        <div className="flex items-center gap-2 text-green-600">
                                            <CheckCircle2 className="h-5 w-5" />
                                            <span className="font-semibold">Valid Registration</span>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <div>
                                                <span className="text-muted-foreground">Attendee:</span>
                                                <p className="font-medium">{scanResult.registration.attendeeName}</p>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Email:</span>
                                                <p className="font-medium">{scanResult.registration.attendeeEmail}</p>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Event:</span>
                                                <p className="font-medium">{scanResult.registration.eventTitle}</p>
                                            </div>
                                            <div>
                                                <span className="text-muted-foreground">Status:</span>
                                                <Badge variant={
                                                    scanResult.registration.status === 'CHECKED_IN' ? 'default' : 
                                                    scanResult.registration.status === 'CONFIRMED' ? 'secondary' : 
                                                    'outline'
                                                }>
                                                    {scanResult.registration.status}
                                                </Badge>
                                            </div>
                                        </div>
                                        
                                        {/* Show warning if already checked in */}
                                        {scanResult.alreadyCheckedIn && (
                                            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                                                    <p className="text-sm font-medium text-yellow-800">
                                                        Already Checked In
                                                    </p>
                                                </div>
                                                {scanResult.registration.checkInTime && (
                                                    <p className="text-xs text-yellow-700">
                                                        Checked in at {new Date(scanResult.registration.checkInTime).toLocaleString()}
                                                    </p>
                                                )}
                                                {scanResult.registration.attendanceRecord?.checkInTime && (
                                                    <p className="text-xs text-yellow-700">
                                                        Checked in at {new Date(scanResult.registration.attendanceRecord.checkInTime).toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                        
                                        {/* Show check-in button only if not already checked in */}
                                        {/* Allow check-in for both PENDING and CONFIRMED statuses */}
                                        {!scanResult.alreadyCheckedIn && 
                                         !scanResult.checkedIn &&
                                         (scanResult.registration.status === 'CONFIRMED' || 
                                          scanResult.registration.status === 'PENDING') && 
                                         !scanResult.registration.attendanceRecord && (
                                            <Button
                                                className="w-full"
                                                onClick={() => handleCheckIn(scanResult.registration.id)}
                                                disabled={checkInMutation.isPending}
                                            >
                                                {checkInMutation.isPending ? 'Checking in...' : 'Check In Attendee'}
                                            </Button>
                                        )}
                                        
                                        {/* Show success message after check-in */}
                                        {scanResult.checkedIn && !scanResult.alreadyCheckedIn && (
                                            <div className="p-3 bg-green-50 text-green-800 rounded-lg text-center font-medium">
                                                ✓ Successfully checked in!
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex items-center gap-2 text-destructive">
                                        <XCircle className="h-5 w-5" />
                                        <span>{scanResult.error}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <QrCode className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                <p>No QR code scanned yet</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Stats Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Scanner Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <div className="text-2xl font-bold">{scannedCount}</div>
                            <div className="text-sm text-muted-foreground">Scanned Today</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">
                                {scanResult?.success && !scanResult.checkedIn ? 1 : 0}
                            </div>
                            <div className="text-sm text-muted-foreground">Pending Check-in</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">
                                {isOffline ? 'Offline' : 'Online'}
                            </div>
                            <div className="text-sm text-muted-foreground">Connection</div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default ScannerCamera;


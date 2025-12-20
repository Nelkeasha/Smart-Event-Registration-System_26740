import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import eventService from '../services/eventService';
import personService from '../services/personService';
import organizerService from '../services/organizerService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { LocationSelector } from '../components/common/LocationSelector';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';
import { ArrowLeft, ArrowRight, Save, CheckCircle2 } from 'lucide-react';

const CreateEvent = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const toast = useToast();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [organizerId, setOrganizerId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'DRAFT', // DRAFT, ACTIVE
        startDateTime: '', // 'YYYY-MM-DDTHH:mm'
        endDateTime: '',
        maxCapacity: '',
        locationDetails: null, // Stores object from selector
        physicalAddress: '',
        imageUrl: '',
        price: '',
        registrationDeadline: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Check role and fetch organizer ID, auto-create if missing
    useEffect(() => {
        if (!user) return;

        // Check if user is an organizer role
        const isOrganizerRole = ['EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN'].includes(user.role);
        
        if (!isOrganizerRole) return;

        // Try to get Organizer ID from user object if populated
        if (user.organizer && user.organizer.id) {
            setOrganizerId(user.organizer.id);
        } else if (user.id) {
            // Fetch full user details to get organizer
            personService.getPersonById(user.id)
                .then(userData => {
                    if (userData.organizer && userData.organizer.id) {
                        setOrganizerId(userData.organizer.id);
                    } else {
                        // Auto-create organizer profile if user is EVENT_ORGANIZER but doesn't have one
                        if (user.role === 'EVENT_ORGANIZER' && !userData.organizer) {
                            organizerService.selfRegisterOrganizer({
                                organizationName: `${user.firstName || userData.firstName} ${user.lastName || userData.lastName}'s Events`,
                                description: "Event organizer profile",
                                role: "ORGANIZER"
                            })
                            .then(organizer => {
                                setOrganizerId(organizer.id);
                                // Don't show toast here - it's auto-creation in background
                            })
                            .catch(err => {
                                console.error("Failed to auto-create organizer profile", err);
                                // If error is "already exists", try to fetch it
                                if (err.response?.data?.message?.includes("already exists")) {
                                    // Try to fetch user data again to get the organizer
                                    personService.getPersonById(user.id)
                                        .then(userData => {
                                            if (userData.organizer && userData.organizer.id) {
                                                setOrganizerId(userData.organizer.id);
                                            }
                                        })
                                        .catch(fetchErr => console.error("Failed to fetch organizer", fetchErr));
                                }
                            });
                        }
                    }
                })
                .catch(err => {
                    console.log("Could not fetch user organizer details", err);
                    // If fetch fails and user is EVENT_ORGANIZER, try to create organizer profile
                    if (user.role === 'EVENT_ORGANIZER') {
                        organizerService.selfRegisterOrganizer({
                            organizationName: `${user.firstName || 'User'} ${user.lastName || ''}'s Events`.trim(),
                            description: "Event organizer profile",
                            role: "ORGANIZER"
                        })
                        .then(organizer => {
                            setOrganizerId(organizer.id);
                            // Don't show toast here - it's auto-creation in background
                        })
                        .catch(createErr => {
                            console.error("Failed to auto-create organizer profile", createErr);
                            // If error is "already exists", the organizer exists but wasn't loaded
                            // It will be handled on submit
                        });
                    }
                });
        }
    }, [user, toast]);

    const handleNext = () => setStep(p => p + 1);
    const handleBack = () => setStep(p => p - 1);

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleLocationSelect = (data) => {
        updateFormData('locationDetails', data?.details || null);
    };

    const handleImageFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB');
            return;
        }

        setImageFile(file);
        setUploadingImage(true);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);

        // Upload file
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload/event-image', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();
            
            if (response.ok && data.url) {
                updateFormData('imageUrl', data.url);
                toast.success('Image uploaded successfully!');
            } else {
                throw new Error(data.error || 'Failed to upload image');
            }
        } catch (err) {
            console.error('Image upload error', err);
            toast.error(err.message || 'Failed to upload image. Please try again.');
            setImageFile(null);
            setImagePreview(null);
        } finally {
            setUploadingImage(false);
        }
    };

    const handleImageUrlChange = (e) => {
        const url = e.target.value;
        updateFormData('imageUrl', url);
        // Clear file if URL is entered
        if (url) {
            setImageFile(null);
            setImagePreview(null);
        }
    };

    const validateForm = () => {
        // Validate title
        if (!formData.title || formData.title.trim().length < 5) {
            toast.error('Event title is required and must be at least 5 characters');
            return false;
        }
        if (formData.title.length > 100) {
            toast.error('Event title must not exceed 100 characters');
            return false;
        }

        // Validate description (optional but if provided, check length)
        if (formData.description && formData.description.length > 1000) {
            toast.error('Description must not exceed 1000 characters');
            return false;
        }

        // Validate location
        const locDetails = formData.locationDetails;
        let locationString = formData.physicalAddress || '';
        if (locDetails) {
            if (locationString) {
                locationString += `, ${locDetails.district}, ${locDetails.province}`;
            } else {
                locationString = `${locDetails.district}, ${locDetails.province}`;
            }
        }
        
        if (!locationString || locationString.trim().length < 5) {
            toast.error('Location is required and must be at least 5 characters. Please provide a physical address or select a location.');
            return false;
        }
        if (locationString.length > 200) {
            toast.error('Location must not exceed 200 characters');
            return false;
        }

        // Validate dates
        if (!formData.startDateTime) {
            toast.error('Start date and time is required');
            return false;
        }
        if (!formData.endDateTime) {
            toast.error('End date and time is required');
            return false;
        }

        const startDate = new Date(formData.startDateTime);
        const endDate = new Date(formData.endDateTime);
        const now = new Date();

        if (startDate <= now) {
            toast.error('Event start time must be in the future');
            return false;
        }

        if (endDate <= startDate) {
            toast.error('End date and time must be after start date and time');
            return false;
        }

        // Validate capacity
        const capacity = Number(formData.maxCapacity);
        if (!formData.maxCapacity || isNaN(capacity) || capacity < 1) {
            toast.error('Maximum capacity is required and must be at least 1');
            return false;
        }

        return true;
    };

    const handleSubmit = async (publish = false) => {
        // Validate form before submitting
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            let currentOrganizerId = organizerId;
            
            // If no organizer profile exists, try to get or create one automatically
            if (!currentOrganizerId) {
                try {
                    toast.info("Setting up organizer profile...");
                    const organizer = await organizerService.selfRegisterOrganizer({
                        organizationName: `${user.firstName} ${user.lastName}'s Events`,
                        description: "Event organizer profile",
                        role: "ORGANIZER"
                    });
                    currentOrganizerId = organizer.id;
                    setOrganizerId(currentOrganizerId);
                    toast.success("Organizer profile ready!");
                } catch (err) {
                    console.error("Failed to get/create organizer profile", err);
                    const errorMessage = err.response?.data?.message || err.message || "Failed to setup organizer profile";
                    toast.error(errorMessage + ". Please try again or contact support.");
                    setIsLoading(false);
                    return;
                }
            }

            // Construct Location String
            const locDetails = formData.locationDetails;
            let locationString = formData.physicalAddress || '';
            if (locDetails) {
                if (locationString) {
                    locationString += `, ${locDetails.district}, ${locDetails.province}`;
                } else {
                    locationString = `${locDetails.district}, ${locDetails.province}`;
                }
            }

            // Ensure location meets minimum length requirement
            if (locationString.trim().length < 5) {
                toast.error('Location must be at least 5 characters. Please provide more details.');
                setIsLoading(false);
                return;
            }

            // Format dates to ensure proper ISO format (add seconds if missing)
            const formatDateTime = (dateTimeString) => {
                if (!dateTimeString) return null;
                // datetime-local gives "YYYY-MM-DDTHH:mm", ensure it has seconds
                if (dateTimeString.length === 16) {
                    return dateTimeString + ':00';
                }
                return dateTimeString;
            };

            const payload = {
                title: formData.title.trim(),
                description: formData.description?.trim() || '',
                location: locationString.trim(),
                startDateTime: formatDateTime(formData.startDateTime),
                endDateTime: formatDateTime(formData.endDateTime),
                maxCapacity: Number(formData.maxCapacity),
                status: publish ? 'ACTIVE' : 'DRAFT',
                organizer: { id: currentOrganizerId },
                registrationDeadline: formData.registrationDeadline ? formatDateTime(formData.registrationDeadline) : null,
                price: Number(formData.price) || 0,
                imageUrl: formData.imageUrl || null
            };

            await eventService.createEvent(payload);
            toast.success(publish ? 'Event published successfully!' : 'Event saved as draft!');
            navigate('/events'); // Go to list
        } catch (err) {
            console.error("Create event error", err);
            
            // Handle validation errors from backend
            if (err.response?.status === 400) {
                const errorData = err.response.data;
                
                // Check if it's a validation error with field-specific messages
                if (errorData.title || errorData.location || errorData.startDateTime || 
                    errorData.endDateTime || errorData.maxCapacity || errorData.organizer) {
                    // Build a detailed error message
                    const fieldErrors = [];
                    if (errorData.title) fieldErrors.push(`Title: ${errorData.title}`);
                    if (errorData.location) fieldErrors.push(`Location: ${errorData.location}`);
                    if (errorData.startDateTime) fieldErrors.push(`Start Date: ${errorData.startDateTime}`);
                    if (errorData.endDateTime) fieldErrors.push(`End Date: ${errorData.endDateTime}`);
                    if (errorData.maxCapacity) fieldErrors.push(`Capacity: ${errorData.maxCapacity}`);
                    if (errorData.organizer) fieldErrors.push(`Organizer: ${errorData.organizer}`);
                    
                    toast.error(`Validation failed: ${fieldErrors.join(', ')}`);
                } else {
                    // Generic validation error
                    toast.error(errorData.message || 'Validation failed. Please check all fields.');
                }
            } else {
                // Other errors
                toast.error(err.response?.data?.message || err.message || "Failed to create event");
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (user && user.role !== 'EVENT_ORGANIZER' && user.role !== 'ORG_ADMIN' && user.role !== 'SYSTEM_ADMIN') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <Card className="max-w-md text-center p-6">
                    <h2 className="text-xl font-bold mb-2">Organizer Access Required</h2>
                    <p className="text-muted-foreground mb-4">You need to have an Organizer role to create events.</p>
                    <Button asChild><Link to="/events">Back to Events</Link></Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 py-8 px-4">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold">Create New Event</h1>
                    <Button variant="ghost" asChild>
                        <Link to="/events"><ArrowLeft className="mr-2 h-4 w-4" /> Cancel</Link>
                    </Button>
                </div>

                {/* Progress Indicator */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            {[1, 2, 3].map((s) => (
                                <div key={s} className="flex items-center flex-1">
                                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                                        step >= s ? 'bg-primary border-primary text-primary-foreground' : 'border-muted text-muted-foreground'
                                    }`}>
                                        {step > s ? (
                                            <CheckCircle2 className="h-5 w-5" />
                                        ) : (
                                            <span className="font-semibold">{s}</span>
                                        )}
                                    </div>
                                    {s < 3 && (
                                        <div className={`flex-1 h-1 mx-2 ${
                                            step > s ? 'bg-primary' : 'bg-muted'
                                        }`} />
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }}></div>
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                            <span className={step >= 1 ? 'text-primary font-medium' : ''}>Basic Info</span>
                            <span className={step >= 2 ? 'text-primary font-medium' : ''}>Date & Location</span>
                            <span className={step >= 3 ? 'text-primary font-medium' : ''}>Review & Publish</span>
                        </div>
                    </CardContent>
                </Card>

                {step === 1 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Details</CardTitle>
                            <CardDescription>Tell us about your event</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Event Title</Label>
                                <Input
                                    value={formData.title}
                                    onChange={e => updateFormData('title', e.target.value)}
                                    placeholder="e.g. Annual Tech Conference"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea
                                    value={formData.description}
                                    onChange={e => updateFormData('description', e.target.value)}
                                    placeholder="Event details..."
                                    rows={5}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Price (RWF)</Label>
                                    <Input
                                        type="number"
                                        value={formData.price}
                                        onChange={e => updateFormData('price', e.target.value)}
                                        placeholder="0 for Free"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Event Image</Label>
                                    <div className="space-y-3">
                                        {/* File Upload Option */}
                                        <div className="space-y-2">
                                            <Label htmlFor="image-upload" className="text-sm font-medium">
                                                Upload Image from Device
                                            </Label>
                                            <Input
                                                id="image-upload"
                                                type="file"
                                                accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                                                onChange={handleImageFileChange}
                                                disabled={uploadingImage}
                                                className="cursor-pointer"
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Select an image file from your computer or device storage
                                            </p>
                                            {uploadingImage && (
                                                <p className="text-sm text-muted-foreground">Uploading image...</p>
                                            )}
                                        </div>
                                        
                                        {/* Divider */}
                                        <div className="relative">
                                            <div className="absolute inset-0 flex items-center">
                                                <span className="w-full border-t" />
                                            </div>
                                            <div className="relative flex justify-center text-xs uppercase">
                                                <span className="bg-background px-2 text-muted-foreground">Or</span>
                                            </div>
                                        </div>
                                        
                                        {/* URL Input Option */}
                                        <div className="space-y-2">
                                            <Label htmlFor="image-url" className="text-sm font-medium">
                                                Enter Image URL
                                            </Label>
                                            <Input
                                                id="image-url"
                                                value={formData.imageUrl}
                                                onChange={handleImageUrlChange}
                                                placeholder="https://example.com/image.jpg"
                                                disabled={uploadingImage}
                                            />
                                        </div>
                                        
                                        {/* Image Preview */}
                                        {(imagePreview || formData.imageUrl) && (
                                            <div className="mt-4 rounded-lg overflow-hidden border border-border">
                                                <img 
                                                    src={imagePreview || formData.imageUrl} 
                                                    alt="Event preview" 
                                                    className="w-full h-48 object-cover"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        const parent = e.target.parentElement;
                                                        if (parent && !parent.querySelector('.error-message')) {
                                                            const errorMsg = document.createElement('p');
                                                            errorMsg.className = 'error-message text-sm text-destructive p-2';
                                                            errorMsg.textContent = 'Failed to load image. Please check the URL or try uploading again.';
                                                            parent.appendChild(errorMsg);
                                                        }
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {step === 2 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Date & Location</CardTitle>
                            <CardDescription>When and where is it happening?</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Start Date & Time</Label>
                                    <Input
                                        type="datetime-local"
                                        value={formData.startDateTime}
                                        onChange={e => updateFormData('startDateTime', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>End Date & Time</Label>
                                    <Input
                                        type="datetime-local"
                                        value={formData.endDateTime}
                                        onChange={e => updateFormData('endDateTime', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t">
                                <Label className="text-lg">Location</Label>
                                <LocationSelector onLocationSelect={handleLocationSelect} />
                                <div className="space-y-2">
                                    <Label>Physical Address / Venue Name</Label>
                                    <Input
                                        value={formData.physicalAddress}
                                        onChange={e => updateFormData('physicalAddress', e.target.value)}
                                        placeholder="e.g. Kigali Convention Center"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {step === 3 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Capacity & Review</CardTitle>
                            <CardDescription>Finalize your event</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Maximum Capacity</Label>
                                <Input
                                    type="number"
                                    value={formData.maxCapacity}
                                    onChange={e => updateFormData('maxCapacity', e.target.value)}
                                    placeholder="100"
                                />
                            </div>


                            <div className="bg-muted p-6 rounded-lg space-y-4">
                                <h3 className="font-semibold text-lg mb-4">Event Preview</h3>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="text-muted-foreground">Title:</span>
                                        <p className="font-medium">{formData.title || 'Not set'}</p>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground">Description:</span>
                                        <p className="font-medium line-clamp-2">{formData.description || 'Not set'}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-muted-foreground">Start:</span>
                                            <p className="font-medium">
                                                {formData.startDateTime ? new Date(formData.startDateTime).toLocaleString() : 'Not set'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">End:</span>
                                            <p className="font-medium">
                                                {formData.endDateTime ? new Date(formData.endDateTime).toLocaleString() : 'Not set'}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground">Location:</span>
                                        <p className="font-medium">
                                            {formData.physicalAddress || 'Not set'}
                                            {formData.locationDetails && `, ${formData.locationDetails.district}, ${formData.locationDetails.province}`}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-muted-foreground">Capacity:</span>
                                            <p className="font-medium">{formData.maxCapacity || 'Not set'}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Price:</span>
                                            <p className="font-medium">
                                                {formData.price ? `RWF ${Number(formData.price).toLocaleString()}` : 'Free'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="flex justify-between">
                    <Button variant="outline" onClick={handleBack} disabled={step === 1}>
                        Back
                    </Button>
                    <div className="space-x-2">
                        {step < 3 ? (
                            <Button onClick={handleNext}>Next <ArrowRight className="ml-2 h-4 w-4" /></Button>
                        ) : (
                            <>
                                <Button variant="secondary" onClick={() => handleSubmit(false)} disabled={isLoading}>
                                    Save Draft
                                </Button>
                                <Button onClick={() => handleSubmit(true)} disabled={isLoading}>
                                    {isLoading ? 'Creating...' : 'Publish Event'}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateEvent;

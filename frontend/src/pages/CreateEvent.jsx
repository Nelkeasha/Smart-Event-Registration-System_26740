import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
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
import { ArrowLeft, ArrowRight, Save } from 'lucide-react';

const CreateEvent = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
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
        imageUrl: '', // Optional, not yet in backend entity explicitly but maybe description? 
        // Backend Event entity doesn't have imageUrl field? 
        // I will omit it or put it in description as markdown/html if needed?
        // Wait, EventCard used event.imageUrl. 
        // If backend lacks it, I can't save it. I'll omit it from payload, keep in UI for "preview" if I add it to entity later.
        registrationDeadline: ''
    });

    // Check role and fetch organizer ID
    useEffect(() => {
        if (!user) return;

        // MVP: Allow ADMIN or ORGANIZER
        if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
            // Just show warning in render, but don't redirect yet to allow testing if I'm wrong about role string
        }

        // Try to get Organizer ID from user object if populated
        if (user.organizer && user.organizer.id) {
            setOrganizerId(user.organizer.id);
        } else {
            // Fetch via API if user object is slim
            // Assumes endpoint exists or we need to find another way
            axios.get(`/api/persons/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => {
                    if (res.data.organizer) {
                        setOrganizerId(res.data.organizer.id);
                    }
                })
                .catch(err => console.log("Could not fetch user organizer details", err));
        }
    }, [user, token]);

    const handleNext = () => setStep(p => p + 1);
    const handleBack = () => setStep(p => p - 1);

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleLocationSelect = (data) => {
        updateFormData('locationDetails', data?.details || null);
    };

    const handleSubmit = async (publish = false) => {
        setIsLoading(true);
        setError('');

        try {
            if (!organizerId) {
                throw new Error("You do not have a registered Organizer profile. Please contact support.");
            }

            // Construct Location String
            const locDetails = formData.locationDetails;
            let locationString = formData.physicalAddress;
            if (locDetails) {
                locationString += `, ${locDetails.district}, ${locDetails.province}`;
            }

            const payload = {
                title: formData.title,
                description: formData.description,
                location: locationString,
                startDateTime: formData.startDateTime, // Ensure format is LocalDateTime compatible
                endDateTime: formData.endDateTime,
                maxCapacity: Number(formData.maxCapacity),
                status: publish ? 'ACTIVE' : 'DRAFT',
                organizer: { id: organizerId },
                registrationDeadline: formData.registrationDeadline || null
            };

            await axios.post('/api/events', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            navigate('/events'); // Go to list
        } catch (err) {
            console.error("Create event error", err);
            setError(err.response?.data?.message || err.message || "Failed to create event");
        } finally {
            setIsLoading(false);
        }
    };

    if (user && user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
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

                {/* Progress */}
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }}></div>
                </div>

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

                            {error && (
                                <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="bg-muted p-4 rounded-md text-sm space-y-2">
                                <p><strong>Title:</strong> {formData.title}</p>
                                <p><strong>When:</strong> {formData.startDateTime} - {formData.endDateTime}</p>
                                <p><strong>Where:</strong> {formData.physicalAddress} {formData.locationDetails && `(${formData.locationDetails.district})`}</p>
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

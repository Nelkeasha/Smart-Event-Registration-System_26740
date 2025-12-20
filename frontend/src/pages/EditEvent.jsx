import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import eventService from '../services/eventService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { LocationSelector } from '../components/common/LocationSelector';
import { ArrowLeft, Save, Trash2, Loader2 } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '../components/ui/alert-dialog';

const EditEvent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const toast = useToast();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    // Fetch event data
    const { data: event, isLoading } = useQuery({
        queryKey: ['event', id],
        queryFn: () => eventService.getEventById(id)
    });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'DRAFT',
        startDateTime: '',
        endDateTime: '',
        maxCapacity: '',
        location: '',
        imageUrl: '',
        price: '',
        registrationDeadline: '',
        registrationOpensAt: '',
        waitlistEnabled: false
    });

    // Initialize form when event loads
    useEffect(() => {
        if (event) {
            // Check if user is the organizer
            const organizerId = event.organizer?.id;
            const userOrganizerId = user?.organizer?.id;
            
            if (organizerId && userOrganizerId && organizerId !== userOrganizerId) {
                setError('You do not have permission to edit this event');
            }

            setFormData({
                title: event.title || '',
                description: event.description || '',
                status: event.status || 'DRAFT',
                startDateTime: event.startDateTime ? new Date(event.startDateTime).toISOString().slice(0, 16) : '',
                endDateTime: event.endDateTime ? new Date(event.endDateTime).toISOString().slice(0, 16) : '',
                maxCapacity: event.maxCapacity?.toString() || '',
                location: event.location || '',
                imageUrl: event.imageUrl || '',
                price: event.price?.toString() || '',
                registrationDeadline: event.registrationDeadline ? new Date(event.registrationDeadline).toISOString().slice(0, 16) : '',
                registrationOpensAt: event.registrationOpensAt ? new Date(event.registrationOpensAt).toISOString().slice(0, 16) : '',
                waitlistEnabled: event.waitlistEnabled || false
            });
        }
    }, [event, user]);

    const updateMutation = useMutation({
        mutationFn: (data) => eventService.updateEvent(id, data),
        onSuccess: () => {
            toast.success('Event updated successfully!');
            queryClient.invalidateQueries(['event', id]);
            queryClient.invalidateQueries(['events']);
            queryClient.invalidateQueries(['my-events']);
            setTimeout(() => navigate(`/events/${id}`), 1500);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to update event');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: () => eventService.deleteEvent(id),
        onSuccess: () => {
            toast.success('Event deleted successfully!');
            queryClient.invalidateQueries(['events']);
            queryClient.invalidateQueries(['my-events']);
            navigate('/events');
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to delete event');
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        const updateData = {
            title: formData.title,
            description: formData.description,
            status: formData.status,
            startDateTime: formData.startDateTime,
            endDateTime: formData.endDateTime,
            maxCapacity: parseInt(formData.maxCapacity),
            location: formData.location,
            imageUrl: formData.imageUrl || null,
            price: formData.price ? parseFloat(formData.price) : 0,
            registrationDeadline: formData.registrationDeadline || null,
            registrationOpensAt: formData.registrationOpensAt || null,
            waitlistEnabled: formData.waitlistEnabled
        };

        updateMutation.mutate(updateData);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!event) {
        return (
            <div className="min-h-screen bg-muted/30 py-8 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <p className="text-destructive mb-4">Event not found</p>
                    <Button asChild>
                        <Link to="/events">Back to Events</Link>
                    </Button>
                </div>
            </div>
        );
    }

    // Check permissions
    const organizerId = event.organizer?.id;
    const userOrganizerId = user?.organizer?.id;
    const isOwner = organizerId && userOrganizerId && organizerId === userOrganizerId;
    const isAdmin = user?.role === 'SYSTEM_ADMIN' || user?.role === 'ORG_ADMIN';

    if (!isOwner && !isAdmin) {
        return (
            <div className="p-8 text-center">
                <p className="text-destructive mb-4">You do not have permission to edit this event</p>
                <Button asChild>
                    <Link to={`/events/${id}`}>Back to Event</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 py-8 px-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Edit Event</h1>
                        <p className="text-muted-foreground mt-1">Update event details and settings</p>
                    </div>
                    <Button variant="ghost" asChild>
                        <Link to={`/events/${id}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Cancel
                        </Link>
                    </Button>
                </div>


                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <CardDescription>Event title, description, and media</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Event Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    rows={5}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="imageUrl">Image URL</Label>
                                    <Input
                                        id="imageUrl"
                                        value={formData.imageUrl}
                                        onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="price">Price (RWF)</Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Date & Time</CardTitle>
                            <CardDescription>When is the event happening?</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="startDateTime">Start Date & Time *</Label>
                                    <Input
                                        id="startDateTime"
                                        type="datetime-local"
                                        value={formData.startDateTime}
                                        onChange={(e) => setFormData(prev => ({ ...prev, startDateTime: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="endDateTime">End Date & Time *</Label>
                                    <Input
                                        id="endDateTime"
                                        type="datetime-local"
                                        value={formData.endDateTime}
                                        onChange={(e) => setFormData(prev => ({ ...prev, endDateTime: e.target.value }))}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="registrationOpensAt">Registration Opens</Label>
                                    <Input
                                        id="registrationOpensAt"
                                        type="datetime-local"
                                        value={formData.registrationOpensAt}
                                        onChange={(e) => setFormData(prev => ({ ...prev, registrationOpensAt: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="registrationDeadline">Registration Deadline</Label>
                                    <Input
                                        id="registrationDeadline"
                                        type="datetime-local"
                                        value={formData.registrationDeadline}
                                        onChange={(e) => setFormData(prev => ({ ...prev, registrationDeadline: e.target.value }))}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Location & Capacity</CardTitle>
                            <CardDescription>Where and how many attendees?</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="location">Location *</Label>
                                <Input
                                    id="location"
                                    value={formData.location}
                                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                                    placeholder="e.g. Kigali Convention Center"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="maxCapacity">Maximum Capacity *</Label>
                                <Input
                                    id="maxCapacity"
                                    type="number"
                                    min="1"
                                    value={formData.maxCapacity}
                                    onChange={(e) => setFormData(prev => ({ ...prev, maxCapacity: e.target.value }))}
                                    required
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Event Settings</CardTitle>
                            <CardDescription>Status and additional options</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="DRAFT">Draft</SelectItem>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="COMPLETED">Completed</SelectItem>
                                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-between items-center pt-4 border-t">
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setShowDeleteDialog(true)}
                            disabled={deleteMutation.isPending}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Event
                        </Button>
                        <div className="flex gap-2">
                            <Button variant="outline" asChild>
                                <Link to={`/events/${id}`}>Cancel</Link>
                            </Button>
                            <Button type="submit" disabled={updateMutation.isPending}>
                                {updateMutation.isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </form>

                {/* Delete Confirmation Dialog */}
                <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the event
                                "{event?.title}" and all associated registrations.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => deleteMutation.mutate()}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
};

export default EditEvent;


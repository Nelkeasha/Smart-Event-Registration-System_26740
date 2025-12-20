import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import personService from '../services/personService';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { LocationSelector } from '../components/common/LocationSelector';
import { User, Save, Loader2, Building2 } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import organizerService from '../services/organizerService';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';

const Profile = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const toast = useToast();
    const [isEditing, setIsEditing] = useState(false);

    // Fetch full user details
    const { data: userData, isLoading } = useQuery({
        queryKey: ['user-profile', user?.id],
        queryFn: () => personService.getPersonById(user?.id),
        enabled: !!user?.id
    });

    // Fetch organizer details if user is an organizer
    const { data: organizerData, isLoading: isLoadingOrganizer } = useQuery({
        queryKey: ['organizer-profile', user?.id],
        queryFn: async () => {
            // Try to get organizer by person ID
            const organizers = await organizerService.getAllOrganizers();
            return organizers.find(org => org.personId === user?.id);
        },
        enabled: !!user?.id && (user?.role === 'EVENT_ORGANIZER' || user?.role === 'ORG_ADMIN'),
        retry: false
    });

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        gender: '',
        nationalId: '',
        locationId: null
    });

    // Initialize form data when userData loads
    useEffect(() => {
        if (userData) {
            setFormData({
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || '',
                phoneNumber: userData.phoneNumber || '',
                gender: userData.gender || '',
                nationalId: userData.nationalId || '',
                locationId: userData.location?.id || null
            });
        }
    }, [userData]);

    const updateMutation = useMutation({
        mutationFn: (data) => personService.updatePerson(user.id, data),
        onSuccess: () => {
            toast.success('Profile updated successfully!');
            setIsEditing(false);
            queryClient.invalidateQueries(['user-profile', user?.id]);
            queryClient.invalidateQueries(['auth-me']);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        const updateData = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            gender: formData.gender || null,
            nationalId: formData.nationalId || null,
            location: formData.locationId ? { id: formData.locationId } : null
        };

        updateMutation.mutate(updateData);
    };

    const handleLocationSelect = (data) => {
        setFormData(prev => ({
            ...prev,
            locationId: data?.id ? Number(data.id) : null
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="container mx-auto p-6 max-w-4xl">
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Please log in to view your profile.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">My Profile</h1>
                    <p className="text-muted-foreground">
                        {user.role === 'EVENT_ORGANIZER' ? 'Manage your organizer profile and personal information' :
                         user.role === 'ORG_ADMIN' ? 'Manage your organization admin profile and personal information' :
                         user.role === 'SYSTEM_ADMIN' ? 'Manage your system admin profile and personal information' :
                         user.role === 'SCANNER_OPERATOR' ? 'Manage your scanner operator profile and personal information' :
                         'Manage your personal information'}
                    </p>
                </div>
            </div>

            {/* Show Organizer Information Card if user is an organizer */}
            {(user.role === 'EVENT_ORGANIZER' || user.role === 'ORG_ADMIN') && !isLoadingOrganizer && organizerData && (
                <Card className="mb-6">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-primary" />
                            <CardTitle>Organizer Information</CardTitle>
                        </div>
                        <CardDescription>
                            Your organization and organizer details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs text-muted-foreground">Organization Name</Label>
                                <p className="text-sm font-medium mt-1">{organizerData.organizationName || 'Not set'}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground">Organizer Role</Label>
                                <div className="mt-1">
                                    <Badge variant="secondary">
                                        {organizerData.role || 'ORGANIZER'}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                        {organizerData.description && (
                            <div>
                                <Label className="text-xs text-muted-foreground">Description</Label>
                                <p className="text-sm mt-1">{organizerData.description}</p>
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground">Status: </Label>
                            <Badge variant={organizerData.isActive ? 'default' : 'secondary'}>
                                {organizerData.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>
                                Update your profile details and contact information
                            </CardDescription>
                        </div>
                        {!isEditing && (
                            <Button onClick={() => setIsEditing(true)} variant="outline">
                                Edit Profile
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Display current location if available */}
                        {!isEditing && userData?.location && (
                            <div className="bg-muted/50 p-3 rounded-md">
                                <Label className="text-xs text-muted-foreground">Current Location</Label>
                                <p className="text-sm font-medium mt-1">
                                    {userData.location.name}
                                    {userData.location.parent && `, ${userData.location.parent.name}`}
                                </p>
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name</Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                                    disabled={!isEditing}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                                    disabled={!isEditing}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                disabled={!isEditing}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input
                                id="phoneNumber"
                                type="tel"
                                value={formData.phoneNumber}
                                onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                                disabled={!isEditing}
                                placeholder="+250788123456"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="gender">Gender</Label>
                                <Select
                                    value={formData.gender}
                                    onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                                    disabled={!isEditing}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MALE">Male</SelectItem>
                                        <SelectItem value="FEMALE">Female</SelectItem>
                                        <SelectItem value="OTHER">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nationalId">National ID</Label>
                                <Input
                                    id="nationalId"
                                    value={formData.nationalId}
                                    onChange={(e) => setFormData(prev => ({ ...prev, nationalId: e.target.value }))}
                                    disabled={!isEditing}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Location</Label>
                            <LocationSelector
                                onLocationSelect={handleLocationSelect}
                                className={!isEditing ? 'pointer-events-none opacity-50' : ''}
                            />
                        </div>

                        {isEditing && (
                            <div className="flex gap-2 pt-4">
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
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setIsEditing(false);
                                        // Reset form data
                                        if (userData) {
                                            setFormData({
                                                firstName: userData.firstName || '',
                                                lastName: userData.lastName || '',
                                                email: userData.email || '',
                                                phoneNumber: userData.phoneNumber || '',
                                                gender: userData.gender || '',
                                                nationalId: userData.nationalId || '',
                                                locationId: userData.location?.id || null
                                            });
                                        }
                                    }}
                                >
                                    Cancel
                                </Button>
                            </div>
                        )}
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default Profile;


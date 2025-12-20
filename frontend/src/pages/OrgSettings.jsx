import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Building2, Users, Save } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import organizerService from '../services/organizerService';
import { useToast } from '../hooks/useToast';
import { Skeleton } from '../components/ui/skeleton';

const OrgSettings = () => {
    const { user } = useAuth();
    const organizerId = user?.organizer?.id;
    const toast = useToast();
    const queryClient = useQueryClient();

    const { data: organizer, isLoading } = useQuery({
        queryKey: ['organizer', organizerId],
        queryFn: () => organizerService.getOrganizerById(organizerId),
        enabled: !!organizerId
    });

    const updateMutation = useMutation({
        mutationFn: (data) => organizerService.updateOrganizer(organizerId, data),
        onSuccess: () => {
            toast.success('Organization settings updated successfully');
            queryClient.invalidateQueries(['organizer', organizerId]);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to update settings');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            organizationName: formData.get('organizationName'),
            description: formData.get('description')
        };
        updateMutation.mutate(data);
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Building2 className="h-8 w-8" />
                    Organization Settings
                </h1>
                <p className="text-muted-foreground">Manage your organization information and settings</p>
            </div>

            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle>Organization Information</CardTitle>
                        <CardDescription>Update your organization details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="organizationName">Organization Name</Label>
                            <Input
                                id="organizationName"
                                name="organizationName"
                                defaultValue={organizer?.organizationName || ''}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <textarea
                                id="description"
                                name="description"
                                className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                                defaultValue={organizer?.description || ''}
                            />
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={updateMutation.isPending}>
                                <Save className="h-4 w-4 mr-2" />
                                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </form>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Team Members
                    </CardTitle>
                    <CardDescription>View and manage your organization team</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Team management features coming soon...</p>
                </CardContent>
            </Card>
        </div>
    );
};

export default OrgSettings;


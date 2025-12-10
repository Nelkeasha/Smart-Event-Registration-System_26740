import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Search, Plus } from 'lucide-react';

const PersonList = () => {
    const { token } = useAuth();
    const [page, setPage] = useState(0);
    const [pageSize] = useState(10);
    const [search, setSearch] = useState('');

    const fetchPersons = async ({ pageIndex, pageSize }) => {
        const response = await axios.get(`/api/persons/paged`, {
            params: { page: pageIndex, size: pageSize },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    };

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['persons', page, pageSize],
        queryFn: () => fetchPersons({ pageIndex: page, pageSize }),
        placeholderData: keepPreviousData,
    });

    if (isError) {
        return <div className="text-destructive">Error loading data: {error.message}</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Persons</h2>
                    <p className="text-muted-foreground">Manage all registered users and administrators.</p>
                </div>
                <Button onClick={() => console.log('Add Person clicked')}>
                    <Plus className="mr-2 h-4 w-4" /> Add Person
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Users</CardTitle>
                    <CardDescription>
                        A list of all users in the system.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center mb-4">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search" // Use new Input component
                                placeholder="Search users..."
                                className="pl-8"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>First Name</TableHead>
                                    <TableHead>Last Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Location</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            Loading...
                                        </TableCell>
                                    </TableRow>
                                ) : data?.content?.length ? (
                                    data.content.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell className="font-medium">{row.id}</TableCell>
                                            <TableCell>{row.firstName}</TableCell>
                                            <TableCell>{row.lastName}</TableCell>
                                            <TableCell>{row.email}</TableCell>
                                            <TableCell>{row.phoneNumber}</TableCell>
                                            <TableCell>
                                                <Badge variant={row.role === 'ADMIN' ? 'default' : 'secondary'}>
                                                    {row.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{row.location ? row.location.name : 'N/A'}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Pagination Controls could be ported here, simple version for now */}
            <div className="flex items-center justify-end space-x-2 py-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0 || isLoading}
                >
                    Previous
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={data?.last || isLoading}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default PersonList;

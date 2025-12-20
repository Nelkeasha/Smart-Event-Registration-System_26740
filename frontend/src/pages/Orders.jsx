import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import registrationService from '../services/registrationService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Search, Filter, Download, Mail, QrCode, CheckCircle2, XCircle, Calendar, User } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../components/ui/select';

const Orders = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 10;

    const { data: registrations = [], isLoading } = useQuery({
        queryKey: ['all-registrations', searchQuery, statusFilter, currentPage, pageSize],
        queryFn: async () => {
            // For now, get all and filter client-side
            // In production, this should be server-side pagination
            const allRegs = await registrationService.getAllRegistrations();
            return allRegs;
        }
    });

    const filteredRegistrations = useMemo(() => {
        let filtered = registrations;

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(reg =>
                reg.attendeeName?.toLowerCase().includes(query) ||
                reg.attendeeEmail?.toLowerCase().includes(query) ||
                reg.eventTitle?.toLowerCase().includes(query) ||
                reg.qrCodeHash?.toLowerCase().includes(query)
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(reg => reg.status === statusFilter.toUpperCase());
        }

        return filtered;
    }, [registrations, searchQuery, statusFilter]);

    const paginatedRegistrations = useMemo(() => {
        const start = currentPage * pageSize;
        return filteredRegistrations.slice(start, start + pageSize);
    }, [filteredRegistrations, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredRegistrations.length / pageSize);

    const handleResendConfirmation = async (registrationId, email) => {
        // TODO: Implement resend confirmation email
        alert(`Resend confirmation to ${email}`);
    };

    const handleDownloadTicket = async (registrationId) => {
        try {
            const imageUrl = await registrationService.getQrImage(registrationId);
            const link = document.createElement('a');
            link.href = imageUrl;
            link.download = `ticket-${registrationId}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Failed to download ticket', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Orders & Registrations</h1>
                    <p className="text-muted-foreground">Manage all event registrations and orders</p>
                </div>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, email, event, or QR hash..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                <SelectItem value="checked_in">Checked In</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="text-2xl font-bold">{filteredRegistrations.length}</div>
                        <div className="text-sm text-muted-foreground">Total Orders</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="text-2xl font-bold">
                            {filteredRegistrations.filter(r => r.status === 'CONFIRMED').length}
                        </div>
                        <div className="text-sm text-muted-foreground">Confirmed</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="text-2xl font-bold">
                            {filteredRegistrations.filter(r => r.attendanceRecord).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Checked In</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="text-2xl font-bold">
                            {filteredRegistrations.filter(r => r.status === 'CANCELLED').length}
                        </div>
                        <div className="text-sm text-muted-foreground">Cancelled</div>
                    </CardContent>
                </Card>
            </div>

            {/* Orders Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Registrations</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-2">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Skeleton key={i} className="h-16 w-full" />
                            ))}
                        </div>
                    ) : paginatedRegistrations.length === 0 ? (
                        <div className="text-center py-12">
                            <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <p className="text-muted-foreground">No registrations found</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Order ID</TableHead>
                                            <TableHead>Attendee</TableHead>
                                            <TableHead>Event</TableHead>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>QR Code</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {paginatedRegistrations.map((registration) => (
                                            <TableRow key={registration.id}>
                                                <TableCell className="font-mono text-sm">
                                                    #{registration.id}
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{registration.attendeeName}</div>
                                                        <div className="text-sm text-muted-foreground">
                                                            {registration.attendeeEmail}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="max-w-[200px] truncate">
                                                        {registration.eventTitle}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(registration.registrationDate).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            registration.status === 'CONFIRMED' ? 'default' :
                                                            registration.status === 'CANCELLED' ? 'destructive' :
                                                            'secondary'
                                                        }
                                                    >
                                                        {registration.status}
                                                    </Badge>
                                                    {registration.attendanceRecord && (
                                                        <Badge variant="outline" className="ml-2">
                                                            Checked In
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {registration.qrCodeHash ? (
                                                        <div className="flex items-center gap-2">
                                                            <QrCode className="h-4 w-4 text-green-600" />
                                                            <span className="text-xs font-mono">
                                                                {registration.qrCodeHash.substring(0, 8)}...
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">Not issued</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex gap-2">
                                                        {registration.qrCodeHash && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleDownloadTicket(registration.id)}
                                                            >
                                                                <Download className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleResendConfirmation(registration.id, registration.attendeeEmail)}
                                                        >
                                                            <Mail className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, filteredRegistrations.length)} of {filteredRegistrations.length} orders
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                                            disabled={currentPage === 0}
                                        >
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                                const page = currentPage < 3 ? i : currentPage - 2 + i;
                                                if (page >= totalPages) return null;
                                                return (
                                                    <Button
                                                        key={page}
                                                        variant={currentPage === page ? 'default' : 'outline'}
                                                        size="sm"
                                                        onClick={() => setCurrentPage(page)}
                                                    >
                                                        {page + 1}
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                                            disabled={currentPage >= totalPages - 1}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Orders;


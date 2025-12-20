import React from 'react';
import { FileText, Scale, AlertTriangle, Gavel } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            <div className="container mx-auto px-4 py-12 max-w-4xl">
                <div className="text-center mb-12">
                    <Scale className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
                    <p className="text-muted-foreground">
                        Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="prose prose-slate max-w-none space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Agreement to Terms
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                By accessing and using EventEase, you accept and agree to be bound by the terms and 
                                provision of this agreement. If you do not agree to abide by the above, please do not 
                                use this service.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Use License</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                Permission is granted to temporarily access the materials on EventEase for personal, 
                                non-commercial transitory viewing only. This is the grant of a license, not a transfer 
                                of title, and under this license you may not:
                            </p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Modify or copy the materials</li>
                                <li>Use the materials for any commercial purpose or for any public display</li>
                                <li>Attempt to decompile or reverse engineer any software</li>
                                <li>Remove any copyright or other proprietary notations</li>
                                <li>Transfer the materials to another person</li>
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>User Accounts</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>When you create an account, you agree to:</p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Provide accurate and complete information</li>
                                <li>Maintain the security of your account credentials</li>
                                <li>Accept responsibility for all activities under your account</li>
                                <li>Notify us immediately of any unauthorized access</li>
                                <li>Be at least 18 years old or have parental consent</li>
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                Event Registration and Tickets
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold mb-2">For Attendees</h3>
                                <ul className="list-disc pl-6 space-y-1">
                                    <li>Tickets are non-refundable unless stated otherwise by the event organizer</li>
                                    <li>Event organizers set their own refund and cancellation policies</li>
                                    <li>You must comply with event rules and venue policies</li>
                                    <li>EventEase is not responsible for event cancellations or changes</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">For Organizers</h3>
                                <ul className="list-disc pl-6 space-y-1">
                                    <li>You are responsible for the accuracy of event information</li>
                                    <li>You must honor all ticket sales and registrations</li>
                                    <li>Refund policies must be clearly stated on event pages</li>
                                    <li>You must comply with all applicable laws and regulations</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Terms</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                All payments are processed through secure third-party payment processors. EventEase 
                                charges service fees on ticket sales, which are disclosed during checkout. Payment 
                                disputes must be resolved with the event organizer or payment processor.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Prohibited Activities</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>You agree not to:</p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Use the platform for any illegal purpose</li>
                                <li>Post false, misleading, or fraudulent event information</li>
                                <li>Impersonate others or provide false information</li>
                                <li>Interfere with or disrupt the platform's operation</li>
                                <li>Attempt to gain unauthorized access to any part of the platform</li>
                                <li>Use automated systems to access the platform without permission</li>
                                <li>Violate any applicable laws or regulations</li>
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Gavel className="h-5 w-5" />
                                Intellectual Property
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                The platform and its original content, features, and functionality are owned by EventEase 
                                and are protected by international copyright, trademark, patent, trade secret, and other 
                                intellectual property laws. Event organizers retain ownership of their event content.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Limitation of Liability</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                EventEase shall not be liable for any indirect, incidental, special, consequential, or 
                                punitive damages resulting from your use of or inability to use the platform. We are not 
                                responsible for events organized by third parties or any disputes between users.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Termination</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We reserve the right to terminate or suspend your account and access to the platform 
                                immediately, without prior notice, for conduct that we believe violates these Terms of 
                                Service or is harmful to other users, us, or third parties.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Changes to Terms</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We reserve the right to modify these terms at any time. We will notify users of any 
                                material changes. Your continued use of the platform after changes constitutes acceptance 
                                of the new terms.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>If you have questions about these Terms of Service, please contact us:</p>
                            <div className="space-y-2">
                                <p><strong>Email:</strong> <a href="mailto:legal@eventease.rw" className="text-primary hover:underline">legal@eventease.rw</a></p>
                                <p><strong>Phone:</strong> <a href="tel:+250788123456" className="text-primary hover:underline">+250 788 123 456</a></p>
                                <p><strong>Address:</strong> KG 7 Ave, Kigali, Rwanda</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;


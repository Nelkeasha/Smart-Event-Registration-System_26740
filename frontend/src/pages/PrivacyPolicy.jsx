import React from 'react';
import { Shield, Lock, Eye, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            <div className="container mx-auto px-4 py-12 max-w-4xl">
                <div className="text-center mb-12">
                    <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
                    <p className="text-muted-foreground">
                        Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="prose prose-slate max-w-none space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Lock className="h-5 w-5" />
                                Introduction
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                At EventEase, we respect your privacy and are committed to protecting your personal data. 
                                This privacy policy explains how we collect, use, and safeguard your information when you 
                                use our event registration platform.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Eye className="h-5 w-5" />
                                Information We Collect
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold mb-2">Personal Information</h3>
                                <p>We collect information that you provide directly to us, including:</p>
                                <ul className="list-disc pl-6 space-y-1 mt-2">
                                    <li>Name, email address, and phone number</li>
                                    <li>Payment information (processed securely through third-party providers)</li>
                                    <li>Event registration details</li>
                                    <li>Profile information and preferences</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Usage Information</h3>
                                <p>We automatically collect certain information when you use our platform:</p>
                                <ul className="list-disc pl-6 space-y-1 mt-2">
                                    <li>Device information and IP address</li>
                                    <li>Browser type and version</li>
                                    <li>Pages visited and time spent on pages</li>
                                    <li>Location data (with your permission)</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>How We Use Your Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>We use the information we collect to:</p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Process and manage event registrations</li>
                                <li>Send you event-related notifications and updates</li>
                                <li>Improve our services and user experience</li>
                                <li>Detect and prevent fraud or unauthorized access</li>
                                <li>Comply with legal obligations</li>
                                <li>Send you marketing communications (with your consent)</li>
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Data Security</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We implement appropriate technical and organizational measures to protect your personal data 
                                against unauthorized access, alteration, disclosure, or destruction. This includes:
                            </p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Encryption of sensitive data in transit and at rest</li>
                                <li>Regular security assessments and updates</li>
                                <li>Access controls and authentication mechanisms</li>
                                <li>Secure payment processing</li>
                            </ul>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Your Rights</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>You have the right to:</p>
                            <ul className="list-disc pl-6 space-y-1">
                                <li>Access your personal data</li>
                                <li>Correct inaccurate or incomplete data</li>
                                <li>Request deletion of your data</li>
                                <li>Object to processing of your data</li>
                                <li>Request data portability</li>
                                <li>Withdraw consent at any time</li>
                            </ul>
                            <p className="mt-4">
                                To exercise these rights, please contact us at{' '}
                                <a href="mailto:privacy@eventease.rw" className="text-primary hover:underline">
                                    privacy@eventease.rw
                                </a>
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Cookies</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We use cookies and similar tracking technologies to enhance your experience, analyze usage, 
                                and assist with marketing efforts. You can control cookies through your browser settings.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Third-Party Services</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We may share your information with trusted third-party service providers who assist us in 
                                operating our platform, processing payments, or conducting business. These providers are 
                                contractually obligated to protect your information.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Changes to This Policy</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                We may update this privacy policy from time to time. We will notify you of any material 
                                changes by posting the new policy on this page and updating the "Last updated" date.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Us</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p>
                                If you have questions about this privacy policy, please contact us:
                            </p>
                            <div className="space-y-2">
                                <p><strong>Email:</strong> <a href="mailto:privacy@eventease.rw" className="text-primary hover:underline">privacy@eventease.rw</a></p>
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

export default PrivacyPolicy;


import React, { useState } from 'react';
import { Search, ChevronDown, ChevronRight, HelpCircle, Book, MessageCircle, FileText } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Link } from 'react-router-dom';

const HelpCenter = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [openSection, setOpenSection] = useState(null);

    const faqCategories = [
        {
            title: 'Getting Started',
            icon: HelpCircle,
            items: [
                {
                    q: 'How do I create an account?',
                    a: 'Click on "Sign Up" in the top right corner, fill in your details, and verify your email address. You\'ll be ready to explore events in minutes!'
                },
                {
                    q: 'How do I find events?',
                    a: 'Use the search bar at the top, browse by category, or check out our Explore page. You can also filter events by location, date, and category.'
                },
                {
                    q: 'How do I register for an event?',
                    a: 'Browse events, click on one you\'re interested in, and click "Get Tickets" or "Register Now". Follow the checkout process to complete your registration.'
                }
            ]
        },
        {
            title: 'Events & Tickets',
            icon: Book,
            items: [
                {
                    q: 'Can I cancel my registration?',
                    a: 'Event cancellation policies vary by organizer. Check the event details page for cancellation information. Contact the organizer directly if you need to cancel.'
                },
                {
                    q: 'How do I view my tickets?',
                    a: 'Log in and go to "My Tickets" in your dashboard. You can view, download, and manage all your event tickets there.'
                },
                {
                    q: 'What payment methods are accepted?',
                    a: 'We accept various payment methods including mobile money, bank transfers, and credit cards. Available options will be shown during checkout.'
                }
            ]
        },
        {
            title: 'For Organizers',
            icon: MessageCircle,
            items: [
                {
                    q: 'How do I create an event?',
                    a: 'Click "Create Event" in the navigation, fill in your event details, set pricing, and publish. You can manage your events from your organizer dashboard.'
                },
                {
                    q: 'How do I manage registrations?',
                    a: 'Use your organizer dashboard to view registrations, check-in attendees, download attendee lists, and access analytics.'
                },
                {
                    q: 'Can I edit my event after publishing?',
                    a: 'Yes! Go to your event details page and click "Edit". You can update most details, but major changes may require re-approval for some event types.'
                }
            ]
        },
        {
            title: 'Account & Settings',
            icon: FileText,
            items: [
                {
                    q: 'How do I update my profile?',
                    a: 'Go to your Profile page from the dashboard menu. You can update your information, change your password, and manage your preferences.'
                },
                {
                    q: 'I forgot my password. How do I reset it?',
                    a: 'Click "Log In", then "Forgot Password". Enter your email address and follow the instructions sent to your email.'
                },
                {
                    q: 'How do I enable two-factor authentication?',
                    a: 'Go to Settings, then Security. Click "Enable 2FA" and follow the setup instructions. We recommend using an authenticator app for better security.'
                }
            ]
        }
    ];

    const toggleSection = (index) => {
        setOpenSection(openSection === index ? null : index);
    };

    const filteredCategories = faqCategories.filter(category =>
        category.items.some(item =>
            item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.a.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            <div className="container mx-auto px-4 py-12 max-w-6xl">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Help Center</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                        Find answers to common questions or get in touch with our support team
                    </p>
                    
                    {/* Search Bar */}
                    <div className="max-w-2xl mx-auto">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search for help..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 h-12 text-lg"
                            />
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="grid md:grid-cols-3 gap-4 mb-12">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                            <Link to="/contact" className="block">
                                <MessageCircle className="h-8 w-8 text-primary mb-4" />
                                <h3 className="font-semibold mb-2">Contact Support</h3>
                                <p className="text-sm text-muted-foreground">
                                    Need personalized help? Reach out to our support team.
                                </p>
                            </Link>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                            <Link to="/events/create" className="block">
                                <Book className="h-8 w-8 text-primary mb-4" />
                                <h3 className="font-semibold mb-2">Create an Event</h3>
                                <p className="text-sm text-muted-foreground">
                                    Learn how to create and manage your events.
                                </p>
                            </Link>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                            <Link to="/events" className="block">
                                <HelpCircle className="h-8 w-8 text-primary mb-4" />
                                <h3 className="font-semibold mb-2">Browse Events</h3>
                                <p className="text-sm text-muted-foreground">
                                    Discover events happening in your area.
                                </p>
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                {/* FAQ Sections */}
                <div className="space-y-4">
                    {filteredCategories.map((category, categoryIndex) => {
                        const Icon = category.icon;
                        return (
                            <Card key={categoryIndex}>
                                <CardContent className="p-6">
                                    <button
                                        onClick={() => toggleSection(categoryIndex)}
                                        className="w-full flex items-center justify-between text-left"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className="h-5 w-5 text-primary" />
                                            <h2 className="text-xl font-semibold">{category.title}</h2>
                                        </div>
                                        {openSection === categoryIndex ? (
                                            <ChevronDown className="h-5 w-5" />
                                        ) : (
                                            <ChevronRight className="h-5 w-5" />
                                        )}
                                    </button>
                                    {openSection === categoryIndex && (
                                        <div className="mt-6 space-y-4 pl-8">
                                            {category.items.map((item, itemIndex) => (
                                                <div key={itemIndex} className="border-b border-border pb-4 last:border-0 last:pb-0">
                                                    <h3 className="font-semibold mb-2">{item.q}</h3>
                                                    <p className="text-muted-foreground">{item.a}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Still Need Help */}
                <Card className="mt-12 bg-primary/5 border-primary/20">
                    <CardContent className="p-8 text-center">
                        <h2 className="text-2xl font-bold mb-4">Still need help?</h2>
                        <p className="text-muted-foreground mb-6">
                            Can't find what you're looking for? Our support team is here to help.
                        </p>
                        <Button asChild size="lg">
                            <Link to="/contact">Contact Support</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default HelpCenter;


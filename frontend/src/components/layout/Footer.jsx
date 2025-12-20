import { Link } from 'react-router-dom';
import { Calendar, Facebook, Twitter, Instagram, Linkedin, Mail } from 'lucide-react';

function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gradient-to-b from-background via-muted/50 to-primary/5 border-t border-primary/20 mt-12">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand Section */}
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2">
                            <Calendar className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold">EventEase</span>
                        </Link>
                        <p className="text-sm text-muted-foreground">
                            Discover and attend amazing events in Rwanda. Connect with your community.
                        </p>
                        <div className="flex gap-4">
                            <Link to="https://web.facebook.com/?_rdc=1&_rdr#" className="text-muted-foreground hover:text-primary transition-colors">
                                <Facebook className="h-5 w-5" />
                            </Link>
                            <Link to="https://x.com/twitt_login?lang=en" className="text-muted-foreground hover:text-primary transition-colors">
                                <Twitter className="h-5 w-5" />
                            </Link>
                            <Link to="https://www.instagram.com/accounts/login/?hl=en" className="text-muted-foreground hover:text-primary transition-colors">
                                <Instagram className="h-5 w-5" />
                            </Link>
                            <Link to="https://www.linkedin.com/login" className="text-muted-foreground hover:text-primary transition-colors">
                                <Linkedin className="h-5 w-5" />
                            </Link>
                        </div>
                    </div>

                    {/* Discover */}
                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">Discover</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/events" className="text-muted-foreground hover:text-primary transition-colors">
                                    Browse Events
                                </Link>
                            </li>
                            <li>
                                <Link to="/explore" className="text-muted-foreground hover:text-primary transition-colors">
                                    Explore
                                </Link>
                            </li>
                            <li>
                                <Link to="/events?type=online" className="text-muted-foreground hover:text-primary transition-colors">
                                    Online Events
                                </Link>
                            </li>
                            <li>
                                <Link to="/events?location=Kigali" className="text-muted-foreground hover:text-primary transition-colors">
                                    Events in Kigali
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* For Organizers */}
                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">For Organizers</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/events/create" className="text-muted-foreground hover:text-primary transition-colors">
                                    Create Event
                                </Link>
                            </li>
                            <li>
                                <Link to="/dashboard/organizer" className="text-muted-foreground hover:text-primary transition-colors">
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link to="/analytics" className="text-muted-foreground hover:text-primary transition-colors">
                                    Analytics
                                </Link>
                            </li>
                            <li>
                                <Link to="/pricing" className="text-muted-foreground hover:text-primary transition-colors">
                                    Pricing
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="font-semibold mb-4 text-foreground">Support</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/help" className="text-muted-foreground hover:text-primary transition-colors">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                                    Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-primary/20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
                    <p className="text-foreground/80">&copy; {currentYear} EventEase. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link to="/events" className="hover:text-primary transition-colors">
                            Accessibility
                        </Link>
                        <Link to="/events" className="hover:text-primary transition-colors">
                            Cookies
                        </Link>
                        <Link to="/events" className="hover:text-primary transition-colors">
                            Manage Preferences
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;

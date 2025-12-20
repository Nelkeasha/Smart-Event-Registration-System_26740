import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import { Calendar, User, Menu, Heart, Ticket } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { LocationSelector } from '../location/LocationSelector';
import GlobalSearch from '../common/GlobalSearch';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from '../ui/sheet';

export function PublicHeader() {
    const location = useLocation();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
    };

    const navLinks = [
        { href: '/events', label: 'Browse Events' },
        { href: '/explore', label: 'Explore' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-6 w-6 text-primary" />
                            <span className="text-xl font-semibold text-foreground hidden sm:inline-block">EventEase</span>
                            <span className="text-xl font-semibold text-foreground sm:hidden">EE</span>
                        </div>
                    </Link>

                    {/* Global Search Bar - Desktop */}
                    <div className="hidden md:flex flex-1 max-w-md mx-4">
                        <GlobalSearch />
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                className={`transition-colors text-sm ${isActive(link.href) ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Actions */}
                    <div className="hidden md:flex items-center gap-2">
                        <LocationSelector />
                        {user ? (
                            <>
                                {user.role === 'EVENT_ORGANIZER' || user.role === 'ORG_ADMIN' || user.role === 'SYSTEM_ADMIN' ? (
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link to="/events/create">
                                            Create Event
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button variant="ghost" size="icon" asChild>
                                    <Link to="/favorites">
                                        <Heart className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button variant="ghost" size="icon" asChild>
                                    <Link to="/tickets">
                                        <Ticket className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link to="/dashboard">
                                        <User className="h-4 w-4 mr-2" />
                                        {user.firstName || 'Account'}
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link to="/login">Log In</Link>
                                </Button>
                                <Button size="sm" asChild>
                                    <Link to="/signup">Sign Up</Link>
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu */}
                    <div className="flex md:hidden items-center gap-2">
                        <GlobalSearch className="flex-1" />
                        <LocationSelector />
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent>
                                <div className="flex flex-col gap-4 mt-8">
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.href}
                                            to={link.href}
                                            className={`transition-colors ${isActive(link.href) ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                        >
                                            {link.label}
                                        </Link>
                                    ))}
                                    <hr className="my-2" />
                                    {user ? (
                                        <>
                                            <Link to="/favorites" className="text-muted-foreground hover:text-foreground">
                                                Favorites
                                            </Link>
                                            <Link to="/tickets" className="text-muted-foreground hover:text-foreground">
                                                My Tickets
                                            </Link>
                                            <Link to="/dashboard" className="text-muted-foreground hover:text-foreground">
                                                Dashboard
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                onClick={handleLogout}
                                                className="w-full justify-start text-muted-foreground hover:text-foreground"
                                            >
                                                Sign Out
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <Link to="/login" className="text-muted-foreground hover:text-foreground">
                                                Log In
                                            </Link>
                                            <Link to="/signup" className="text-muted-foreground hover:text-foreground">
                                                Sign Up
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </header>
    );
}


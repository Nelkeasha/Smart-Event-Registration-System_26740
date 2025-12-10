import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import { Calendar, LogIn, User, Heart, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';

export function Header() {
    const location = useLocation();
    const { user, logout } = useAuth(); // Adapted from getCurrentUser store to useAuth context

    const handleLogout = () => {
        logout();
        // Navigation is likely handled by AuthContext or router protection, but we can force redirect if needed
    };

    const navLinks = [
        { href: '/events', label: 'Find Events' },
        ...(user ? [{ href: '/my-registrations', label: 'Tickets' }] : []),
        ...(user?.role === 'ORGANIZER' || user?.role === 'ADMIN' ? [{ href: '/organizer', label: 'Create Events' }] : []),
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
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

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                to={link.href}
                                className={`transition-colors ${isActive(link.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        {user ? (
                            <>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link to="/my-registrations">
                                        <Heart className="h-4 w-4 mr-2" />
                                        Likes
                                    </Link>
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm">
                                            <User className="h-4 w-4 mr-2" />
                                            {user.firstName}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                        <DropdownMenuLabel>
                                            {user.firstName} {user.lastName}
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link to="/my-registrations">Tickets</Link>
                                        </DropdownMenuItem>
                                        {(user.role === 'ORGANIZER' || user.role === 'ADMIN') && (
                                            <DropdownMenuItem asChild>
                                                <Link to="/organizer">Manage Events</Link>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem asChild>
                                            <Link to="/profile">Account Settings</Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleLogout}>
                                            Sign Out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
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
                                            className={`transition-colors ${isActive(link.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                        >
                                            {link.label}
                                        </Link>
                                    ))}
                                    <hr className="my-2" />
                                    {user ? (
                                        <>
                                            <Link to="/profile" className="text-muted-foreground hover:text-foreground">
                                                Account Settings
                                            </Link>
                                            <button
                                                onClick={handleLogout}
                                                className="text-left text-muted-foreground hover:text-foreground"
                                            >
                                                Sign Out
                                            </button>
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

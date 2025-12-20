import React, { useState } from 'react';
import { Share2, Copy, Check, Facebook, Twitter, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useToast } from '../../hooks/useToast';

const ShareEvent = ({ event }) => {
    const [copied, setCopied] = useState(false);
    const toast = useToast();

    const eventUrl = `${window.location.origin}/events/${event.id}`;
    const shareText = `Check out this event: ${event.title}`;

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(eventUrl);
            setCopied(true);
            toast.success('Link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    const shareViaWebAPI = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: event.title,
                    text: shareText,
                    url: eventUrl,
                });
            } catch (err) {
                if (err.name !== 'AbortError') {
                    toast.error('Failed to share');
                }
            }
        } else {
            copyToClipboard();
        }
    };

    const shareToSocial = (platform) => {
        const encodedUrl = encodeURIComponent(eventUrl);
        const encodedText = encodeURIComponent(shareText);

        let url = '';
        switch (platform) {
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'twitter':
                url = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
                break;
            case 'linkedin':
                url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
                break;
            case 'email':
                url = `mailto:?subject=${encodeURIComponent(event.title)}&body=${encodeURIComponent(`${shareText}\n\n${eventUrl}`)}`;
                break;
            case 'whatsapp':
                url = `https://wa.me/?text=${encodedText}%20${encodedUrl}`;
                break;
            default:
                return;
        }
        window.open(url, '_blank', 'width=600,height=400');
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {navigator.share && (
                    <DropdownMenuItem onClick={shareViaWebAPI}>
                        <Share2 className="h-4 w-4 mr-2" />
                        Share via...
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={copyToClipboard}>
                    {copied ? (
                        <>
                            <Check className="h-4 w-4 mr-2 text-green-600" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Link
                        </>
                    )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareToSocial('facebook')}>
                    <Facebook className="h-4 w-4 mr-2" />
                    Facebook
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareToSocial('twitter')}>
                    <Twitter className="h-4 w-4 mr-2" />
                    Twitter
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareToSocial('linkedin')}>
                    <Linkedin className="h-4 w-4 mr-2" />
                    LinkedIn
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareToSocial('whatsapp')}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => shareToSocial('email')}>
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default ShareEvent;


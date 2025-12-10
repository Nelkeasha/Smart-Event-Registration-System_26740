import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function formatDate(date) {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

export function formatTime(date) {
    if (!date) return '';
    return new Date(date).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
    });
}

export function getAvailableSpots(current, max) {
    return Math.max(0, max - current);
}

export function getCapacityStatus(current, max) {
    if (current >= max) return 'full';
    if (current >= max * 0.9) return 'almost_full';
    return 'available';
}

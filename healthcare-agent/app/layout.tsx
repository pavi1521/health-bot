
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'HealthOS AI',
    description: 'Voice-Based Healthcare Support Assistant',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}

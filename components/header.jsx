'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth/AuthContext';
import { ThemeToggle } from '@/components/providers/theme-toggle';
import { Button } from '@/components/ui/button';
import { LogOut, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export function Header() {
    const { user, logout, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return null;
    }

    return (
        <motion.header
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        >
            <div className="container flex h-16 items-center justify-between px-4">
                <Link href="/dashboard" className="flex items-center space-x-2">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="font-bold text-xl">SecureVault</span>
                </Link>

                <div className="flex items-center space-x-4">
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-sm font-medium">{user?.username}</span>
                        <span className="text-xs text-muted-foreground">{user?.email}</span>
                    </div>

                    <ThemeToggle />

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={logout}
                        className="gap-2"
                    >
                        <LogOut className="h-4 w-4" />
                        <span className="hidden sm:inline">Logout</span>
                    </Button>
                </div>
            </div>
        </motion.header>
    );
}

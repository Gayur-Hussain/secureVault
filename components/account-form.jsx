'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Wand2 } from 'lucide-react';
import { PasswordGenerator } from './password-generator';
import { toast } from 'sonner';

export function AccountForm({ open, onOpenChange, onSubmit, initialData, isEditing = false }) {
    const [formData, setFormData] = useState({
        serviceName: '',
        email: '',
        password: '',
        category: 'Uncategorized',
        notes: '',
    });
    const [showGenerator, setShowGenerator] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData({
                serviceName: initialData.serviceName || '',
                email: initialData.email || '',
                password: initialData.password || '',
                category: initialData.category || 'Uncategorized',
                notes: initialData.notes || '',
            });
        } else {
            setFormData({
                serviceName: '',
                email: '',
                password: '',
                category: 'Uncategorized',
                notes: '',
            });
        }
    }, [initialData, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await onSubmit(formData);
            setFormData({ serviceName: '', email: '', password: '', category: 'Uncategorized', notes: '' });
            onOpenChange(false);
        } catch (error) {
            toast.error(error.message || 'Failed to save account');
        } finally {
            setLoading(false);
        }
    };

    const handleUsePassword = (password) => {
        setFormData({ ...formData, password });
    };

    const CATEGORIES = [
        'Uncategorized',
        'Social',
        'Work',
        'Finance',
        'Entertainment',
        'Shopping',
        'Development',
        'Other'
    ];

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Edit Account' : 'Add New Account'}</DialogTitle>
                        <DialogDescription>
                            {isEditing
                                ? 'Update your account details below.'
                                : 'Add a new account to your secure vault.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="serviceName">Service Name *</Label>
                                <Input
                                    id="serviceName"
                                    placeholder="e.g. Netflix"
                                    value={formData.serviceName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, serviceName: e.target.value })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <select
                                    id="category"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.category}
                                    onChange={(e) =>
                                        setFormData({ ...formData, category: e.target.value })
                                    }
                                >
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email / Username *</Label>
                            <Input
                                id="email"
                                placeholder="e.g. john@example.com"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password *</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="password"
                                    type="text"
                                    placeholder="Enter password"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    required
                                    className="flex-1"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setShowGenerator(true)}
                                >
                                    <Wand2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes (Optional)</Label>
                            <textarea
                                id="notes"
                                placeholder="Add any additional notes..."
                                value={formData.notes}
                                onChange={(e) =>
                                    setFormData({ ...formData, notes: e.target.value })
                                }
                                className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-input bg-background"
                            />
                        </div>

                        <DialogFooter className="mt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : isEditing ? 'Update' : 'Save Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <PasswordGenerator
                open={showGenerator}
                onOpenChange={setShowGenerator}
                onUsePassword={handleUsePassword}
            />
        </>
    );
}

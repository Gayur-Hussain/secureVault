'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/lib/auth/ProtectedRoute';
import { Header } from '@/components/header';
import { AccountCard } from '@/components/account-card';
import { AccountForm } from '@/components/account-form';
import { SearchBar } from '@/components/search-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Loader2, ShieldCheck, Key, Lock, Folder, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

// Component to display a group of accounts for the same service
const ServiceGroup = ({ serviceName, accounts, onEdit, onDelete }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="border rounded-xl bg-card text-card-foreground shadow-sm overflow-hidden">
            <div
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Layers className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">{serviceName}</h3>
                        <p className="text-sm text-muted-foreground">{accounts.length} accounts</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon">
                    {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </Button>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t bg-muted/20"
                    >
                        <div className="p-4 grid grid-cols-1 gap-4">
                            {accounts.map((account) => (
                                <AccountCard
                                    key={account.id}
                                    account={account}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default function DashboardPage() {
    const [accounts, setAccounts] = useState([]);
    const [filteredAccounts, setFilteredAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [deleteConfirmation, setDeleteConfirmation] = useState({
        isOpen: false,
        accountId: null,
    });

    const fetchAccounts = useCallback(async () => {
        try {
            const response = await fetch('/api/accounts');
            const data = await response.json();

            if (response.ok) {
                setAccounts(data.accounts);
                setFilteredAccounts(data.accounts);
            } else {
                toast.error('Failed to load accounts');
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
            toast.error('Failed to load accounts');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAccounts();
    }, [fetchAccounts]);

    // Global Search Filter
    useEffect(() => {
        if (!accounts.length) return;

        const query = searchQuery.toLowerCase();
        const filtered = accounts.filter(account =>
            account.serviceName.toLowerCase().includes(query) ||
            account.email.toLowerCase().includes(query) ||
            (account.category && account.category.toLowerCase().includes(query))
        );
        setFilteredAccounts(filtered);
    }, [searchQuery, accounts]);

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const handleAddAccount = async (accountData) => {
        try {
            const response = await fetch('/api/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(accountData),
            });

            const data = await response.json();

            if (response.ok) {
                toast.success('Account added successfully');
                fetchAccounts();
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            toast.error(error.message || 'Failed to add account');
            throw error;
        }
    };

    const handleEditAccount = async (accountData) => {
        try {
            const response = await fetch(`/api/accounts/${editingAccount.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(accountData),
            });

            const data = await response.json();

            if (response.ok) {
                toast.success('Account updated successfully');
                setEditingAccount(null);
                fetchAccounts();
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update account');
            throw error;
        }
    };

    const confirmDelete = (accountId) => {
        setDeleteConfirmation({ isOpen: true, accountId });
    };

    const handleDeleteAccount = async () => {
        const accountId = deleteConfirmation.accountId;
        if (!accountId) return;

        try {
            console.log('Deleting account:', accountId);
            const response = await fetch(`/api/accounts/${accountId}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (response.ok) {
                toast.success('Account deleted successfully');
                fetchAccounts();
            } else {
                console.error('Delete failed:', data);
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error(error.message || 'Failed to delete account');
        } finally {
            setDeleteConfirmation({ isOpen: false, accountId: null });
        }
    };

    const handleEdit = (account) => {
        setEditingAccount(account);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAccount(null);
    };

    // Calculate stats
    const totalAccounts = accounts.length;
    const weakPasswords = accounts.filter(a => a.password && a.password.length < 8).length;
    const strongPasswords = totalAccounts - weakPasswords;

    // Group accounts by category and then by service name
    const groupedAccounts = filteredAccounts.reduce((acc, account) => {
        const category = account.category || 'Uncategorized';
        if (!acc[category]) {
            acc[category] = {};
        }

        // Group by service name (case insensitive)
        const serviceKey = account.serviceName.toLowerCase();
        if (!acc[category][serviceKey]) {
            acc[category][serviceKey] = {
                name: account.serviceName, // Keep original casing of first occurrence
                accounts: []
            };
        }
        acc[category][serviceKey].accounts.push(account);
        return acc;
    }, {});

    // Sort categories (Uncategorized last)
    const sortedCategories = Object.keys(groupedAccounts).sort((a, b) => {
        if (a === 'Uncategorized') return 1;
        if (b === 'Uncategorized') return -1;
        return a.localeCompare(b);
    });

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-muted/30">
                <Header />

                <main className="container mx-auto px-4 py-8 space-y-8">
                    {/* Stats Overview */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                        <Card className="bg-gradient-to-br from-primary/10 to-background border-primary/20">
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 bg-primary/20 rounded-full text-primary">
                                    <Key className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Passwords</p>
                                    <h3 className="text-2xl font-bold">{totalAccounts}</h3>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 bg-green-500/10 rounded-full text-green-500">
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Strong Passwords</p>
                                    <h3 className="text-2xl font-bold">{strongPasswords}</h3>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-6 flex items-center gap-4">
                                <div className="p-3 bg-orange-500/10 rounded-full text-orange-500">
                                    <Lock className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Security Score</p>
                                    <h3 className="text-2xl font-bold">
                                        {totalAccounts > 0 ? Math.round((strongPasswords / totalAccounts) * 100) : 0}%
                                    </h3>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-6"
                    >
                        {/* Actions Bar */}
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between sticky top-20 z-40 bg-muted/30 backdrop-blur-sm py-2">
                            <div className="w-full md:w-96">
                                <SearchBar onSearch={handleSearch} />
                            </div>
                            <Button onClick={() => setShowForm(true)} className="w-full md:w-auto gap-2 shadow-lg shadow-primary/20">
                                <Plus className="h-4 w-4" />
                                Add New Password
                            </Button>
                        </div>

                        {/* Accounts Grouped by Category and Service */}
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                <p className="text-muted-foreground">Loading your vault...</p>
                            </div>
                        ) : filteredAccounts.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/30"
                            >
                                <div className="max-w-md mx-auto space-y-4">
                                    <div className="p-4 bg-background rounded-full w-fit mx-auto shadow-sm">
                                        <ShieldCheck className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 className="text-xl font-semibold">
                                        {searchQuery ? 'No results found' : 'Your vault is empty'}
                                    </h3>
                                    <p className="text-muted-foreground">
                                        {searchQuery
                                            ? "We couldn't find any accounts matching your search."
                                            : "Start securing your digital life by adding your first password."}
                                    </p>
                                    {!searchQuery && (
                                        <Button onClick={() => setShowForm(true)} variant="outline" className="mt-4">
                                            Add First Password
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        ) : (
                            <div className="space-y-8">
                                {sortedCategories.map((category) => (
                                    <motion.div
                                        key={category}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="space-y-4"
                                    >
                                        <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                                            <Folder className="h-5 w-5 text-primary" />
                                            <h2 className="text-xl font-semibold">{category}</h2>
                                            <span className="text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                                                {Object.values(groupedAccounts[category]).reduce((sum, group) => sum + group.accounts.length, 0)}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                            <AnimatePresence>
                                                {Object.values(groupedAccounts[category]).map((group) => {
                                                    // If only one account, render standard card
                                                    if (group.accounts.length === 1) {
                                                        return (
                                                            <AccountCard
                                                                key={group.accounts[0].id}
                                                                account={group.accounts[0]}
                                                                onEdit={handleEdit}
                                                                onDelete={confirmDelete}
                                                            />
                                                        );
                                                    }
                                                    // If multiple accounts, render ServiceGroup
                                                    return (
                                                        <ServiceGroup
                                                            key={group.name}
                                                            serviceName={group.name}
                                                            accounts={group.accounts}
                                                            onEdit={handleEdit}
                                                            onDelete={confirmDelete}
                                                        />
                                                    );
                                                })}
                                            </AnimatePresence>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </main>

                {/* Account Form Modal */}
                <AccountForm
                    open={showForm}
                    onOpenChange={handleCloseForm}
                    onSubmit={editingAccount ? handleEditAccount : handleAddAccount}
                    initialData={editingAccount}
                    isEditing={!!editingAccount}
                />

                {/* Delete Confirmation Dialog */}
                <Dialog open={deleteConfirmation.isOpen} onOpenChange={(open) => !open && setDeleteConfirmation({ isOpen: false, accountId: null })}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Account</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete this account? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setDeleteConfirmation({ isOpen: false, accountId: null })}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleDeleteAccount}
                            >
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </ProtectedRoute>
    );
}

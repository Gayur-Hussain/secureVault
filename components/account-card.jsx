'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Copy, Edit, Trash2, Mail, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export function AccountCard({ account, onEdit, onDelete }) {
    const [showPassword, setShowPassword] = useState(false);

    const [isCopied, setIsCopied] = useState(false);

    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
        >
            <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                {account.serviceName}
                                <Badge variant="secondary" className="text-xs">
                                    {formatDate(account.updatedAt)}
                                </Badge>
                            </h3>
                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                <Mail className="h-4 w-4" />
                                <span>{account.email}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {/* Password Field */}
                        <div className="flex items-center gap-2">
                            <div className="flex-1 font-mono text-sm bg-muted px-3 py-2 rounded-md">
                                {showPassword ? account.password : '•'.repeat(12)}
                            </div>
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => copyToClipboard(account.password, 'Password')}
                            >
                                {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>

                        {/* Notes */}
                        {account.notes && (
                            <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-md">
                                <p className="line-clamp-2">{account.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>

                <CardFooter className="flex gap-2 pt-0">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(account)}
                        className="flex-1 gap-2"
                    >
                        <Edit className="h-4 w-4" />
                        Edit
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete(account.id)}
                        className="flex-1 gap-2 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    >
                        <Trash2 className="h-4 w-4" />
                        Delete
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}

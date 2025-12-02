'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, Copy } from 'lucide-react';
import { generatePassword, calculatePasswordStrength } from '@/lib/utils/password-generator';
import { toast } from 'sonner';

export function PasswordGenerator({ open, onOpenChange, onUsePassword }) {
    const [password, setPassword] = useState('');
    const [options, setOptions] = useState({
        length: 16,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
    });

    const strength = password ? calculatePasswordStrength(password) : null;

    const handleGenerate = () => {
        try {
            const newPassword = generatePassword(options);
            setPassword(newPassword);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(password);
        toast.success('Password copied to clipboard');
    };

    const handleUse = () => {
        if (password) {
            onUsePassword(password);
            onOpenChange(false);
        }
    };

    const getStrengthColor = () => {
        if (!strength) return 'secondary';
        switch (strength.strength) {
            case 'weak':
                return 'destructive';
            case 'medium':
                return 'default';
            case 'strong':
                return 'default';
            default:
                return 'secondary';
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Password Generator</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Generated Password Display */}
                    <div className="space-y-2">
                        <Label>Generated Password</Label>
                        <div className="flex gap-2">
                            <Input
                                value={password}
                                readOnly
                                className="font-mono"
                                placeholder="Click generate to create a password"
                            />
                            {password && (
                                <Button variant="outline" size="icon" onClick={handleCopy}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                        {strength && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Strength:</span>
                                <Badge variant={getStrengthColor()}>
                                    {strength.strength.toUpperCase()}
                                </Badge>
                            </div>
                        )}
                    </div>

                    <Separator />

                    {/* Options */}
                    <div className="space-y-3">
                        <div>
                            <Label>Length: {options.length}</Label>
                            <Input
                                type="range"
                                min="8"
                                max="32"
                                value={options.length}
                                onChange={(e) =>
                                    setOptions({ ...options, length: parseInt(e.target.value) })
                                }
                                className="mt-2"
                            />
                        </div>

                        <div className="space-y-2">
                            {[
                                { key: 'includeUppercase', label: 'Uppercase (A-Z)' },
                                { key: 'includeLowercase', label: 'Lowercase (a-z)' },
                                { key: 'includeNumbers', label: 'Numbers (0-9)' },
                                { key: 'includeSymbols', label: 'Symbols (!@#$...)' },
                            ].map(({ key, label }) => (
                                <div key={key} className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id={key}
                                        checked={options[key]}
                                        onChange={(e) =>
                                            setOptions({ ...options, [key]: e.target.checked })
                                        }
                                        className="h-4 w-4"
                                    />
                                    <Label htmlFor={key} className="cursor-pointer">
                                        {label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                        <Button onClick={handleGenerate} className="flex-1 gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Generate
                        </Button>
                        {password && (
                            <Button onClick={handleUse} variant="outline" className="flex-1">
                                Use Password
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

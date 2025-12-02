import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Account from '@/models/Account';
import { withAuth } from '@/lib/middleware/auth';
import { encrypt, decrypt } from '@/lib/utils/encryption';

// GET all accounts for the authenticated user
async function getAccounts(request) {
    try {
        await connectDB();

        // Get search query from URL
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';

        // Build query
        const query = { userId: request.userId };

        if (search) {
            query.$or = [
                { serviceName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        // Fetch accounts
        const accounts = await Account.find(query).sort({ createdAt: -1 });

        // Decrypt passwords
        const decryptedAccounts = accounts.map((account) => {
            try {
                const decryptedPassword = decrypt(account.encryptedPassword, account.iv);
                return {
                    id: account._id,
                    serviceName: account.serviceName,
                    email: account.email,
                    password: decryptedPassword,
                    category: account.category || 'Uncategorized',
                    notes: account.notes,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt,
                };
            } catch (error) {
                console.error(`Failed to decrypt password for account ${account._id}`);
                return {
                    id: account._id,
                    serviceName: account.serviceName,
                    email: account.email,
                    password: '[Decryption Error]',
                    notes: account.notes,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt,
                };
            }
        });

        return NextResponse.json(
            {
                success: true,
                accounts: decryptedAccounts,
                count: decryptedAccounts.length,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Get accounts error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch accounts' },
            { status: 500 }
        );
    }
}

// POST create new account
async function createAccount(request) {
    try {
        await connectDB();

        const body = await request.json();
        const { serviceName, email, password, category, notes } = body;

        // Validate input
        if (!serviceName || !email || !password) {
            return NextResponse.json(
                { success: false, error: 'Service name, email, and password are required' },
                { status: 400 }
            );
        }

        // Encrypt password
        const { encrypted, iv } = encrypt(password);

        // Create account
        const account = await Account.create({
            userId: request.userId,
            serviceName: serviceName.trim(),
            email: email.trim(),
            encryptedPassword: encrypted,
            iv,
            category: category || 'Uncategorized',
            notes: notes?.trim() || '',
        });

        // Return account with decrypted password
        return NextResponse.json(
            {
                success: true,
                message: 'Account created successfully',
                account: {
                    id: account._id,
                    serviceName: account.serviceName,
                    email: account.email,
                    password: password, // Return original password
                    notes: account.notes,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Create account error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create account' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(getAccounts);
export const POST = withAuth(createAccount);

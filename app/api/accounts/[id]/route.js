import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import Account from '@/models/Account';
import { withAuth } from '@/lib/middleware/auth';
import { encrypt, decrypt } from '@/lib/utils/encryption';

// GET single account by ID
async function getAccount(request, { params }) {
    try {
        await connectDB();

        const { id } = await params;

        // Find account and verify ownership
        const account = await Account.findOne({
            _id: id,
            userId: request.userId,
        });

        if (!account) {
            return NextResponse.json(
                { success: false, error: 'Account not found' },
                { status: 404 }
            );
        }

        // Decrypt password
        const decryptedPassword = decrypt(account.encryptedPassword, account.iv);

        return NextResponse.json(
            {
                success: true,
                account: {
                    id: account._id,
                    serviceName: account.serviceName,
                    email: account.email,
                    password: decryptedPassword,
                    category: account.category || 'Uncategorized',
                    notes: account.notes,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Get account error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch account' },
            { status: 500 }
        );
    }
}

// PUT update account by ID
async function updateAccount(request, { params }) {
    try {
        await connectDB();

        const { id } = await params;
        const body = await request.json();
        const { serviceName, email, password, category, notes } = body;

        // Find account and verify ownership
        const account = await Account.findOne({
            _id: id,
            userId: request.userId,
        });

        if (!account) {
            return NextResponse.json(
                { success: false, error: 'Account not found' },
                { status: 404 }
            );
        }

        // Update fields
        if (serviceName !== undefined) account.serviceName = serviceName.trim();
        if (email !== undefined) account.email = email.trim();
        if (category !== undefined) account.category = category;
        if (notes !== undefined) account.notes = notes.trim();

        // If password is updated, re-encrypt
        if (password !== undefined && password !== '') {
            const { encrypted, iv } = encrypt(password);
            account.encryptedPassword = encrypted;
            account.iv = iv;
        }

        await account.save();

        // Decrypt password for response
        const decryptedPassword = decrypt(account.encryptedPassword, account.iv);

        return NextResponse.json(
            {
                success: true,
                message: 'Account updated successfully',
                account: {
                    id: account._id,
                    serviceName: account.serviceName,
                    email: account.email,
                    password: decryptedPassword,
                    category: account.category || 'Uncategorized',
                    notes: account.notes,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Update account error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update account' },
            { status: 500 }
        );
    }
}

// DELETE account by ID
async function deleteAccount(request, { params }) {
    try {
        await connectDB();

        const { id } = await params;
        console.log(`Attempting to delete account: ${id}`);

        // Find and delete account (verify ownership)
        const account = await Account.findOneAndDelete({
            _id: id,
            userId: request.userId,
        });

        if (!account) {
            console.log(`Account not found or not owned by user: ${id}`);
            return NextResponse.json(
                { success: false, error: 'Account not found' },
                { status: 404 }
            );
        }

        console.log(`Account deleted successfully: ${id}`);
        return NextResponse.json(
            {
                success: true,
                message: 'Account deleted successfully',
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Delete account error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete account' },
            { status: 500 }
        );
    }
}

export const GET = withAuth(getAccount);
export const PUT = withAuth(updateAccount);
export const DELETE = withAuth(deleteAccount);

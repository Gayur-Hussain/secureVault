import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongodb';
import User from '@/models/User';
import { isValidEmail, validatePassword, validateUsername } from '@/lib/utils/validators';

export async function POST(request) {
    try {
        await connectDB();

        const body = await request.json();
        const { username, email, password } = body;

        // Validate input
        if (!username || !email || !password) {
            return NextResponse.json(
                { success: false, error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Validate username
        const usernameValidation = validateUsername(username);
        if (!usernameValidation.isValid) {
            return NextResponse.json(
                { success: false, error: usernameValidation.errors[0] },
                { status: 400 }
            );
        }

        // Validate email
        if (!isValidEmail(email)) {
            return NextResponse.json(
                { success: false, error: 'Invalid email format' },
                { status: 400 }
            );
        }

        // Validate password
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            return NextResponse.json(
                { success: false, error: passwordValidation.errors[0] },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email: email.toLowerCase() }, { username }],
        });

        if (existingUser) {
            const field = existingUser.email === email.toLowerCase() ? 'Email' : 'Username';
            return NextResponse.json(
                { success: false, error: `${field} already exists` },
                { status: 409 }
            );
        }

        // Create user
        const user = await User.create({
            username,
            email: email.toLowerCase(),
            password,
        });

        return NextResponse.json(
            {
                success: true,
                message: 'User registered successfully',
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { success: false, error: 'Registration failed. Please try again.' },
            { status: 500 }
        );
    }
}

import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/jwt';

/**
 * Authentication middleware for API routes
 * Wrapper function that validates JWT and attaches userId to request
 * 
 * @param {Function} handler - API route handler function
 * @returns {Function} - Wrapped handler with authentication
 */
export function withAuth(handler) {
    return async (request, context) => {
        try {
            // Get token from cookies
            const token = request.cookies.get('token')?.value;

            if (!token) {
                return NextResponse.json(
                    { success: false, error: 'Authentication required' },
                    { status: 401 }
                );
            }

            // Verify token
            const decoded = verifyToken(token);

            // Attach user ID to request for use in handler
            request.userId = decoded.userId;

            // Call the actual handler
            return await handler(request, context);
        } catch (error) {
            console.error('Authentication error:', error);
            return NextResponse.json(
                { success: false, error: 'Invalid or expired token' },
                { status: 401 }
            );
        }
    };
}

/**
 * Optional auth middleware - doesn't require authentication but adds userId if available
 */
export function withOptionalAuth(handler) {
    return async (request, context) => {
        try {
            const token = request.cookies.get('token')?.value;

            if (token) {
                const decoded = verifyToken(token);
                request.userId = decoded.userId;
            }

            return await handler(request, context);
        } catch (error) {
            // Token invalid, but that's okay for optional auth
            return await handler(request, context);
        }
    };
}

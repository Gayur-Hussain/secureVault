import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        serviceName: {
            type: String,
            required: [true, 'Service name is required'],
            trim: true,
            index: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
        },
        encryptedPassword: {
            type: String,
            required: [true, 'Password is required'],
        },
        iv: {
            type: String,
            required: [true, 'Initialization vector is required'],
        },
        category: {
            type: String,
            default: 'Uncategorized',
            trim: true,
            index: true,
        },
        notes: {
            type: String,
            trim: true,
            maxlength: [500, 'Notes cannot exceed 500 characters'],
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for efficient queries
accountSchema.index({ userId: 1, serviceName: 1 });

// Prevent Mongoose model recompilation error in development
if (process.env.NODE_ENV === 'development') {
    delete mongoose.models.Account;
}

export default mongoose.models.Account || mongoose.model('Account', accountSchema);

# 🔐 SecureVault - Credentials Manager

A secure, full-stack credentials management application built with Next.js, featuring end-to-end AES-256-GCM encryption, JWT authentication, and a premium UI with dark mode support.

## ✨ Features

### Security
- **AES-256-GCM Encryption** - All passwords encrypted at rest in MongoDB
- **JWT Authentication** - Secure session management with httpOnly cookies
- **Master Password** - Bcrypt hashed for authentication
- **Password Generator** - Create strong, random passwords
- **Password Strength Indicator** - Real-time feedback on password security

### Functionality
- ✅ User registration and authentication
- ✅ Add, view, edit, and delete credentials
- ✅ Search and filter accounts
- ✅ Copy passwords to clipboard
- ✅ Password visibility toggle
- ✅ Notes for each account
- ✅ Last modified timestamps

### Design
- 🎨 Premium UI with Shadcn components
- 🌓 Dark mode support with smooth transitions
- ✨ Framer Motion animations
- 📱 Fully responsive design
- 🎯 Clean, modern interface

## 🚀 Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- React 19
- Tailwind CSS
- Shadcn UI
- Framer Motion
- Next Themes

**Backend:**
- Next.js API Routes
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- Bcrypt for password hashing
- Crypto (AES-256-GCM encryption)

## 📦 Installation

### Prerequisites
- Node.js 18+ or pnpm
- MongoDB database (local or MongoDB Atlas)

### Setup Steps

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd credentials-manager
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Configure environment variables**

Create a `.env.local` file in the root directory:

```bash
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/credentials-manager

# JWT Secret (use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Encryption Key (32-byte hex string - 64 hex characters)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ENCRYPTION_KEY=your-64-character-hex-encryption-key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Generate a secure encryption key:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. **Run the development server**
```bash
pnpm run dev
```

5. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🗂️ Project Structure

```
credentials-manager/
├── app/
│   ├── api/                    # Next.js API routes
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── register/
│   │   │   ├── login/
│   │   │   ├── logout/
│   │   │   └── me/
│   │   └── accounts/          # CRUD endpoints
│   │       ├── route.js       # List & create
│   │       └── [id]/          # Get, update, delete
│   ├── login/                 # Login page
│   ├── register/              # Registration page
│   ├── dashboard/             # Main dashboard
│   ├── layout.js              # Root layout
│   └── page.js                # Home page
├── components/
│   ├── ui/                    # Shadcn UI components
│   ├── providers/             # Theme provider & toggle
│   ├── header.jsx             # App header
│   ├── account-card.jsx       # Account display card
│   ├── account-form.jsx       # Add/edit form
│   ├── search-bar.jsx         # Search component
│   └── password-generator.jsx # Password generator
├── lib/
│   ├── auth/                  # Auth context & protected routes
│   ├── db/                    # MongoDB connection
│   ├── middleware/            # Auth middleware
│   └── utils/                 # Encryption, JWT, validators
├── models/                    # Mongoose schemas
│   ├── User.js
│   └── Account.js
└── env.example                # Environment template
```

## 🔒 Security Features

### Encryption
- Passwords encrypted using **AES-256-GCM** with random IV for each entry
- Encryption key stored securely in environment variables
- Decryption only happens server-side when needed

### Authentication
- Master password hashed with **bcrypt** (salt rounds: 10)
- JWT tokens stored in **httpOnly cookies**
- Protected API routes with middleware
- Session expiration (7 days)

### Best Practices
- Input validation and sanitization
- XSS protection
- CORS configuration
- Secure headers (Helmet.js ready)
- Password strength validation

## 📖 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login and get JWT
- `POST /api/auth/logout` - Clear JWT cookie
- `GET /api/auth/me` - Get current user (protected)

### Accounts
- `GET /api/accounts` - List all accounts (protected)
- `POST /api/accounts` - Create account (protected)
- `GET /api/accounts/:id` - Get single account (protected)
- `PUT /api/accounts/:id` - Update account (protected)
- `DELETE /api/accounts/:id` - Delete account (protected)

## 🎨 Theme Support

The application includes full dark mode support using `next-themes`:
- System preference detection
- Manual toggle button
- Smooth transitions
- Shadcn UI theme variables

## 🧪 Testing

### Manual Testing
1. Register a new account
2. Login with credentials
3. Add a new credential entry
4. Test search functionality
5. Edit and delete entries
6. Toggle dark/light mode
7. Test password generator
8. Verify encryption in MongoDB

### Security Verification
- Check MongoDB - passwords should be encrypted strings
- Check cookies - JWT should be httpOnly
- Try accessing /dashboard without login
- Test password strength validator

## 📝 Future Enhancements

- [ ] Two-factor authentication (2FA)
- [ ] Password expiration reminders
- [ ] Bulk import/export
- [ ] Categories and tags
- [ ] Activity audit log
- [ ] Browser extension
- [ ] Mobile app

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## ⚠️ Security Notes

**IMPORTANT:**
- Never commit `.env.local` to version control
- Change default secrets in production
- Use MongoDB Atlas with IP whitelist
- Enable HTTPS in production
- Keep encryption key secure
- Regular backups of database
- Review security headers

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Animations with [Framer Motion](https://www.framer.com/motion/)

---

Made with ❤️ for secure password management


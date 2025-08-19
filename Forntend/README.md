# Photo Booth - Social Media Platform

A modern social media platform built with React and Tailwind CSS where users can share photos, interact with posts through likes and comments, and manage their profiles.

## 🚀 Features

- **User Authentication**: JWT-based login and registration system
- **Post Management**: Create, view, like, and comment on posts
- **Profile Management**: Edit profile information, change avatar, update bio
- **Infinite Scroll**: Seamless post loading with pagination
- **Real-time Interactions**: Like and comment on posts instantly
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Password Security**: Password strength indicator and secure password changes
- **Notifications**: View likes and comments notifications
- **User Profiles**: Visit other users' profiles and view their posts

## 🛠️ Technologies Used

### Frontend

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and development server
- **Tailwind CSS 4.0** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Intersection Observer** - Infinite scroll implementation

### Backend (Provided)

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **SQLite** - Database

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 16 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

## 🔧 Installation & Setup

### 1. Clone the Repository

\`\`\`bash
git clone <repository-url>
cd photo-booth-react
\`\`\`

### 2. Backend Setup

#### Navigate to Backend Directory

\`\`\`bash
cd backend
\`\`\`

#### Install Backend Dependencies

\`\`\`bash
npm install
\`\`\`

#### Set Environment Variables

Create a `.env` file in the backend directory:
\`\`\`env
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
REFRESH_TOKEN_EXPIRES_IN=30d
\`\`\`

#### Start Backend Server

\`\`\`bash
npm start
\`\`\`

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

#### Navigate to Frontend Directory (from root)

\`\`\`bash
cd frontend

# or if you're in backend directory

cd ../
\`\`\`

#### Install Frontend Dependencies

\`\`\`bash
npm install
\`\`\`

#### Start Development Server

\`\`\`bash
npm run dev
\`\`\`

The frontend application will run on `http://localhost:3000`

## 🌐 API Documentation

The complete API documentation is available at:
[Photo Booth API Documentation](https://documenter.getpostman.com/view/9649334/2sB2x5FsPY#c224037c-0ace-4622-83bc-5b2d968f6244)

### Main API Endpoints

#### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

#### Posts

- `GET /api/posts` - Get all posts (with pagination)
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get specific post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Add comment to post

#### Users

- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/change-password` - Change password

#### Notifications

- `GET /api/notifications` - Get user notifications

## 📁 Project Structure

\`\`\`
photo-booth-react/
├── backend/                 # Backend API server
│   ├── controllers/        # Route controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── data/              # SQLite database files
│   └── uploads/           # Uploaded images
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API service functions
│   │   └── assets/        # Static assets
│   ├── public/            # Public assets
│   └── index.html         # HTML template
└── README.md              # Project documentation
\`\`\`

## 🚦 Running the Application

### Development Mode

1. **Start Backend Server**:
   \`\`\`bash
   cd backend
   npm start
   \`\`\`

2. **Start Frontend Development Server** (in new terminal):
   \`\`\`bash
   cd frontend
   npm run dev
   \`\`\`

3. **Access the Application**:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000`

### Production Build

1. **Build Frontend**:
   \`\`\`bash
   cd frontend
   npm run build
   \`\`\`

2. **Preview Production Build**:
   \`\`\`bash
   npm run preview
   \`\`\`

## 🔐 Environment Variables

### Backend (.env)

\`\`\`env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key
REFRESH_TOKEN_EXPIRES_IN=30d
\`\`\`

### Frontend

No environment variables required for basic setup. The frontend is configured to connect to `http://localhost:5000` by default.

## 📱 Features Overview

### Authentication System

- Secure JWT-based authentication
- Registration with email validation
- Login with username/email
- Automatic token refresh
- Protected routes

### Post Management

- Create posts with image upload and captions
- View posts with infinite scroll
- Like and unlike posts
- Comment on posts
- Share post links
- View post details

### Profile Management

- Edit profile information (bio, website, gender)
- Change profile picture
- Update password with strength indicator
- View user profiles
- Display user's posts

### Social Features

- Follow/unfollow users (if implemented)
- Notifications for likes and comments
- User discovery
- Post sharing

## 🐛 Troubleshooting

### Common Issues

1. **Backend not starting**:
   - Check if port 5000 is available
   - Ensure all environment variables are set
   - Verify Node.js version (16+)

2. **Frontend build errors**:
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check Node.js and npm versions
   - Ensure backend is running

3. **API connection issues**:
   - Verify backend server is running on port 5000
   - Check network connectivity
   - Ensure CORS is properly configured

### Database Issues

If you encounter database issues:

1. **Clean Database**:
   \`\`\`bash
   cd backend
   node scripts/clean.js
   \`\`\`

2. **Interactive Cleanup**:
   \`\`\`bash
   cd backend
   node scripts/clean-interactive.js
   \`\`\`

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)

1. Build the project:
   \`\`\`bash
   npm run build
   \`\`\`

2. Deploy the `dist` folder to your hosting platform

### Backend Deployment (Heroku/Railway)

1. Set environment variables on your hosting platform
2. Deploy the backend directory
3. Update frontend API base URL to point to deployed backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- Backend API provided by the course instructors
- UI/UX inspired by modern social media platforms
- Built with modern React best practices

---

For any questions or issues, please open an issue on GitHub or contact the development team.

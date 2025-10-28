# Adviz - Bridging Brands and Creators Through Verified Campaigns

A modern, responsive, full-stack web application connecting businesses and creators through verified content campaigns.

## 🚀 Features

- **Two-sided platform**: Businesses and Creators
- **JWT Authentication**: Secure login system with role-based access
- **Campaign Marketplace**: Browse and join verified campaigns
- **Real-time Analytics**: Track earnings and budget performance
- **Modern UI**: Glassmorphism design with dark/light mode
- **Responsive Design**: Works on all devices

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Tailwind CSS
- Framer Motion
- Recharts
- Axios

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcrypt

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 📁 Project Structure

```
Adviz/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom hooks
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── controllers/       # Route handlers
│   ├── middlewares/       # Custom middleware
│   └── package.json
└── package.json           # Root package.json
```

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env` in both `client/` and `server/` directories
   - Fill in your MongoDB connection string and JWT secret

3. **Start development servers**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔐 Authentication

The app supports two user roles:
- **Creator**: Can join campaigns and track earnings
- **Business**: Can create and manage campaigns

## 📊 Dashboard Features

### Creator Dashboard
- Total earnings tracking
- Active campaigns overview
- Verified views analytics
- Withdrawal functionality

### Business Dashboard
- Campaign creation and management
- Real-time analytics
- Budget tracking
- ROI calculations

## 🎨 Design System

- **Glassmorphism**: Frosted glass effects
- **Gradients**: Modern gradient backgrounds
- **Dark/Light Mode**: Toggle between themes
- **Smooth Animations**: Framer Motion transitions
- **Responsive Grid**: Mobile-first design

## 📈 Analytics

- Earnings growth charts
- Campaign performance metrics
- Budget utilization tracking
- ROI calculations

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository
2. Set build command: `cd client && npm run build`
3. Set output directory: `client/dist`

### Backend (Render)
1. Connect your GitHub repository
2. Set build command: `cd server && npm install`
3. Set start command: `cd server && npm start`
4. Add environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.


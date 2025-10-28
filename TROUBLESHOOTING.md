# Adviz Frontend-Backend Integration Troubleshooting Guide

## 🚨 Common Issues and Solutions

### 1. **Server Not Starting**
**Problem:** Backend server fails to start
**Solutions:**
- Check if MongoDB is running: `mongod --version`
- Verify environment variables in `server/.env`
- Install dependencies: `cd server && npm install`
- Check port 5000 is not in use: `lsof -i :5000`

### 2. **Frontend Can't Connect to Backend**
**Problem:** API calls fail with network errors
**Solutions:**
- Ensure backend is running on port 5000
- Check CORS configuration in `server/index.js`
- Verify proxy settings in `client/vite.config.ts`
- Check browser console for CORS errors

### 3. **Authentication Issues**
**Problem:** Login/register not working
**Solutions:**
- Check JWT_SECRET in `server/.env`
- Verify cookie settings in auth middleware
- Check browser cookies are enabled
- Clear browser storage and try again

### 4. **Database Connection Issues**
**Problem:** MongoDB connection fails
**Solutions:**
- Verify MONGODB_URI in `server/.env`
- Check MongoDB service is running
- Test connection string format
- Check network connectivity

## 🔧 Quick Fixes

### Reset Everything:
```bash
# Stop all processes
pkill -f node

# Clear node_modules
rm -rf node_modules server/node_modules client/node_modules

# Reinstall everything
npm run install-all

# Start fresh
npm run dev
```

### Check Environment Variables:
```bash
# Server
cat server/.env

# Client  
cat client/.env.local
```

### Test API Connection:
```bash
# Test backend health
curl http://localhost:5000/api/health

# Test with authentication
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 📋 Debugging Checklist

- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 3000
- [ ] MongoDB running and accessible
- [ ] Environment variables set correctly
- [ ] No CORS errors in browser console
- [ ] Network requests visible in browser dev tools
- [ ] Cookies being set and sent properly
- [ ] JWT tokens being generated and validated

## 🚀 Step-by-Step Setup

1. **Install Dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set Environment Variables:**
   ```bash
   # Copy example files
   cp server/env.example server/.env
   cp client/env.example client/.env.local
   
   # Edit with your values
   nano server/.env
   nano client/.env.local
   ```

3. **Start Development Servers:**
   ```bash
   npm run dev
   ```

4. **Test Connection:**
   - Visit http://localhost:3000
   - Check API test component shows "Server is running"
   - Try registering a new user
   - Check browser console for errors

## 🔍 Common Error Messages

### "Network Error"
- Backend not running
- Wrong API URL
- CORS issues

### "401 Unauthorized"
- Invalid JWT token
- Token expired
- Missing authentication

### "500 Internal Server Error"
- Database connection issues
- Server-side code errors
- Missing environment variables

### "Cannot read property of undefined"
- API response structure mismatch
- Missing data handling
- TypeScript type issues

## 📞 Getting Help

If issues persist:
1. Check browser console for errors
2. Check server logs in terminal
3. Verify all environment variables
4. Test API endpoints directly
5. Check network tab in browser dev tools

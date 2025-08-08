# 🚀 Job Board Deployment Guide

## Option 1: Vercel + Railway (Recommended)

### Step 1: Deploy Backend to Railway

1. **Sign up for Railway**: https://railway.app
2. **Connect your GitHub repository**
3. **Create new project** → Deploy from GitHub repo
4. **Set environment variables**:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-board
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=production
   PORT=5000
   ```

5. **Get your Railway URL** (e.g., `https://your-app.railway.app`)

### Step 2: Deploy Frontend to Vercel

1. **Sign up for Vercel**: https://vercel.com
2. **Import your GitHub repository**
3. **Configure build settings**:
   - Framework Preset: `Create React App`
   - Root Directory: `./`
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/build`

4. **Set environment variables**:
   ```
   REACT_APP_API_URL=https://your-app.railway.app
   ```

5. **Deploy!**

## Option 2: MongoDB Atlas Setup

### Step 1: Create MongoDB Atlas Database

1. **Sign up for MongoDB Atlas**: https://cloud.mongodb.com
2. **Create a new cluster** (free tier)
3. **Create database user** with password
4. **Get connection string**:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/job-board
   ```

### Step 2: Update Environment Variables

Replace `your-backend-url.railway.app` with your actual Railway URL in:
- `vercel.json`
- `client/.env.production` (create this file)

## Option 3: Full Stack on Railway

1. **Deploy to Railway** with both frontend and backend
2. **Set environment variables** as above
3. **Configure build commands**:
   - Backend: `npm install && npm run server`
   - Frontend: `cd client && npm install && npm run build`

## Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-board
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=production
PORT=5000
```

### Frontend (.env.production)
```
REACT_APP_API_URL=https://your-backend-url.railway.app
```

## Quick Deploy Commands

### Railway CLI
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

## Post-Deployment Checklist

- [ ] Test user registration
- [ ] Test job posting (employer account)
- [ ] Test job search and application
- [ ] Verify email functionality
- [ ] Check mobile responsiveness
- [ ] Test all API endpoints

## Troubleshooting

### Common Issues:
1. **CORS errors**: Ensure backend allows frontend domain
2. **API 404**: Check environment variables
3. **Database connection**: Verify MongoDB Atlas connection string
4. **Build failures**: Check Node.js version compatibility

### Support:
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs
- MongoDB Atlas: https://docs.atlas.mongodb.com

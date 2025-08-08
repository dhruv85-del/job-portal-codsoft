# 🌐 Netlify Deployment Guide

## 🚀 Deploy Your Job Board on Netlify

### 📋 **What You'll Deploy:**
- **Frontend**: Netlify (React app)
- **Backend**: Railway/Render (Node.js API)
- **Database**: MongoDB Atlas (free tier)

---

## **Step 1: Deploy Backend First**

### Option A: Railway (Recommended)
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Connect your repository
5. Set environment variables:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-board
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=production
   PORT=5000
   ```
6. Deploy and get your Railway URL (e.g., `https://your-app.railway.app`)

### Option B: Render
1. Go to https://render.com
2. Sign up with GitHub
3. Create new Web Service
4. Connect your repository
5. Set environment variables (same as above)
6. Deploy and get your Render URL

---

## **Step 2: Deploy Frontend on Netlify**

### Method 1: Deploy from GitHub (Recommended)

1. **Go to Netlify**: https://netlify.com
2. **Sign up/Login** with GitHub
3. **Click "New site from Git"**
4. **Choose GitHub** and authorize
5. **Select your repository**
6. **Configure build settings**:
   - **Base directory**: Leave empty (or `./`)
   - **Build command**: `cd client && npm install && npm run build`
   - **Publish directory**: `client/build`
7. **Click "Deploy site"**

### Method 2: Deploy from Local Files

1. **Build your project locally**:
   ```bash
   cd client
   npm install
   npm run build
   ```

2. **Go to Netlify**: https://netlify.com
3. **Drag and drop** the `client/build` folder to deploy

---

## **Step 3: Configure Environment Variables**

### In Netlify Dashboard:
1. Go to your site settings
2. Navigate to "Environment variables"
3. Add:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app
   ```

### Or create `client/.env.production`:
```
REACT_APP_API_URL=https://your-backend-url.railway.app
```

---

## **Step 4: Database Setup (MongoDB Atlas)**

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Create free account**
3. **Create new cluster** (free tier)
4. **Create database user** with password
5. **Get connection string**:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/job-board
   ```
6. **Add to backend environment variables**

---

## **Step 5: Test Your Deployment**

### ✅ **Checklist:**
- [ ] Frontend loads on Netlify URL
- [ ] Backend API responds correctly
- [ ] User registration works
- [ ] User login works
- [ ] Job posting works (employer account)
- [ ] Job search works
- [ ] Job application works
- [ ] Mobile responsive design works

---

## **🔧 Troubleshooting**

### **Common Issues:**

1. **Build Fails**
   - Check Node.js version (should be 16+)
   - Verify all dependencies are installed
   - Check build logs in Netlify

2. **API 404 Errors**
   - Verify `REACT_APP_API_URL` environment variable
   - Check backend is deployed and running
   - Test backend URL directly

3. **CORS Errors**
   - Backend needs to allow Netlify domain
   - Check backend CORS configuration

4. **Database Connection**
   - Verify MongoDB Atlas connection string
   - Check network access settings

### **Quick Fixes:**

```bash
# Test backend locally
curl https://your-backend-url.railway.app/api/health

# Test frontend build locally
cd client
npm run build
```

---

## **🎉 Success!**

Once deployed, your job board will be accessible at:
- **Frontend**: `https://your-site-name.netlify.app`
- **Backend**: `https://your-app.railway.app`

### **Features Available:**
- ✅ User registration and login
- ✅ Job posting (employer accounts)
- ✅ Job search and filtering
- ✅ Job applications
- ✅ User dashboard
- ✅ Profile management
- ✅ Mobile responsive design

---

## **📞 Support**

- **Netlify Docs**: https://docs.netlify.com
- **Railway Docs**: https://docs.railway.app
- **MongoDB Atlas**: https://docs.atlas.mongodb.com

**Your job board will be live and accessible worldwide!** 🌍

# 🚀 GitHub Deployment Guide

## Deploy Your Job Board Using GitHub

### 📋 **Deployment Options:**

1. **GitHub Pages** (Frontend only)
2. **GitHub + Railway** (Frontend + Backend)
3. **GitHub + Vercel** (Frontend + Backend)
4. **GitHub + Netlify** (Frontend + Backend)

---

## **Option 1: GitHub Pages (Frontend Only)**

### Step 1: Push to GitHub
1. **Initialize Git** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Job Board Platform"
   ```

2. **Create GitHub Repository**:
   - Go to https://github.com
   - Click "New repository"
   - Name it `job-board-platform`
   - Make it public
   - Don't initialize with README

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/job-board-platform.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll down to **Pages** section
4. Under **Source**, select **GitHub Actions**
5. The workflow will automatically deploy when you push to main

### Step 3: Configure Environment Variables
1. Go to repository **Settings** → **Secrets and variables** → **Actions**
2. Add repository secret:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app
   ```

---

## **Option 2: GitHub + Railway (Full Stack)**

### Step 1: Deploy Backend to Railway
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Set environment variables:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-board
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=production
   PORT=5000
   ```

### Step 2: Deploy Frontend to GitHub Pages
Follow Option 1 steps above

### Step 3: Update API URL
Update the environment variable with your Railway URL:
```
REACT_APP_API_URL=https://your-app.railway.app
```

---

## **Option 3: GitHub + Vercel (Full Stack)**

### Step 1: Deploy Backend to Railway
Same as Option 2

### Step 2: Deploy Frontend to Vercel
1. Go to https://vercel.com
2. Sign up with GitHub
3. Import your repository
4. Configure:
   - Framework: Create React App
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/build`
5. Set environment variable: `REACT_APP_API_URL=https://your-railway-app.railway.app`

---

## **Option 4: GitHub + Netlify (Full Stack)**

### Step 1: Deploy Backend to Railway
Same as Option 2

### Step 2: Deploy Frontend to Netlify
1. Go to https://netlify.com
2. Sign up with GitHub
3. Click "New site from Git"
4. Select your repository
5. Configure:
   - Build command: `cd client && npm install && npm run build`
   - Publish directory: `client/build`
6. Set environment variable: `REACT_APP_API_URL=https://your-railway-app.railway.app`

---

## **GitHub Actions Workflow**

The `.github/workflows/deploy.yml` file will automatically:
- Build your React app
- Deploy to GitHub Pages
- Run on every push to main branch

### Manual Deployment Commands:

```bash
# Initialize Git
git init
git add .
git commit -m "Initial commit - Job Board Platform"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/job-board-platform.git
git branch -M main
git push -u origin main

# Update and redeploy
git add .
git commit -m "Update job board"
git push
```

---

## **Database Setup (Required)**

### MongoDB Atlas:
1. Go to https://cloud.mongodb.com
2. Create free account
3. Create new cluster (free tier)
4. Create database user with password
5. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/job-board
   ```
6. Add to backend environment variables

---

## **Environment Variables**

### Backend (Railway):
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-board
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=production
PORT=5000
```

### Frontend (GitHub Secrets):
```
REACT_APP_API_URL=https://your-backend-url.railway.app
```

---

## **Your URLs After Deployment**

### Option 1 (GitHub Pages):
- **Frontend**: `https://YOUR_USERNAME.github.io/job-board-platform`
- **Backend**: `https://your-app.railway.app`

### Option 2-4 (Other Hosting):
- **Frontend**: `https://your-site-name.vercel.app` or `https://your-site-name.netlify.app`
- **Backend**: `https://your-app.railway.app`

---

## **Testing Your Deployment**

### ✅ **Checklist:**
- [ ] Frontend loads without errors
- [ ] Backend API responds correctly
- [ ] User registration works
- [ ] User login works
- [ ] Job posting works (employer account)
- [ ] Job search works
- [ ] Job application works
- [ ] Mobile responsive design works

---

## **Troubleshooting**

### Common Issues:
1. **Build Fails**: Check GitHub Actions logs
2. **API 404**: Verify environment variables
3. **CORS Errors**: Check backend CORS configuration
4. **Database Connection**: Verify MongoDB Atlas connection

### Support:
- **GitHub Pages**: https://docs.github.com/en/pages
- **GitHub Actions**: https://docs.github.com/en/actions
- **Railway**: https://docs.railway.app
- **MongoDB Atlas**: https://docs.atlas.mongodb.com

**Your job board will be live and accessible worldwide!** 🌍

# 🚀 Vercel Deployment Guide

This guide will walk you through deploying your Fantasy Football Analysis application to Vercel.

## 📋 Prerequisites

- [Vercel account](https://vercel.com/signup)
- [GitHub repository](https://github.com) with your code
- [MongoDB Atlas account](https://www.mongodb.com/atlas) (for production database)

## 🗄️ Step 1: Set Up MongoDB Atlas

### 1.1 Create MongoDB Atlas Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new project
3. Build a new cluster (free tier is fine for development)
4. Choose your preferred cloud provider and region

### 1.2 Configure Database Access
1. Go to "Database Access" in the left sidebar
2. Create a new database user with read/write permissions
3. Note down the username and password

### 1.3 Configure Network Access
1. Go to "Network Access" in the left sidebar
2. Add your IP address or use `0.0.0.0/0` for development (not recommended for production)

### 1.4 Get Connection String
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<username>`, `<password>`, and `<dbname>` with your actual values

## 📤 Step 2: Export Local Database

### 2.1 Run Export Script
```bash
# Make sure you're in the project root directory
cd /path/to/your/fantasy-football-analysis

# Run the export script
./export_mongodb.sh
```

### 2.2 Review Exported Files
The script will create:
- `mongodb_exports/` directory
- JSON files for each collection
- Import script for MongoDB Atlas
- Summary report

### 2.3 Import to MongoDB Atlas
1. Go to your MongoDB Atlas cluster
2. Click "Browse Collections"
3. Create a new database called `fantasy_football`
4. Use the import script or manually import the JSON files

## 🔧 Step 3: Deploy Backend to Vercel

### 3.1 Connect GitHub Repository
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your GitHub repository
4. Select the repository

### 3.2 Configure Backend Project
1. **Framework Preset**: Select "Other"
2. **Root Directory**: `backend`
3. **Build Command**: Leave empty (not needed for Node.js API)
4. **Output Directory**: Leave empty
5. **Install Command**: `npm install`

### 3.3 Set Environment Variables
Click "Environment Variables" and add:

```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fantasy_football?retryWrites=true&w=majority
DATA_API_URL=https://your-python-server.com
CORS_ORIGIN=https://your-frontend-domain.vercel.app
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=60000
HELMET_ENABLED=true
RATE_LIMIT_ENABLED=true
```

### 3.4 Deploy Backend
1. Click "Deploy"
2. Wait for deployment to complete
3. Note the deployment URL (e.g., `https://your-backend.vercel.app`)

## 🎨 Step 4: Deploy Frontend to Vercel

### 4.1 Create New Frontend Project
1. Go back to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import the same GitHub repository
4. Select the repository

### 4.2 Configure Frontend Project
1. **Framework Preset**: Select "Create React App"
2. **Root Directory**: `frontend`
3. **Build Command**: `npm run build`
4. **Output Directory**: `build`
5. **Install Command**: `npm install`

### 4.3 Set Environment Variables
Click "Environment Variables" and add:

```bash
REACT_APP_API_URL=https://your-backend-domain.vercel.app
REACT_APP_ENVIRONMENT=production
REACT_APP_VERSION=1.0.0
```

### 4.4 Deploy Frontend
1. Click "Deploy"
2. Wait for deployment to complete
3. Note the deployment URL (e.g., `https://your-frontend.vercel.app`)

## 🔄 Step 5: Update Configuration

### 5.1 Update Backend CORS
Go back to your backend project in Vercel and update the `CORS_ORIGIN` environment variable with your frontend URL.

### 5.2 Update Frontend API URL
Go back to your frontend project in Vercel and update the `REACT_APP_API_URL` environment variable with your backend URL.

### 5.3 Redeploy Both Projects
After updating environment variables, redeploy both projects to ensure the changes take effect.

## 🧪 Step 6: Test Deployment

### 6.1 Test Backend API
```bash
# Test health endpoint
curl https://your-backend.vercel.app/health

# Test players endpoint
curl https://your-backend.vercel.app/api/players
```

### 6.2 Test Frontend
1. Open your frontend URL in a browser
2. Navigate to the Players page
3. Verify that data is loading from your MongoDB Atlas database

## 📊 Step 7: Monitor and Maintain

### 7.1 Vercel Analytics
- Monitor performance in Vercel Dashboard
- Check function execution times
- Monitor API response times

### 7.2 MongoDB Atlas Monitoring
- Monitor database performance
- Check connection limits
- Monitor storage usage

### 7.3 Environment Variables
- Keep environment variables secure
- Use Vercel's built-in encryption
- Regularly rotate database passwords

## 🚨 Troubleshooting

### Common Issues

#### Backend Not Connecting to MongoDB
- Verify `MONGODB_URI` is correct
- Check MongoDB Atlas network access
- Ensure database user has correct permissions

#### Frontend Not Loading Data
- Verify `REACT_APP_API_URL` is correct
- Check browser console for CORS errors
- Ensure backend is deployed and accessible

#### Build Failures
- Check Node.js version compatibility
- Verify all dependencies are in `package.json`
- Check build logs for specific errors

### Debug Commands
```bash
# Check backend logs
vercel logs your-backend-project

# Check frontend logs
vercel logs your-frontend-project

# Test local build
cd backend && npm run build
cd frontend && npm run build
```

## 🔐 Security Considerations

### Environment Variables
- Never commit sensitive data to Git
- Use Vercel's encrypted environment variables
- Regularly rotate database credentials

### CORS Configuration
- Restrict CORS origins to your frontend domain
- Avoid using `*` for production
- Consider implementing API key authentication

### Rate Limiting
- Keep rate limits reasonable for your use case
- Monitor for abuse
- Consider implementing user authentication

## 📈 Performance Optimization

### Backend
- Use MongoDB indexes for frequently queried fields
- Implement caching where appropriate
- Monitor API response times

### Frontend
- Optimize bundle size
- Implement lazy loading for routes
- Use React.memo for expensive components

## 🎯 Next Steps

After successful deployment:

1. **Set up custom domains** (optional)
2. **Configure monitoring and alerts**
3. **Set up CI/CD pipelines**
4. **Implement user authentication**
5. **Add analytics and tracking**
6. **Set up backup and recovery procedures**

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Fastify Documentation](https://www.fastify.io/docs/)
- [React Documentation](https://reactjs.org/docs/)

---

**Happy Deploying! 🚀**

If you encounter any issues, check the Vercel deployment logs and refer to the troubleshooting section above.

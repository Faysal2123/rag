# 🚀 Deployment Guide

This guide will help you deploy the AI Document Search Application to production.

## 📋 Prerequisites

- GitHub account
- Vercel account (for frontend)
- Render account (for backend)
- Weaviate Cloud Services account (for vector database)
- OpenAI API key

## 🎯 Deployment Options

### Option 1: Full Cloud Deployment (Recommended)

#### 1. Deploy Weaviate (Vector Database)

1. **Sign up for Weaviate Cloud Services:**
   - Visit [https://console.weaviate.cloud/](https://console.weaviate.cloud/)
   - Create a new account
   - Create a new cluster

2. **Get your Weaviate credentials:**
   - Note down your cluster URL
   - Note down your API key (if required)

#### 2. Deploy Backend to Render

1. **Sign up for Render:**
   - Visit [https://render.com/](https://render.com/)
   - Create a new account

2. **Create a new Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure the service:

   **Basic Settings:**
   - **Name:** `ai-document-search-backend`
   - **Environment:** `Node`
   - **Region:** Choose closest to your users
   - **Branch:** `main`

   **Build & Deploy:**
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm run start:enhanced`

   **Environment Variables:**
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   WEAVIATE_HOST=your_weaviate_cluster_url
   PORT=10000
   ```

3. **Deploy:**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note down your service URL (e.g., `https://your-app.onrender.com`)

#### 3. Deploy Frontend to Vercel

1. **Sign up for Vercel:**
   - Visit [https://vercel.com/](https://vercel.com/)
   - Create a new account

2. **Import your repository:**
   - Click "New Project"
   - Import your GitHub repository
   - Configure the project:

   **Framework Preset:** `Next.js`
   **Root Directory:** `frontend`
   **Build Command:** `npm run build`
   **Output Directory:** `.next`

3. **Environment Variables:**
   - Go to Project Settings → Environment Variables
   - Add: `NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com`

4. **Deploy:**
   - Click "Deploy"
   - Wait for deployment to complete
   - Your app will be available at `https://your-app.vercel.app`

### Option 2: Self-Hosted Deployment

#### 1. Deploy Weaviate with Docker

```bash
# On your server
docker run -d \
  --name weaviate \
  -p 8080:8080 \
  -e QUERY_DEFAULTS_LIMIT=25 \
  -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
  -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
  -e DEFAULT_VECTORIZER_MODULE='none' \
  -e ENABLE_MODULES='' \
  -e CLUSTER_HOSTNAME='node1' \
  semitechnologies/weaviate:1.22.4
```

#### 2. Deploy Backend

```bash
# On your server
cd backend
npm install
npm run start:enhanced
```

#### 3. Deploy Frontend

```bash
# On your server
cd frontend
npm install
npm run build
npm start
```

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
PORT=8080
OPENAI_API_KEY=your_openai_api_key_here
WEAVIATE_HOST=your_weaviate_host
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

### Production Considerations

1. **Security:**
   - Use HTTPS in production
   - Set up proper CORS configuration
   - Use environment variables for sensitive data

2. **Performance:**
   - Enable compression
   - Use CDN for static assets
   - Optimize database queries

3. **Monitoring:**
   - Set up logging
   - Monitor API usage
   - Track error rates

## 🌐 Domain Configuration

### Custom Domain (Optional)

1. **Vercel (Frontend):**
   - Go to Project Settings → Domains
   - Add your custom domain
   - Configure DNS records

2. **Render (Backend):**
   - Go to your service settings
   - Add custom domain
   - Configure DNS records

## 📊 Monitoring & Analytics

### Vercel Analytics
- Enable Vercel Analytics in your project
- Track page views and performance

### Render Monitoring
- Monitor your backend service
- Set up alerts for downtime

### Application Monitoring
- Add error tracking (e.g., Sentry)
- Monitor API response times
- Track user feedback

## 🔄 Continuous Deployment

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          working-directory: ./frontend
```

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors:**
   - Check CORS configuration in backend
   - Verify frontend URL is allowed

2. **Weaviate Connection Issues:**
   - Verify Weaviate URL and credentials
   - Check network connectivity

3. **OpenAI API Errors:**
   - Verify API key is correct
   - Check API quota and billing

4. **Build Failures:**
   - Check Node.js version compatibility
   - Verify all dependencies are installed

### Debug Mode

Enable debug logging:

```env
DEBUG=true
NODE_ENV=development
```

## 📈 Scaling

### Horizontal Scaling

1. **Backend:**
   - Use load balancers
   - Deploy multiple instances
   - Use Redis for session storage

2. **Weaviate:**
   - Use Weaviate Cloud Services for managed scaling
   - Configure proper resource limits

3. **Frontend:**
   - Vercel handles scaling automatically
   - Use CDN for global distribution

### Performance Optimization

1. **Database:**
   - Optimize vector search queries
   - Use proper indexing
   - Implement caching

2. **API:**
   - Implement rate limiting
   - Use response caching
   - Optimize payload sizes

## 🔒 Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables configured
- [ ] CORS properly configured
- [ ] Input validation implemented
- [ ] Rate limiting enabled
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Monitoring set up

## 📞 Support

For deployment issues:
1. Check the troubleshooting section
2. Review service provider documentation
3. Check application logs
4. Contact support if needed

---

**Happy Deploying! 🚀**

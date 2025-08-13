# Netlify Deployment Guide

## Configuration Files

### 1. `public/_redirects`
```
/*    /index.html   200
```
This tells Netlify to serve `index.html` for all routes, enabling Angular's client-side routing.

**✅ Automatically copied to dist folder during build**

### 2. `netlify.toml`
```toml
[build]
  publish = "dist/horizon-world"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

## Deployment Steps

### Option 1: Git-based Deployment
1. Push your code to GitHub/GitLab
2. Connect your repository to Netlify
3. Set build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist/horizon-world`
4. Deploy!

### Option 2: Manual Deployment
1. Build the project locally:
   ```bash
   npm run build
   ```
2. Upload the `dist/horizon-world` folder to Netlify
3. Ensure the `_redirects` file is in the root of your upload

### Option 3: Netlify CLI
1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```
2. Build the project:
   ```bash
   npm run build
   ```
3. Deploy:
   ```bash
   netlify deploy --prod --dir=dist/horizon-world
   ```

## Environment Variables

If you need to set environment variables for your API endpoints:

1. Go to your Netlify dashboard
2. Navigate to Site settings > Environment variables
3. Add variables like:
   - `API_URL`: Your backend API URL
   - `ENVIRONMENT`: `production`

## Important Notes

- The `_redirects` file is crucial for Angular routing
- The `netlify.toml` file provides additional configuration
- Make sure your backend API is accessible from Netlify
- Consider using environment variables for API URLs

## Troubleshooting

### Common Issues:
1. **404 on refresh:** Ensure `_redirects` file is present
2. **Build fails:** Check Node.js version (set to 18 in config)
3. **API calls fail:** Verify CORS settings on your backend
4. **Routing issues:** Ensure `_redirects` file is in the correct location

### Build Commands:
```bash
# Install dependencies
npm install

# Build for production
npm run build

# Build for production (explicit)
npm run build:prod

# Verify build output
npm run verify-build

# Test build locally
npm run serve
``` 
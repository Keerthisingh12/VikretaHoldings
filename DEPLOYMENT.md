# Vikreta Website Deployment Guide

## Prerequisites
- Node.js 18+ installed on your system
- Git installed
- PostgreSQL database (optional, can use in-memory storage initially)

## Step 1: Download Project from Replit

1. **Export as ZIP**: In your Replit project, click the three dots menu → "Download as zip"
2. **Extract**: Unzip the downloaded file to your desired directory

## Step 2: Local Setup

```bash
# Navigate to project directory
cd vikreta-website

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will run on `http://localhost:5000`

## Step 3: Database Setup (Optional)

### Option A: Continue with In-Memory Storage
- No setup required
- Data resets on server restart
- Good for testing and development

### Option B: PostgreSQL Database
```bash
# Install PostgreSQL locally or use cloud provider
# Create a new database named 'vikreta'

# Set environment variables
export DATABASE_URL="postgresql://username:password@localhost:5432/vikreta"

# Run database migrations
npx drizzle-kit push:pg
```

## Step 4: Production Environment Variables

Create a `.env` file in the project root:
```
NODE_ENV=production
PORT=5000
JWT_SECRET=your-super-secure-jwt-secret-here
DATABASE_URL=your-database-url-here
```

## Step 5: Deployment Options

### Option A: Digital Ocean App Platform
1. Create account on DigitalOcean
2. Go to App Platform → Create App
3. Connect your Git repository
4. Configure build settings:
   - Build Command: `npm run build`
   - Run Command: `npm start`
5. Add environment variables in settings
6. Deploy

### Option B: Railway
1. Create account on Railway.app
2. Create new project → Deploy from GitHub
3. Add environment variables
4. Railway automatically detects Node.js and deploys

### Option C: Heroku
1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create vikreta-website`
4. Set environment variables: `heroku config:set NODE_ENV=production`
5. Deploy: `git push heroku main`

### Option D: VPS (Ubuntu/CentOS)
```bash
# Install Node.js and PM2
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g pm2

# Upload project files
scp -r vikreta-website/ user@your-server:/home/user/

# On server
cd /home/user/vikreta-website
npm install --production
pm2 start npm --name "vikreta" -- start
pm2 startup
pm2 save

# Setup Nginx reverse proxy
sudo nginx -s reload
```

## Step 6: Domain Setup

1. Purchase domain from provider (Namecheap, GoDaddy, etc.)
2. Point domain to your server IP
3. Setup SSL certificate:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

## Step 7: Admin Access

- Login URL: `https://yourdomain.com/admin`
- Default credentials: `admin` / `admin123`
- **Important**: Change admin password in production by updating `server/storage.ts`

## Production Checklist

- [ ] Change default admin credentials
- [ ] Set secure JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Setup database backups
- [ ] Configure monitoring
- [ ] Test all functionality
- [ ] Setup error logging

## File Structure
```
vikreta-website/
├── client/          # React frontend
├── server/          # Express backend  
├── shared/          # Shared types
├── package.json     # Dependencies
└── vite.config.ts   # Build configuration
```

## Support

For technical issues, check the application logs:
```bash
# If using PM2
pm2 logs vikreta

# If using direct node
npm run dev
```
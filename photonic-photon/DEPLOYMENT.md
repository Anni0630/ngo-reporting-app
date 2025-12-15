# Deployment Guide for NGO Reporting App

This guide will help you deploy your application to **Render.com**, which offers a free tier for hosting web services and databases.

## Prerequisites
1.  **GitHub Account**: You need to push this code to a GitHub repository.
2.  **Render Account**: Sign up at [render.com](https://render.com).

## Step 1: Push to GitHub
1.  Create a new repository on GitHub (e.g., `ngo-reporting-app`).
2.  Run the following commands in your VS Code terminal to push your code:
    ```bash
    git add .
    git commit -m "Initial commit - Ready for deployment"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/ngo-reporting-app.git
    git push -u origin main
    ```

## Step 2: Create Database on Render
1.  Click **New +** -> **PostgreSQL**.
2.  Name: `ngo-db` (or similar).
3.  Region: Choose one close to you (e.g., Singapore or Frankfurt).
4.  Plan: **Free**.
5.  Click **Create Database**.
6.  **IMPORTANT**: Copy the **Internal DB URL** (starts with `postgres://...`) and save it. You will need it for the backend.

## Step 3: Deploy Backend (Flask)
1.  Click **New +** -> **Web Service**.
2.  Connect your GitHub repository.
3.  **Root Directory**: `backend`.
4.  **Runtime**: Python 3.
5.  **Build Command**: `pip install -r requirements.txt`.
6.  **Start Command**: `gunicorn app:app`.
7.  **Environment Variables** (Advanced):
    *   Key: `DATABASE_URL`
    *   Value: Paste the **Internal DB URL** you copied from the database step.
8.  Plan: **Free**.
9.  Click **Create Web Service**.
10. Wait for it to deploy. Copy the **Service URL** (e.g., `https://ngo-backend.onrender.com`).

## Step 4: Deploy Frontend (React)
1.  Click **New +** -> **Static Site**.
2.  Connect your GitHub repository.
3.  **Root Directory**: `frontend`.
4.  **Build Command**: `npm install && npm run build`.
5.  **Publish Directory**: `dist`.
6.  **Environment Variables**:
    *   Key: `VITE_API_BASE_URL`
    *   Value: The **Backend Service URL** from Step 3 (no trailing slash, e.g., `https://ngo-backend.onrender.com`).
7.  Plan: **Free**.
8.  Click **Create Static Site**.

## Step 5: Done!
Visit your Frontend URL. It should now be live and connected to your database!

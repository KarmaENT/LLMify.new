# Production Deployment Guide for LLMify Platform

This guide provides a comprehensive, step-by-step tutorial for deploying the LLMify web application to a production environment.

## Table of Contents
1.  [Introduction](#1-introduction)
2.  [Prerequisites](#2-prerequisites)
3.  [Project Setup for Deployment](#3-project-setup-for-deployment)
4.  [Local Development & Verification](#4-local-development--verification)
5.  [Deployment to Vercel (Recommended)](#5-deployment-to-vercel-recommended)
6.  [Deployment to Netlify (Alternative)](#6-deployment-to-netlify-alternative)
7.  [Conclusion](#7-conclusion)

---

### 1. Introduction

The LLMify platform is a modern React application built with TypeScript and styled with Tailwind CSS. It uses Vite as a build tool to bundle assets for production. The "backend" consists of direct, client-side calls to the Google Gemini API.

This guide will walk you through setting up the project, managing your API key securely, and deploying the final static assets to a world-class hosting provider.

### 2. Prerequisites

Before you begin, ensure you have the following installed and configured:

-   **Node.js and npm**: Required to install project dependencies and run build scripts. Download from [nodejs.org](https://nodejs.org/).
-   **Git**: Required for version control and deploying via a Git-based workflow. Download from [git-scm.com](https://git-scm.com/).
-   **A Git Hosting Account**: A GitHub, GitLab, or Bitbucket account to host your project repository.
-   **Google Gemini API Key**: A valid API key is essential for the application to function.
    -   Go to [Google AI Studio](https://aistudio.google.com/).
    -   Click on "**Get API key**" and then "**Create API key in new project**".
    -   Copy the generated key and store it securely.

### 3. Project Setup for Deployment

The project is structured with a Vite build system to prepare it for production. All source code resides in the `src/` directory.

-   `package.json`: Defines all dependencies and scripts.
-   `vite.config.ts`: Configures the build process. It's set up to inject your Gemini API key from an environment variable into the app code at build time. This is a secure method that prevents your key from being exposed in your source code repository.
-   `dist/` directory (after build): This folder will contain the final, optimized static files (HTML, CSS, JS) ready for deployment.

### 4. Local Development & Verification

Before deploying, it's crucial to verify that the application runs correctly on your local machine.

**Step 1: Create an Environment File**

At the root of the project, create a new file named `.env`. This file will store your secret API key for local development and will be ignored by Git.

**Step 2: Add Your API Key**

Open the `.env` file and add your Gemini API key in the following format:

```
API_KEY=YOUR_SECRET_GEMINI_API_KEY_HERE
```

**Step 3: Install Dependencies**

Open your terminal in the project root and run the following command:

```bash
npm install
```

**Step 4: Run the Development Server**

Start the local Vite development server:

```bash
npm run dev
```

Your terminal will display a local URL (usually `http://localhost:5173`). Open this URL in your browser. The application should load and be fully functional, making successful calls to the Gemini API.

### 5. Deployment to Vercel (Recommended)

Vercel is a platform designed for deploying modern frontend applications. Its Git-based workflow makes deployment seamless.

**Step 1: Push to a Git Repository**

Initialize a Git repository if you haven't already, commit your files, and push them to your GitHub (or similar) account.

```bash
git init
git add .
git commit -m "Initial commit for LLMify"
# Link to your remote repository and push
git remote add origin YOUR_GIT_REPOSITORY_URL
git push -u origin main
```

**Step 2: Create a Vercel Project**

1.  Sign up or log in to [vercel.com](https://vercel.com).
2.  From your dashboard, click "**Add New...**" > "**Project**".
3.  Import the Git repository you just pushed.
4.  Vercel will automatically detect that you are using **Vite** and configure the build settings correctly. They should be:
    -   **Build Command**: `vite build` or `npm run build`
    -   **Output Directory**: `dist`
    -   **Install Command**: `npm install`

**Step 3: Configure the Environment Variable**

This is the most critical step for production deployment.

1.  In the Vercel project configuration screen, expand the "**Environment Variables**" section.
2.  Add a new variable:
    -   **Name**: `API_KEY`
    -   **Value**: Paste your secret Gemini API key here.
3.  Ensure the variable is set for the "Production" environment (and "Preview" / "Development" if desired).
4.  Click "**Add**".

**Step 4: Deploy**

Click the "**Deploy**" button. Vercel will pull your code, run the `npm install` and `npm run build` commands (injecting your API key in the process), and deploy the resulting `dist` directory to its global network.

Once finished, you will receive a public URL for your live, production-ready LLMify application.

### 6. Deployment to Netlify (Alternative)

The process for Netlify is very similar to Vercel.

1.  **Push your code** to a Git repository (Step 1 from the Vercel guide).
2.  **Sign up or log in** to [netlify.com](https://www.netlify.com/).
3.  From your team dashboard, click "**Add new site**" > "**Import an existing project**".
4.  **Connect to your Git provider** and select your repository.
5.  **Configure build settings**:
    -   **Build command**: `npm run build`
    -   **Publish directory**: `dist`
6.  **Configure the Environment Variable**:
    -   Before deploying, click "**Show advanced**" > "**New variable**".
    -   **Key**: `API_KEY`
    -   **Value**: Paste your secret Gemini API key here.
7.  **Deploy**: Click "**Deploy site**". Netlify will perform the build and deploy your application.

### 7. Conclusion

By following this guide, you have successfully deployed the LLMify platform to a robust, scalable, and secure production environment. The use of a build system and environment variables ensures that your API keys are kept safe while providing a seamless development and deployment experience.
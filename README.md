# FutureMe — Meet the version of you who already made it

FutureMe is a premium, AI-powered personal reflection platform built during Nitish's Founder Labs. Users input details about their current life, goals, struggles, and dreams. Using the Google Gemini API, the application compiles these data points into a powerful message from their future self, tailored to their desired tone. The application also supports an interactive, dynamic chat link to follow up and seek advice directly from their simulated future self.

---

## Folder Structure

```text
futureme/
  frontend/
    index.html     # App skeleton and layout structure
    style.css      # Premium dark glassmorphism styling
    script.js      # Form submissions, clipboard copies, and chat controller
  backend/
    server.js      # Express server and Gemini SDK router
    package.json   # Backend dependencies and startup scripts
    .env.example   # Environment key definitions
  README.md        # Startup documentation (this file)
```

---

## Setup & Running the Application

### 1. Install Backend Dependencies

Navigate to the `backend` folder and run the installer:

```bash
cd backend
npm install
```

### 2. Configure Gemini API Key

1. Copy the `.env.example` file to a new file named `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and configure your Google Gemini API Key:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

### 3. Run the Server

Start the development server with auto-reloading enabled (using Nodemon):

```bash
npm run dev
```

Alternatively, run in standard production mode:

```bash
npm start
```

Once running, you will see a console message confirming the port:
```text
==================================================
 FutureMe Backend Server is running on port 5000
 Access the app at: http://localhost:5000
==================================================
```

### 4. Access the Frontend

Open your browser and navigate to:
👉 **[http://localhost:5000](http://localhost:5000)**

*Note: The Express server is set up to automatically serve the frontend directory static files at this address, so you do not need to launch a separate web server or run separate files.*

---

## API Endpoints

### 1. Generate Reflection State
`POST /api/generate-futureme`
* Generates the FutureMe profile packet.
* **Request Body**:
  ```json
  {
    "name": "Nitish",
    "age": "23",
    "goal": "Build a successful AI startup",
    "struggle": "Lack of consistency",
    "oneYearVision": "Running a profitable AI company",
    "tone": "Brutally Honest"
  }
  ```
* **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "message": "...",
      "futureIdentity": "...",
      "nextMoves": ["...", "...", "..."],
      "habit": "...",
      "warning": "...",
      "mantra": "..."
    }
  }
  ```

### 2. Chat with Future Self
`POST /api/chat-futureme`
* Handles conversation streams with the generated future self.
* **Request Body**:
  ```json
  {
    "userProfile": {
      "name": "Nitish",
      "age": "23",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    },
    "chatHistory": [
      { "role": "user", "message": "Will I actually make it?" },
      { "role": "futureme", "message": "Only if your daily actions stop negotiating..." }
    ],
    "question": "What should I focus on this week?"
  }
  ```
* **Response Body**:
  ```json
  {
    "success": true,
    "reply": "..."
  }
  ```

---

## Netlify Deployment Guide

The project is pre-configured to be deployed as a single, unified site on **Netlify** using **Netlify Functions** to run the Node/Express backend routes.

### Method A: Git Integration (One-Click Auto-Deploy)
1. Initialize a Git repository in the root directory:
   ```bash
   git init
   git add .
   git commit -m "Initialize FutureMe App"
   ```
2. Create a new repository on GitHub/GitLab and push your code there.
3. Log in to **[Netlify App](https://app.netlify.com)**, click **"Add new site"** and select **"Import an existing project"**.
4. Choose your Git provider and select your repository.
5. Netlify will automatically detect the `netlify.toml` file in the root and apply the build configuration:
   - **Base directory**: `backend`
   - **Build command**: *Leave empty*
   - **Publish directory**: `../frontend`
6. Click **Deploy**.
7. In the Netlify Dashboard, navigate to **Site configuration > Environment variables**, click **Add variable**, and add:
   - `GEMINI_API_KEY` = `your_actual_gemini_api_key_here`

### Method B: Netlify CLI Deploy
1. Install Netlify CLI globally:
   ```bash
   npm install -g netlify-cli
   ```
2. Log in to Netlify:
   ```bash
   netlify login
   ```
3. Initialize the project config:
   ```bash
   netlify init
   ```
4. Deploy to production:
   ```bash
   netlify deploy --prod
   ```
5. Configure the `GEMINI_API_KEY` environment variable in your Netlify site dashboard.

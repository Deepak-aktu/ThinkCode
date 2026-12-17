# ThinkCode

ThinkCode is a coding practice and interview preparation platform. It combines a problem-solving workspace with progress tracking, contests, interview practice, and learning tools.

## What you can do

- Create an account, sign in with email and password, or use Google and GitHub OAuth.
- Browse coding problems, run code, submit solutions, and review submission history.
- Track solved problems, view a leaderboard, and explore company-tagged problems.
- Practice interviews with AI chat and feedback.
- Use the data-structure and algorithm visualizer and ask the AI assistant questions.
- View solution videos and manage problems and videos through the admin pages.
- Manage a profile, including a profile picture, and recover a forgotten password.

Some features depend on external services and credentials described below.

## Project layout

```text
ThinkCode/
|-- backend/       Express API, MongoDB models, authentication, and integrations
|   `-- src/
|       |-- config/       Database, Redis, and OAuth configuration
|       |-- controllers/  Request handling and application logic
|       |-- middleware/   User and admin authorization
|       |-- models/       Mongoose data models
|       |-- routes/       API route definitions
|       `-- utils/        Validation, email, and code execution helpers
`-- frontend/      React single-page app built with Vite
    `-- src/
        |-- components/   Shared UI and feature components
        |-- pages/        Route-level screens
        `-- utils/        API client and frontend helpers
```

## Technology

- Frontend: React 19, Vite, React Router, Redux Toolkit, Material UI, Tailwind CSS
- Backend: Node.js, Express 5, MongoDB with Mongoose
- Integrations: Redis, Judge0 via RapidAPI, Google Gemini, Cloudinary, SMTP, Google OAuth, and GitHub OAuth

## Requirements

- Node.js and npm
- A MongoDB connection string
- Credentials for any external features you want to use (see configuration)

The project does not currently define a backend `start` or `dev` npm script. Start the API entry point directly with Node as shown below.

## Run locally

1. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create `backend/.env` and provide the variables in the configuration section. At minimum, set `PORT`, `DB_CONNECT_STRING`, `JWT_KEY`, and `SESSION_SECRET`.

3. Start the API from the `backend` directory:

   ```bash
   node src/index.js
   ```

   The API listens on the port in `PORT`. The frontend's default API URL is `http://localhost:3000`, so use `PORT=3000` for the default local setup.

4. In another terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Open the local URL printed by Vite (normally `http://localhost:5173`). The backend CORS configuration currently allows this origin.

To point the frontend at a different API URL, set `VITE_API_URL` in a local frontend environment file, for example `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Vite exposes `VITE_*` values to the browser. Do not put private credentials in frontend environment variables.

## Configuration

Create `backend/.env` locally. Never commit real credentials; `backend/.env` is ignored by Git. The app reads these backend variables:

| Variable | Used for |
| --- | --- |
| `PORT` | Port used by the Express API |
| `DB_CONNECT_STRING` | MongoDB connection string |
| `JWT_KEY` | Signing and verifying authentication tokens |
| `SESSION_SECRET` | Express session signing secret |
| `REDIS_PASS` | Password for the configured Redis service |
| `JUDGE0_KEY` | RapidAPI key used for Judge0 code execution |
| `GEMINI_KEY` | Google Gemini features, including AI chat and interview practice |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub sign-in |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Video and profile image uploads |
| `SMTP_SERVICE`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `FROM_NAME` | Email delivery, including password recovery |
| `NODE_ENV` | Set to `production` to enable secure session and auth cookies |

The Redis connection host and port are currently defined in `backend/src/config/redis.js`; `REDIS_PASS` supplies its password. OAuth callback paths are `/user/auth/google/callback` and `/user/auth/github/callback`. Register callback URLs that point to your backend's public base URL. The current OAuth failure redirects and CORS origin are set to the local frontend URL in `backend/src/routes/userAuth.js` and `backend/src/index.js`.

Only configure services you intend to use, but MongoDB and the session/JWT secrets are needed for the API's normal startup and authentication. Features such as code execution, OAuth, AI, uploads, and email require their corresponding credentials.

## API overview

All routes are mounted by `backend/src/index.js`:

| Prefix | Purpose |
| --- | --- |
| `/user` | Registration, login/logout, OAuth, profile, and password recovery |
| `/problem` | Problem management, problem lists, likes, submissions, and leaderboard |
| `/submission` | Run code and submit solutions |
| `/ai` | AI doubt-solving chat |
| `/video` | Admin video upload metadata and deletion |
| `/profile` | Profile picture upload and deletion |
| `/api/interviews` | Interview practice, chat, and feedback |

Most learning and account routes require authentication. Problem and video administration routes require an admin account.

## Useful commands

From `frontend/`:

```bash
npm run dev       # Start the Vite development server
npm run build     # Build the production frontend into dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

The backend currently has no test, lint, or start script defined in `backend/package.json`.

## Notes for contributors

- Keep secrets in ignored local environment files; commit only placeholders or documentation.
- Frontend routing is defined in `frontend/src/App.jsx`.
- The API client and its default API URL are in `frontend/src/utils/axiosClient.js`.
- API routes are in `backend/src/routes/`; handlers and domain logic are in `backend/src/controllers/`.
- The browser API client sends cookies (`withCredentials: true`), so local API CORS must allow the frontend origin and credentials.

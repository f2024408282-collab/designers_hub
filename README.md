# DesignDrop 👗✨ — Elite Fashion Designer Social Portfolio, Boutique & B2B Atelier

DesignDrop is a high-fashion digital atelier bridging social portfolios (lookbooks), boutique retail (e-commerce catalog, direct orders), and full-scale industrial manufacturing (bespoke B2B suits ordering) in a highly unified full-stack ecosystem.

Built with a high-performance **FastAPI (Python)** backend and an interactive multi-page **Vanilla HTML/CSS/JS** frontend, this registry is optimized for both desktop viewports and lightning-fast API responses.

---

## 🚀 1. Local Development Setup

To configure the application locally, clone this project and split your operations into Backend and Frontend components:

### A. Backend Setup (FastAPI)
1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Initialize a Python virtual environment (venv):**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - **On macOS/Linux:**
     ```bash
     source venv/bin/activate
     ```
   - **On Windows:**
     ```bash
     venv\Scripts\activate
     ```

4. **Install all system dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Start the local uvicorn development server:**
   ```bash
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```
   *Your backend API will now be running at `http://localhost:8000` with automated OpenAPI swagger documentation at `http://localhost:8000/docs`.*

---

## 🗄️ 2. Supabase Database Setup Steps

DesignDrop uses **Supabase PostgreSQL** for robust transactional state-handling:

1. **Create a Supabase Account:**
   Go to [Supabase](https://supabase.com) and create a free account.
2. **Launch a Project:**
   Click **New Project**, select your nearest database region, pick a strong database password, and create the project.
3. **Fetch Connection string:**
   Navigate to **Project Settings** -> **Database**. Under **Connection Connection String**, copy the **URI** connection string. Make sure to replace `[YOUR-PASSWORD]` with the actual database master password you selected.
4. **Retrieve Auth Credentials:**
   Under **Project Settings** -> **API**, grab your `Project URL` and `anon public API key`.
5. **Compile Tables:**
   When you boot up the FastAPI server (`uvicorn main:app`), SQLAlchemy will connect using your `DATABASE_URL` and auto-initialize all 8 required database tables. No manual SQL scripts are required!

---

## ⚙️ 3. Environment Variable Configuration

Create a `.env` file inside the `backend` folder containing the following production and secret keys. Do NOT publish this file to public git repositories:

```env
# backend/.env - Configured Keys
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require
SECRET_KEY=b33fd1aa6fcd21bf209a823ed689cf9acddcf106b0f0a2ca7f63b6bc8a8d11ef
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-supabase-public-anon-key
```

---

## 💻 4. Running Frontend Locally

Because the frontend is a zero-compile multipage static application, it can be run instantly:

1. **Using VS Code Live Server (Recommended):**
   - Install the **Live Server** extension in VS Code.
   - Open the `/frontend` directory.
   - Click the **Go Live** button in your VS Code status bar (or right-click `index.html` -> `Open with Live Server`).
   - The frontend will launch at `http://127.0.0.1:5500`.

2. **Using Python (Alternate Single Command):**
   - Navigate to `/frontend` in terminal.
   - Start a simple HTTP server:
     ```bash
     python -m http.server 3000
     ```
   - Access the site at `http://localhost:3000`.

---

## 🌐 5. Cloud Deployment Steps

### A. Render Deployment (FastAPI Backend)
1. Commit your files to a GitHub repository.
2. Go to [Render](https://render.com) and login.
3. Click **New** -> **Web Service**.
4. Connect your GitHub repository.
5. Apply the following settings:
   - **Environment:** `Python`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Click **Advanced** and copy all variables specified in `.env.example` as Render environment variables.
7. Click **Deploy**.

### B. Vercel Deployment (Static Frontend)
1. Go to [Vercel](https://vercel.com) and login.
2. Click **Add New** -> **Project**.
3. Import your repository.
4. Set the **Root Directory** component to `frontend` so it builds the static HTML site directory rather than the root directory.
5. Leave the framework preset as **Other** (since it's simple static HTML).
6. Click **Deploy**.
7. Once deployed, change the `const BASE_URL` variable at the top of your frontend html files' `<script>` tags to point to your new live Render URL for one-line production setups!

---

## 📖 6. API Endpoint Reference Table

| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new user account (Client/Designer) | No |
| **POST** | `/api/auth/login` | Trade raw email/pwd credentials for static JWT Bearer Token | No |
| **GET** | `/api/auth/me` | Fetch active profile metadata, role parameters, and metrics | Yes |
| **POST** | `/api/auth/superuser` | Promotion script for first-user database system administrator | No |
| **GET** | `/api/users` | Admin-only browse directory of all system participants | Yes (Admin) |
| **GET** | `/api/users/{id}` | Look up public details of other registered designers | Yes |
| **PUT** | `/api/users/{id}` | Edit self name, email credentials, or moderate user roles | Yes |
| **DELETE** | `/api/users/{id}` | Permanently purge designer accounts | Yes (Self/Admin) |
| **POST** | `/api/posts` | Upload new garments lookbook page to active lookbook board | Yes (Paid Member) |
| **GET** | `/api/posts` | Publicly query lookbook posts sorted with reverse-chronological date | No |
| **GET** | `/api/posts/{id}` | Inspect high-res detail page and review comments of lookbook | No |
| **DELETE** | `/api/posts/{id}` | Destroy lookbook image | Yes (Self/Admin) |
| **POST** | `/api/posts/{id}/like` | Toggle starred bookmark like increments on designer works | Yes |
| **POST** | `/api/posts/{id}/comment` | Upload design review critique comment feedback | Yes |
| **POST** | `/api/products` | Publish an apparel item in the boutique store | Yes (Paid Member) |
| **GET** | `/api/products` | Query products directory with an optional category tag filter | No |
| **GET** | `/api/products/{id}` | Fetch garment stock levels, sizes, and pricing configurations | No |
| **PUT** | `/api/products/{id}` | Modify title, pricing tag, or inventory numbers of standard items | Yes (Self/Admin) |
| **DELETE** | `/api/products/{id}` | Permanently remove boutique items | Yes (Self/Admin) |
| **POST** | `/api/products/{id}/buy` | Simulate client checkout and capture/deduct stock levels | Yes |
| **POST** | `/api/b2b` | Launch bespoke bulk corporate suit fabrication orders (min 10) | Yes |
| **GET** | `/api/b2b` | Browse list of B2B production items, auto-scoped by role | Yes |
| **GET** | `/api/b2b/{id}` | Fetch specific corporate suit details, color codes, custom crests | Yes |
| **PUT** | `/api/b2b/{id}/status` | Transition apparel assembly step: pending → in-production → delivered | Yes (Admin) |
| **POST** | `/api/memberships/activate` | Premium billing payment checkout simulator, starts Pro license | Yes |
| **GET** | `/api/memberships/status` | Read subscription expiration deadlines and check active status | Yes |
| **GET** | `/api/memberships/admin/all` | Admin audit of overall billing configurations, transactions logs | Yes (Admin) |
| **GET** | `/api/search/posts` | Search lookbook captions and interest tags case-insensitively | No |
| **GET** | `/api/search/products`| Search and filter catalog items by text query and category | No |

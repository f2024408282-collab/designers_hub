# DesignDrop — Viva Preparation & System Architectural Guide

This technical briefing document prepares you for standard viva/jury reviews and DevOps deep-dives regarding **DesignDrop**.

---

### Q1. What problem does your project solve?
The luxury fashion sector faces a significant fragmentation between high-fashion visual lookbook showcases (like Instagram/Pinterest), casual boutique e-commerce stores (like Shopify), and industrial, high-volume bespoke manufacturing clients (corporate uniforms, wholesale suits). 

**DesignDrop** bridges this gap by offering a unified, high-security ecosystem where:
- **Designers** can upload secure lookbook portfolios, network with peers, buy memberships to elevate their platform rating, and list boutique items for sale.
- **Direct Consumers** can discover, like, comment on, and purchase high-end tailored garments directly.
- **Corporate Mass Buyers (B2B Clients)** can place bulk custom orders (such as custom color selections, embroideries, and linings) using our structured database-validated B2B custom pipeline featuring status transition gates and a minimum quantity constraint (10–150 suits).

---

### Q2. Which database did you use and why?
We utilized **Supabase PostgreSQL** as our primary persistence database:
- **Strict Data Integrity:** Relational structures are required to maintain transactional relations between clients, products, orders, social portfolios, and membership status maps.
- **Postgres Array DataType Support:** Postgres natively supports the `ARRAY` string type enabling us to store social lookup tag matrices directly in the `posts` table rather than requiring expensive many-to-many junction schema overhead.
- **Supabase Cloud Performance:** It offers lightning-fast read/write connection pools, modern scaling boundaries, and seamless integration with our SQLAlchemy ORM engine.

---

### Q3. How many API endpoints did you create?
We created **over 25 distinct API endpoints** nested under clean routing groups (`/api/auth`, `/api/users`, `/api/posts`, `/api/products`, `/api/b2b`, `/api/memberships`, and the newly added `/api/search` index queries).

---

### Q4. Which APIs perform CRUD operations?
Each core router facilitates deep CRUD capabilities:
- **Create**: Registering users (`POST /api/auth/register`), publishing lookbooks (`POST /api/posts`), listing boutique merchandise (`POST /api/products`), ordering items (`POST /api/products/{id}/buy`), placing bulk suits contracts (`POST /api/b2b`).
- **Read**: Fetching profile telemetry (`GET /api/auth/me`), social feeds (`GET /api/posts`), e-commerce filters (`GET /api/products`), subscription logs (`GET /api/memberships/status`), and federated category queries.
- **Update**: Moderating user data (`PUT /api/users/{id}`), updating products (`PUT /api/products/{id}`), and modifying bulk manufacturing production stages (`PUT /api/b2b/{id}/status` for admins).
- **Delete**: Erasing social media posts (`DELETE /api/posts/{id}`), de-listing standard products (`DELETE /api/products/{id}`), or deleting user records (`DELETE /api/users/{id}`).

---

### Q5. How did you connect FastAPI with the database?
FastAPI connects with Supabase PostgreSQL via **SQLAlchemy**, using a reliable context-manager dependency:
1. We design declarative model schemas mapping exactly to DB tables in `models.py`.
2. A database session manager in `database.py` establishes a connection pool using SQL pool pre-ping checks.
3. Every router endpoint utilizes FastAPI **Dependency Injection** through `db: Session = Depends(get_db)` to cleanly allocate transactions and guarantee connection cleanup after every HTTP handler response.

---

### Q6. Where did you deploy your backend?
The backend is architected for **Render** using a standard Dockerized runtime/Python deployment, backed by environment configuration maps (`backend/.env.example`) and Blueprint files (`backend/render.yaml` & `backend/Procfile`).

---

### Q7. What challenges did you face?
1. **Dynamic State Downgrading:** Keeping user roles and privileges synchronised. Solved by writing `check_membership_expired` in `utils.py` and hooking it inside the `get_current_user` dependency to execute lazy-checks on active requests.
2. **Postgres Array Operators:** SQLite and PostgreSQL differences in array indexing. We overcame this by parsing array intersections in Python for fully robust local development and matching on postgres-native operations in production.
3. **CORS Headers:** Facilitating multi-tenant cross-origin queries during iframe reviews. Solved by mounting highly secure, flexible `CORSMiddleware` in FastAPI `main.py`.

---

### Q8. What future improvements can be added?
- **Stripe Webhooks Integration:** Swapping simulated checkouts with live transaction triggers.
- **AI-Powered Fit/Garment Detection:** Integrating Gemini multi-modal Vision models to tag garment cuts dynamically from lookbook uploads.
- **Bespoke Real-time Production Cam:** WebSocket live streaming from the factory floor for corporate B2B clients.

---

## Complete API Registry (25+ Endpoints)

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

<div align="center">

  <!-- Logo / Hero Header -->
  <div style="background: linear-gradient(to right, #F87472, #DF7F83); padding: 2px; border-radius: 24px; display: inline-block; margin-bottom: 20px;">
    <div style="background: #ffffff; padding: 16px 24px; border-radius: 22px; display: flex; align-items: center; gap: 12px;">
      <span style="background-color: #F87472; color: white; padding: 12px; border-radius: 16px; font-size: 20px; display: flex; align-items: center; justify-content: center;">🚗</span>
      <div style="text-align: left;">
        <div style="font-size: 22px; font-weight: 800; letter-spacing: -0.025em; color: #464646;">
          Drive<span style="color: #DF7F83;">Fleet</span>
        </div>
        <div style="font-size: 10px; font-weight: 700; color: rgba(70,70,70,0.6); letter-spacing: 0.1em; text-transform: uppercase;">
          Backend API Server
        </div>
      </div>
    </div>
  </div>

# 🚗 DriveFleet — Backend API Server

  <p align="center">
    <b>A robust, scalable, secure, and performance-optimized RESTful API powering the DriveFleet Car Rental Platform.</b>
  </p>

  <!-- Badges Section -->
  <p align="center">
    <img src="https://img.shields.io/badge/Node.js-v18%2B-green?style=for-the-badge&logo=nodedotjs" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-5.x-black?style=for-the-badge&logo=express" alt="Express.js" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
    <img src="https://img.shields.io/badge/JWT-Protected-black?style=for-the-badge&logo=jsonwebtokens" alt="JWT" />
    <img src="https://img.shields.io/badge/Auth-Better_Auth-purple?style=for-the-badge" alt="Better Auth" />
    <img src="https://img.shields.io/badge/Gzip--cached-green?style=for-the-badge" alt="Compression" />
  </p>

---

</div>

## 📌 🔗 Quick Links & Live Demos

| Resource                         | Link                                                      |
| :----------------------------- | :-------------------------------------------------------- |
| 🌐 **Live Server Base URL**    | [`https://drivefleet-server.vercel.app`](#)              |
| 💻 **Frontend Repository**     | [`https://github.com/shihadbinahmed/drivefleet-client`](#) |
| 🚀 **Live Client Application** | [`https://drivefleet.vercel.app`](#)                     |

---

## ✨ 🌟 Core Features & Highlights

- 🔐 **Advanced Authentication (Better Auth + JWT)**  
  Uses **Better Auth** (email/password) alongside the **JWT plugin** for session management. The frontend stores a JWT token and sends it as a `Bearer` token; the `requireAuth` middleware also falls back to the Better Auth session cookie.

- 🛡️ **Hardened API Security (Helmet & CORS)**  
  `helmet` secures Express response headers against common vulnerabilities (clickjacking, XSS, MIME sniffing), and `cors` strictly restricts requests to your configured client origins with credentials support.

- 🚘 **Full CRUD Operations for Vehicles**  
  Complete RESTful API support to **Create**, **Read**, **Update**, and **Delete** car listings with **owner-level authorization** checks (only the owner can edit/delete their listing).

- 📅 **Booking System with Conflict Detection**  
  Create bookings with date-range **overlap detection** (CONFIRMED/PENDING conflicts), automatic vehicle status updates (`Booked` / back to `Available Immediately` when the last active booking is cancelled), and owner-level permission checks.

- ⚡ **Performance Optimized**  
  `gzip` compression, **CDN-friendly `Cache-Control` headers** on public endpoints, **MongoDB field projection** (smaller payloads), and a pooled Mongo client that survives serverless cold starts via the global cache pattern.

- 🌐 **Serverless-Ready**  
  Configured for deployment on **Vercel serverless functions** (`vercel.json`) with `dns.setDefaultResultOrder("ipv4first")` plus custom DNS servers to minimize Atlas connection latency.

---

## 🛠️ 🧰 Tech Stack & Dependencies

| Package / Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v18+` | JavaScript Server Runtime Environment |
| **Express.js** | `^5.2.1` | Fast, unopinionated web framework for Node.js |
| **MongoDB (Driver)** | `^7.5.0` | High-performance NoSQL database driver |
| **Better Auth** | `^1.6.25` | Modern authentication framework (email/password + JWT plugin) |
| **JSON Web Token** | `^9.0.3` | Token-based authentication mechanism |
| **Helmet** | `^8.3.0` | Secures HTTP headers for Express applications |
| **Cookie Parser** | `^1.4.7` | Parses `Cookie` header and populates `req.cookies` |
| **CORS** | `^2.8.6` | Enables secure Cross-Origin Resource Sharing |
| **Compression** | `1.x` | gzip-compresses all API responses |
| **Dotenv** | `^17.4.2` | Loads environment variables from `.env` files |
| **Nodemon** | `^3.1.14` | Auto-restart server in development |

---

## 🔌 📡 API Reference

### 🏥 Health
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Server health check message | Public |

### 🔑 Authentication (Better Auth)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `*` | `/api/auth/*` | Better Auth handler (sign-up, sign-in, session, token, sign-out) | Public / Auth |

### 🚘 Vehicle Routes
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/brands` | Fetch all brands (projected fields, CDN-cached 1 day) | Public |
| `GET` | `/api/vehicles` | Fetch all vehicles (projected fields, CDN-cached 30s) | Public |
| `GET` | `/api/vehicles/:id` | Fetch a single vehicle by ID | Public |
| `GET` | `/api/my-cars` | Fetch the logged-in user's vehicles | Private |
| `POST` | `/api/vehicles` | Add a new vehicle listing | Private |
| `PUT` | `/api/vehicles/:id` | Update a vehicle listing | Private (Owner) |
| `DELETE` | `/api/vehicles/:id` | Delete a vehicle listing | Private (Owner) |

### 📅 Booking Routes
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings` | Fetch the logged-in user's bookings (sorted by `createdAt` desc) | Private |
| `GET` | `/api/my-bookings` | Same as `/api/bookings` (with a `count` field) | Private |
| `GET` | `/api/bookings/:id` | Fetch a single booking | Private (Owner) |
| `POST` | `/api/bookings` | Create a booking (availability + date-conflict checks) | Private |
| `DELETE` | `/api/bookings/:id` | Cancel a booking (restores vehicle availability) | Private (Owner) |

---

## 🔐 Authentication Flow

1. The client signs up/signs in via **`/api/auth/*`** (Better Auth).
2. The client fetches a **JWT** from `/api/auth/token` and stores it in `localStorage`.
3. Protected requests include `Authorization: Bearer <token>`.
4. `lib/verifyToken.js` (`requireAuth`) resolves the user by:
   - Verifying the `Bearer` JWT (`auth.api.verifyJWT`), **or**
   - Falling back to the Better Auth **session cookie** (`auth.api.getSession`).
5. Owner-level operations (update/delete vehicle, view/cancel booking) compare the authenticated email with the document's owner email.

---

## ⚡ Performance & Caching

- **gzip compression** — every response is compressed (`app.use(compression())`).
- **CDN Cache-Control headers**
  - `/api/brands` → `public, s-maxage=86400, stale-while-revalidate=86400` (cached for 1 day on Vercel's CDN)
  - `/api/vehicles` → `public, s-maxage=30, stale-while-revalidate=120` (short cache so booking status stays fresh)
- **Field projection** — only the fields needed by the frontend cards are returned (brand, model, price, image, transmission, status, etc.), reducing payload size significantly.
- **Reusable Mongo connection** — a module-level / `global` cached client (`global._mongoClientPromise`) prevents reconnecting on every serverless invocation.
- **DNS optimization** — `dns.setDefaultResultOrder("ipv4first")` + explicit Google DNS servers reduce Atlas name-resolution latency.

> **Tip:** Create MongoDB indexes on `userEmail`, `email`, `status`, and `vehicleId` for faster queries as data grows.

---

## 🔧 ⚙️ Environment Variables

Create a **`.env`** file in the project root. Example:

```env
# MongoDB connection string (Atlas or local)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net

# Database name
DB_NAME=drivefleet

# Comma-separated list of allowed client origins
CLIENT_URL=http://localhost:3000

# This server's public URL (must start with https:// in production)
BETTER_AUTH_URL=http://localhost:8080

# Better Auth secret (must match the frontend)
BETTER_AUTH_SECRET=your-super-secret-key

# Server port (defaults to 8080)
PORT=8080

# Environment: development | production
NODE_ENV=development

# Optional custom DNS servers (defaults to Google DNS)
PRIMARY_DNS=8.8.8.8
SECONDARY_DNS=8.8.4.4
```

---

## 🚀 💻 Local Development Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local MongoDB instance

### 2. Clone the Repository
```bash
git clone https://github.com/shihadbinahmed/drivefleet-server.git
cd drivefleet-server
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment
Copy the variable names above into a `.env` file with your own values.

### 5. Run the Server
```bash
npm run dev        # development (auto-restart with nodemon)
# or
npm start          # production
```

The API will be available at **http://localhost:8080**.

---

## ☁️ 🌐 Deployment (Vercel)

This project is configured for **Vercel serverless functions** via `vercel.json`:

```json
{
  "version": 2,
  "builds": [{ "src": "index.js", "use": "@vercel/node" }],
  "routes": [
    { "src": "/(.*)", "dest": "index.js", "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }
  ]
}
```

1. Push this repository to GitHub and import it in [Vercel](https://vercel.com).
2. Add the environment variables in **Vercel → Project → Settings** (`NODE_ENV=production`, `BETTER_AUTH_URL=https://<your-server-domain>`, `CLIENT_URL=https://<your-frontend-domain>`, etc.).
3. In **MongoDB Atlas**, allow Vercel's serverless IPs (or use `0.0.0.0/0` for simplicity on non-sensitive deployments).
4. Deploy, then point the frontend's `NEXT_PUBLIC_API_URL` to your Vercel backend URL.

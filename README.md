<div align="center">

  <!-- Logo / Hero Header -->
  <div style="background: linear-gradient(to right, #F87472, #DF7F83); padding: 2px; border-radius: 24px; display: inline-block; margin-bottom: 20px;">
    <div style="background: #ffffff; padding: 16px 24px; border-radius: 22px; display: flex; align-items: center; gap: 12px;">
      <span style="background-color: #F87472; color: white; padding: 12px; border-radius: 16px; font-size: 20px; display: flex; align-items: center; justify-content: box;">🚗</span>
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
    <b>A robust, scalable, secure, and production-ready RESTful API powering the DriveFleet Car Rental Platform.</b>
  </p>

  <!-- Badges Section -->
  <p align="center">
    <img src="https://img.shields.io/badge/Node.js-v18%2B-green?style=for-the-badge&logo=nodedotjs" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-5.x-black?style=for-the-badge&logo=express" alt="Express.js" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
    <img src="https://img.shields.io/badge/JWT-Protected-black?style=for-the-badge&logo=jsonwebtokens" alt="JWT" />
    <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge" alt="Status" />
  </p>

---

</div>

## 📌 🔗 Quick Links & Live Demos

| Resource                         | Link                                                      |
| :----------------------------- | :-------------------------------------------------------- |
| 🌐 **Live Server Base URL**    | [`https://your-server-link.onrender.com`](#)              |
| 💻 **Frontend Repository**     | [`https://github.com/shihadbinahmed/drivefleet-client`](#) |
| 🚀 **Live Client Application** | [`https://your-client-site.vercel.app`](#)                |

---

## ✨ 🌟 Core Features & Highlights

- 🔐 **Advanced Authentication & JWT Cookie Security**  
  Utilizes JSON Web Tokens along with `cookie-parser` and `better-auth` to securely manage user authentication, storing tokens in `HTTPOnly` cookies to prevent XSS attacks and secure private API routing.

- 🛡️ **Hardened API Security (Helmet & CORS)**  
  Integrated with `helmet` to automatically secure Express headers against common vulnerabilities (like clickjacking and XSS) and strictly manages Cross-Origin Resource Sharing (`cors`) for trusted client domains.

- 🚘 **Full CRUD Operations for Vehicles**  
  Complete RESTful API support to **Create**, **Read**, **Update**, and **Delete** car listings seamlessly with user/owner-level authorization checks.

- 🔎 **Dynamic Search & Multi-Category Filtering**  
  Leverages MongoDB `$regex` operators for real-time case-insensitive car name/brand search and advanced query handling for filtering vehicles by type, pricing, or availability.

- 📈 **Smart Booking & Atomic Counters**  
  Processes user vehicle bookings safely while utilizing MongoDB's `$inc` operator to dynamically increment total car booking counts without race conditions.

---

## 🛠️ 🧰 Tech Stack & Dependencies

| Package / Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v18+` | JavaScript Server Runtime Environment |
| **Express.js** | `^5.2.1` | Fast, unopinionated web framework for Node.js |
| **MongoDB** | `^7.5.0` | High-performance NoSQL Database Driver |
| **JSON Web Token** | `^9.0.3` | Secure token-based authentication mechanism |
| **Helmet** | `^8.3.0` | Secures HTTP headers for Express applications |
| **Cookie Parser** | `^1.4.7` | Parses Cookie header and populates `req.cookies` |
| **CORS** | `^2.8.6` | Enables secure Cross-Origin Resource Sharing |
| **Dotenv** | `^17.4.2` | Loads environment variables from `.env` files |
| **Better Auth** | `^1.6.25` | Modern comprehensive authentication framework |
| **Nodemon** | `^3.1.14` | Automatic server restart utility for development |

---

## 🔌 📡 API Reference Overview

### 🔑 Authentication Routes
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/jwt` | Issues JWT Token & sets HTTPOnly Cookie | Public |
| `POST` | `/logout` | Clears Authentication Cookie | Public |

### 🚘 Car Listing Routes
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/cars` | Fetch all cars (Supports `search`, `type` query params) | Public |
| `GET` | `/cars/:id` | Fetch specific car details by ID | Public |
| `POST` | `/cars` | Add a new car listing | Private |
| `PATCH` | `/cars/:id` | Update existing car listing details | Private (Owner) |
| `DELETE` | `/cars/:id` | Remove a car listing from database | Private (Owner) |

### 📅 Booking & User Routes
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/bookings` | Book a car & increment global booking count (`$inc`) | Private |
| `GET` | `/my-bookings` | Fetch all active bookings for the logged-in user | Private |

---

## 🚀 💻 Local Development Setup

Follow these simple steps to set up and run this backend server locally on your machine:

### 1. Prerequisites
Ensure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account or local MongoDB instance.

### 2. Clone the Repository
```bash
git clone [https://github.com/shihadbinahmed/drivefleet-server.git](https://github.com/shihadbinahmed/drivefleet-server.git)
cd drivefleet-server
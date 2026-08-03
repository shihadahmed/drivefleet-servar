<div align="center">

  <!-- Logo / Hero Header -->
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-[#F87472] text-white p-3 rounded-2xl shadow-lg shadow-[#F87472]/20 group-hover:scale-105 transition-transform duration-200">
            <FaCar className="text-xl" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-[#464646]">
              Drive<span className="text-[#DF7F83]">Fleet</span>
            </span>
            <span className="text-[10px] font-bold text-[#464646]/60 tracking-widest uppercase">
              Car Rental
            </span>
   </div>

# 🚗 DriveFleet — Backend API Server

  <p align="center">
    <b>A robust, scalable, and secure RESTful API powering the DriveFleet Car Rental Platform.</b>
  </p>

  <!-- Badges Section -->
  <p align="center">
    <img src="https://img.shields.io/badge/Node.js-v18%2B-green?style=for-the-badge&logo=nodedotjs" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-4.x-black?style=for-the-badge&logo=express" alt="Express.js" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
    <img src="https://img.shields.io/badge/JWT-Protected-black?style=for-the-badge&logo=jsonwebtokens" alt="JWT" />
    <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge" alt="Status" />
  </p>

---

</div>

## 📌 🔗 Quick Links & Live Demos

| Resource                       | Link                                                      |
| :----------------------------- | :-------------------------------------------------------- |
| 🌐 **Live Server Base URL**    | [`https://your-server-link.onrender.com`](#)              |
| 💻 **Frontend Repository**     | [`https://github.com/your-username/drivefleet-client`](#) |
| 🚀 **Live Client Application** | [`https://your-client-site.vercel.app`](#)                |

---

## ✨ 🌟 Core Features & Highlights

- 🔐 **JWT Cookie Authentication**  
  Generates JSON Web Tokens upon user login and stores them securely in `HTTPOnly` cookies to protect private APIs and prevent XSS attacks.

- 🚘 **Full CRUD Operations for Vehicles**  
  Complete API support to **Create**, **Read**, **Update**, and **Delete** car listings seamlessly with owner-level authorization.

- 🔎 **Dynamic Search & Multi-Category Filtering**  
  Leverages MongoDB `$regex` operator for real-time case-insensitive car name search and `$in` operator for filtering vehicles by type (SUV, Sedan, Luxury, etc.).

- 📈 **Smart Booking & Atomic Counters**  
  Processes user bookings while using MongoDB's `$inc` operator to dynamically increment total car booking counts without race conditions.

- 🛡️ **Environment & CORS Protection**  
  Secures MongoDB Atlas credentials via `.env` variables and strictly restricts cross-origin resource sharing to trusted client domains.

---

## 🛠️ 🧰 Tech Stack & Tools

<div align="left">

| Technology     | Purpose                        | Badge                                                                                                       |
| :------------- | :----------------------------- | :---------------------------------------------------------------------------------------------------------- |
| **Node.js**    | Server Runtime Environment     | ![NodeJS](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)     |
| **Express.js** | Web Application Framework      | ![ExpressJS](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white) |
| **MongoDB**    | NoSQL Database                 | ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)      |
| **JWT**        | Authentication & Authorization | ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)        |
| **Nodemon**    | Dev Auto-Restart Utility       | ![Nodemon](https://img.shields.io/badge/Nodemon-76D04B?style=flat-square&logo=nodemon&logoColor=white)      |

</div>

---

## 🔌 📡 API Reference Overview

### 🔑 Authentication Routes

`POST` `/jwt` — Issues JWT Token & sets HTTPOnly Cookie  
`POST` `/logout` — Clears Authentication Cookie

### 🚘 Car Listing Routes

`GET` `/cars` — Fetch all cars _(Query Params: `search`, `type`)_  
`GET` `/cars/:id` — Fetch single car details  
`POST` `/cars` — Add a new car listing _(Private)_  
`PATCH` `/cars/:id` — Update listing details _(Private - Owner)_  
`DELETE` `/cars/:id` — Remove listing _(Private - Owner)_

### 📅 Booking Routes

`POST` `/bookings` — Book a car & increment booking count using `$inc` _(Private)_  
`GET` `/my-bookings` — Get all bookings for current user _(Private)_

---

## 🚀 💻 Local Development Setup

Follow these simple steps to run this server locally:

1. **Clone the Repository**
   ```bash
   git clone [https://github.com/your-username/drivefleet-server.git](https://github.com/your-username/drivefleet-server.git)
   cd drivefleet-server
   ```

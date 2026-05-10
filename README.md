# ⚡ Nexus — Full-Stack Social Media App

A complete MERN + Socket.io social media application built for learning and demonstration.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-time | Socket.io |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| HTTP Client | Axios |

## ✨ Features

- **Authentication** — Register/Login with JWT tokens
- **Feed** — Create, like, comment, and delete posts
- **Profiles** — View and edit user profiles, follow/unfollow users
- **Real-time Chat** — Live messaging with Socket.io + typing indicators
- **Explore** — Search users and browse topic categories

## 📁 Project Structure

```
nexus/
├── package.json          ← Root (runs both server + client)
├── server/
│   ├── index.js          ← Express + Socket.io entry point
│   ├── .env              ← Environment variables
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── auth.js       ← /api/auth
│   │   ├── users.js      ← /api/users
│   │   ├── posts.js      ← /api/posts
│   │   └── messages.js   ← /api/messages
│   └── middleware/
│       └── auth.js       ← JWT protect middleware
└── client/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── context/
        │   ├── AuthContext.js
        │   └── SocketContext.js
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Home.js
        │   ├── Profile.js
        │   ├── Messages.js
        │   └── Explore.js
        └── components/
            └── Layout/Layout.js
```

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed
- [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally
  - OR use a free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster

## 🛠️ Setup & Run

### Step 1 — Install dependencies

```bash
# In the root nexus/ folder
npm run install-all
```

This installs packages for root, server, and client automatically.

### Step 2 — Configure environment

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/nexus
JWT_SECRET=change_this_to_a_random_string
JWT_EXPIRE=7d
```

If using MongoDB Atlas, replace MONGO_URI with your connection string.

### Step 3 — Start MongoDB (local)

**Mac/Linux:**
```bash
mongod
```

**Windows:**
```bash
net start MongoDB
```

### Step 4 — Run the app

```bash
# From root nexus/ folder — starts BOTH server and client
npm run dev
```

- 🖥️ Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:5000

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/posts | Get all posts |
| POST | /api/posts | Create post |
| PUT | /api/posts/:id/like | Toggle like |
| POST | /api/posts/:id/comment | Add comment |
| DELETE | /api/posts/:id | Delete post |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/search?q= | Search users |
| GET | /api/users/suggestions | Follow suggestions |
| GET | /api/users/:username | Get profile + posts |
| PUT | /api/users/profile | Update profile |
| PUT | /api/users/:id/follow | Follow/Unfollow |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages | Get all conversations |
| GET | /api/messages/:userId | Get conversation |
| POST | /api/messages | Send message |

## 🔌 Socket.io Events

| Event | Direction | Description |
|-------|-----------|-------------|
| user_online | Client → Server | Register user as online |
| send_message | Client → Server | Send a chat message |
| receive_message | Server → Client | Receive a chat message |
| typing | Bidirectional | Typing indicator |
| online_users | Server → Client | List of online user IDs |

## 🔧 VS Code Extensions Recommended

- **ES7+ React/Redux/React-Native snippets**
- **Prettier - Code formatter**
- **Thunder Client** (API testing, alternative to Postman)
- **MongoDB for VS Code**
- **GitLens**

## 🚀 Deploy

- **Frontend**: Vercel or Netlify (set REACT_APP_API_URL env var)
- **Backend**: Railway, Render, or Heroku
- **Database**: MongoDB Atlas (free tier)

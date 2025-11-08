"# JobHunt" 
# JobHunt: Full-Stack Job Portal 🚀

JobHunt is a modern, full-stack job portal built from scratch with the MERN stack. It features a complete role-based access control system (Admin/User) secured with JWT (cookie-based) authentication.

This application is designed as a "Curated Job Board," where **Admins** have full control over the platform, and **Users** (job seekers) can apply for positions.

## ✨ Key Features

### Admin Dashboard (Protected)
* **📊 Stats:** View real-time portal statistics (total jobs, users, applications).
* **👤 Profile Management:** Admins can update their own profile details and picture.
* **🏢 Company Management:** Full CRUD operations for companies (create, read, update, delete).
* **J💼 Job Management:** Full CRUD operations for jobs (create, read, update, delete). Admins can only manage jobs they have posted.
* **Applicants:** View all applicants for a specific job and update their status (Viewed, Selected, Rejected).
* **User Management:** View all registered users and delete them.

### User (Job Seeker) Flow
* **🔍 Browse & Filter:** Users can search and filter all active jobs by title, location, job type, and work mode.
* **📄 Apply for Jobs:** Users can apply for any job by uploading their resume (PDF).
* **🔐 Secure:** Users can only apply once per job and cannot see the "Apply" button after applying.
* **📈 Track Applications:** A personal dashboard (`/my-applications`) shows the user all their applications and the current status (Applied, Viewed, Selected) set by the admin.
* **👤 Profile Management:** Users can update their professional profile (skills, headline, profile picture, etc.).

---

## 🛠️ Tech Stack

### Frontend
* **Framework:** React (Vite)
* **UI:** Tailwind CSS & shadcn/ui
* **State Management:** Redux Toolkit (with `redux-persist`)
* **Routing:** React Router v6
* **API Calls:** Axios

### Backend
* **Framework:** Node.js & Express
* **Database:** MongoDB (with Mongoose)
* **Authentication:** JWT (Cookie-based)
* **File Uploads:** Multer & Cloudinary
* **Security:** `bcryptjs` for password hashing, CORS
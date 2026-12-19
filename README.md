JobConnect – Job Portal & Recruitment Management System

About the Project

JobConnect is a full-stack web-based Job Portal and Recruitment Management System developed to connect job seekers with companies. The application provides separate dashboards for Candidates, Companies, and Administrators.

Candidates can search and apply for jobs, upload resumes, and track their application status. Companies can post job openings, manage applications, and schedule interviews. Administrators can manage users and monitor platform activities.

Live Demo

* Frontend: https://job-portal-recruitment-system.vercel.app
* Backend: https://jobconnect-backend-62w0.onrender.com

Features

1. Candidate Module

* Candidate registration and login.
* Update candidate profile information.
* Add skills, education, experience, and phone number.
* Search jobs by keyword and location.
* Apply for jobs with PDF resume uploads.
* Submit cover letters.
* View applied jobs and track application status.
* View interview schedules and meeting links.

2. Company Module

* Company registration and login.
* Post new job openings.
* View and manage posted jobs.
* Delete job postings.
* View received job applications.
* View candidate details.
* View and download candidate resumes.
* Update application status.
* Schedule, reschedule, and cancel interviews.
* Email notification integration.

3. Admin Module

* Secure admin login.
* Admin dashboard.
* View registered users.
* View job and application information.
* Manage candidate and company accounts.
* Block and unblock users.
* Role-based access control.

Technologies Used

Frontend

* React.js
* Vite
* Bootstrap
* CSS
* Axios
* React Router

Backend

* Node.js
* Express.js

Database

* MongoDB
* Mongoose

Authentication and Security

* JSON Web Token (JWT)
* bcryptjs
* Role-based authorization

Other Tools and Libraries

* Multer – Resume file uploads
* Resend / Nodemailer – Email notification integration
* Postman – API testing
* Visual Studio Code – Development environment

Project Structure

Job-Portal-Recruitment-System/
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── CandidateDashboard.jsx
│   │   │   ├── CompanyDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── createAdmin.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── README.md
├── package.json
└── package-lock.json

Installation and Setup

Step 1: Clone the Repository

git clone https://github.com/snehasu587-lgtm/Job-Portal-Recruitment-System.git
cd Job-Portal-Recruitment-System

Step 2: Install Backend Dependencies

cd server
npm install

Step 3: Configure Environment Variables

Create a .env file inside the server folder and add the required configuration:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_sender_email

Replace the example values with your own credentials.

Important: Never upload your .env file, passwords, or API keys to GitHub.

Step 4: Start the Backend Server

node server.js

The backend runs locally at:

http://localhost:5000

Step 5: Install Frontend Dependencies

Open another terminal and run:

cd client
npm install

Step 6: Start the Frontend

npm run dev

Open the local URL displayed by Vite, usually:

http://localhost:5173

Application Testing

The following functionalities have been tested during development:

* Candidate registration and login.
* Company registration and login.
* Candidate profile updates.
* Job posting and deletion.
* Job searching by keyword and location.
* Job application with PDF resume uploads.
* Company application management.
* Resume viewing and downloading.
* Application status updates.
* Interview scheduling, rescheduling, and cancellation.
* Admin dashboard and user management.
* Blocking and unblocking users.
* Role-based access restrictions.

Security Features

* Password hashing using bcryptjs.
* JWT-based authentication.
* Protected routes.
* Role-based authorization.
* Resume file validation.
* Environment variables for sensitive configuration.

Future Enhancements

* Forgot password and password reset.
* Advanced job recommendation system.
* Improved analytics and reporting.
* Enhanced notification features.

Author

Sneha S Umachigi

BCA Graduate | Full Stack Developer

* GitHub: https://github.com/snehasu587-lgtm
* LinkedIn: https://www.linkedin.com/in/sneha-s-u-786629300

⸻

JobConnect – Connecting Talent with Opportunities.

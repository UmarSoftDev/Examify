# Examify — Online Examination System

Examify is a web-based Online Examination System designed to manage examinations for Admins, Instructors, and Students.


## Running the Application

### Start the Client

```bash
cd client
npm install
npm run dev


Start the Server

cd server
npm install
npm start

## Technology Stack

### Frontend
- React.js
- React Router
- React Query
- Fetch API
- CSS Modules

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### Architecture
- MVC Architecture
- REST APIs
- Role-Based Authorization

---

## User Roles

### Admin
The Admin account is predefined and cannot be created through signup.

**Admin Credentials:**
```text
Email: admin@gmail.com
Password: 12341234


Instructor

Instructors can create their own accounts through signup.

Instructors can:

Manage questions
Create, edit and delete questions
Create and configure exams
Select questions from their question bank
Assign exams to student batches/classes
Student

Students can create their own accounts through signup.

Currently, students have access to their profile and dashboard. The live examination functionality will be implemented in the next phase.

Implemented Functional Requirements
1. User Authentication and Role Management
Admin, Instructor and Student roles
User signup and login
JWT authentication
Role-based authorization
Protected routes
User profiles
Separate dashboards according to user role
2. Question Bank Management

Instructors can:

Create questions
View questions
Edit questions
Delete questions

Supported question types:

Multiple Choice
True/False
Short Answer

Questions can also be categorized by:

Subject
Difficulty (Easy, Medium, Hard)

Each question belongs to the instructor who created it.

3. Exam Scheduling and Configuration

Instructors can:

Create exams
View exams
Edit exams
Delete exams
Set exam title and subject
Set exam date and start time
Set exam duration
Set passing marks
Assign an exam to a student batch/class
Select questions from their Question Bank

Each exam belongs to the instructor who created it, and only the instructor's own questions can be selected.

Current Project Status
Completed
User Authentication and Role Management
Question Bank Management
Exam Scheduling and Configuration
Coming Next
Live Examination Interface
Countdown Timer
Question Navigation
Automatic Exam Submission
Automated Grading
Instant Results
Reporting and Performance Analytics
Database

The application uses MongoDB with Mongoose.

Main models:

User
Question
Exam

Exam questions are referenced from the existing Question Bank using MongoDB ObjectId references.


| Feature          | Admin | Instructor | Student     |
| ---------------- | ----- | ---------- | ----------- |
| Login            | ✓     | ✓          | ✓           |
| Signup           | ✗     | ✓          | ✓           |
| Profile          | ✓     | ✓          | ✓           |
| Question Bank    | ✗     | ✓          | ✗           |
| Exam Management  | ✗     | ✓          | ✗           |
| Live Examination | —     | —          | Coming Soon |
| Results          | —     | —          | Coming Soon |
| Analytics        | —     | —          | Coming Soon |

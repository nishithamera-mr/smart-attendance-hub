# Smart Attendance Hub

Create a modern, beginner-friendly application called AI-Based Smart Attendance System.

Project Objective

Build an application that helps teachers record student attendance using facial recognition. The system should reduce manual work, save time, and maintain digital attendance records.

Design Requirements

Use a clean, professional, modern interface.

Use a navy blue, white, and cyan color theme.

Make the application responsive for mobile phones, tablets, and computers.

Keep the interface simple and easy for college students and teachers to understand.

Use clear buttons, icons, cards, and tables.

Main Features

1. Login Page

Provide a login page for teachers or administrators.

Include email and password fields.

Add a simple dashboard after login.

2. Dashboard Display:

Total number of registered students

Number of students present

Number of students absent

Attendance percentage

Recent attendance records

3. Student Registration Allow the teacher to:

Enter student name

Enter student ID or roll number

Select department and year

Register the student's face using a camera

View the list of registered students

4. Face Recognition Attendance

Provide a webcam interface.

Detect a student's face from the camera.

Compare the face with registered student data.

If the student is recognized, display their name and roll number.

Record attendance with the date and time.

Prevent duplicate attendance entries in the same session.

If the face is unknown, show an “Unknown Face” message and require manual verification.

Include a manual attendance option as a backup.

5. Attendance Records

Display attendance in a table.

Include student name, roll number, date, time, and attendance status.

Allow filtering by date, student, or class.

Provide an option to download attendance reports as CSV.

6. Attendance Reports

Show daily and monthly attendance summaries.

Display attendance percentages.

Include a simple chart showing attendance trends.

7. Settings

Allow the teacher to manage class details.

Include options to manage registered students.

Provide a secure logout option.

Technical Requirements

Use a suitable frontend framework such as React.

Use Python for the AI and facial recognition backend.

Use OpenCV for face detection and image processing.

Use a suitable facial recognition model for identifying registered students.

Use SQLite for storing student and attendance data.

Keep the code modular and easy for a beginner to understand.

Important Implementation Details

Do not mark unknown faces as present automatically.

Ask for permission before collecting facial data.

Provide a manual verification option.

Store attendance records securely.

If the facial recognition feature cannot be implemented immediately, create a working demonstration using sample student data and clearly label it as a demo.

Do not pretend that facial recognition is working if it is only simulated.

Final Output

Create a functional prototype with:

A dashboard

Student registration

Attendance marking

Attendance history

Reports

A clean and professional user interface

The application should be suitable for demonstrating a first-year BTech AI/ML project titled AI-Based Smart Attendance System.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8ab5d933-dc02-5de9-b9b1-4852151a178c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

# Digital Intake & Registration Management System

A lightweight, browser-based programme registration and management tool built with HTML5, CSS3 and vanilla JavaScript.

Developed as a portfolio project demonstrating practical IT skills for Foundation, NGO and community-development administrative environments.

## Problem It Addresses

Many small programmes capture applicant information using paper forms or scattered spreadsheets. This can make it difficult to identify duplicate registrations, manage missing information, track application statuses and prepare reports.

This project demonstrates how applicant intake, validation, record management and reporting can be brought together in one simple digital interface.

## Objectives

- Capture structured applicant, programme and coordinator information.
- Validate submitted information before saving.
- Store registration records locally in the browser.
- Allow administrators to search, view, edit and delete records.
- Track application statuses.
- Generate CSV and JSON exports for reporting.

## Features

### Dashboard
- Total registration count.
- Pending, approved and rejected application counts.
- Active programme statistics.
- Visual breakdown of registrations by status.

### Applicant Registration
- Five-section registration form.
- Required and optional field validation.
- Namibian phone number validation.
- Email validation.
- Optional 11-digit ID number validation.
- Date validation and application date logic.
- Declaration confirmation.
- Duplicate registration prevention.

### Records Management
- Automatically generated registration IDs (REG-YYYY-0001).
- View, edit and delete registrations.
- Search by applicant name or registration ID.
- Filter by programme and application status.
- Sortable records table.

### Reports and Export
- CSV and JSON data export.
- Summary information by status, programme and location.
- Demonstration data for testing.

### User Experience
- Responsive interface.
- Keyboard accessibility features.
- Visible focus indicators.
- Accessible form labels and validation messages.
- Navigation sidebar.
- Demonstration-data removal option.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- Browser localStorage

No external frameworks, backend services or databases are required.

## Project Structure

```text
Digital Intake & Registration app/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Running the Application

1. Download or clone the project folder.
2. Open the project folder.
3. Open `index.html` in a modern web browser.
4. Use the sidebar to navigate between the dashboard, registration form, records and reports.

No installation or backend server is required.

## Data Storage

Registration records are stored as JSON in the browser's localStorage using the following key:

`digitalIntake.registrations.v1`

Records persist across browser refreshes and restarts on the same browser and device.

Clearing browser site data may permanently remove stored registrations.

## Exporting Data

Navigate to **Reports & Export** to download registration information.

Available formats:

- CSV: Suitable for spreadsheet applications such as Microsoft Excel.
- JSON: Suitable for structured data storage and further development.

The CSV export excludes ID numbers and free-text application reasons to reduce unnecessary exposure of personal information.

## Administrative Value

In a Foundation, NGO or community-development environment, a structured digital registration system can help administrators:

- Maintain organised applicant records.
- Reduce duplicate registrations.
- Identify incomplete submissions.
- Monitor application progress.
- Track programme participation.
- Generate basic statistics for planning and reporting.

## Known Limitations

This is a front-end portfolio prototype and is not intended for production use with confidential applicant information.

- Browser localStorage is not encrypted.
- There is no authentication or role-based access control.
- Records are limited to the browser and device being used.
- There is no central database, synchronisation or automated backup.
- There is no audit trail.
- There are no file uploads, email notifications or data-import features.
- Duplicate detection is limited to the implemented email and ID checks within a programme.

Do not enter real confidential applicant information without appropriate security controls and backend infrastructure.

## Future Improvements

Potential future development includes:

- Secure authentication and user roles.
- Backend API and database integration.
- Audit logs and record history.
- Automated backups.
- Data import functionality.
- Printable reports.
- Advanced reporting and visualisations.
- Multi-language support.
- Automated testing.

## Project Status

Portfolio prototype – core registration, record-management, filtering, persistence and export workflows have been manually tested.

Further responsive-layout, accessibility and browser-compatibility testing is still required.

# Hospital Management System (Hospital MS)

A lightweight, client-side **Hospital Management System** built with vanilla HTML, CSS, and JavaScript. It uses browser **IndexedDB** for local persistence, **Web Crypto PBKDF2** for salted password hashing, and role-based module views.

## Features

- **Role-Based Authentication & Account Management**
  - Salted password hashing with PBKDF2 (SHA-256, 100,000 iterations).
  - Admin user management (create, edit, activate/deactivate, and delete users; prevents self-deletion or removing your own admin access).
  - Self-service password change for logged-in users.
- **Modular App Shell**
  - Dynamic navigation filtered by user role (`admin`, `receptionist`, `doctor`).
  - Shared UI helpers for toast notifications, modal forms, confirmation dialogs, table search, and column sorting.
- **Customization & Themes**
  - Configurable hospital name and brand theme colour stored in IndexedDB (`meta` store).
  - Dark / Light mode toggle persisted in `localStorage`.
- **IndexedDB Data Layer**
  - Pre-configured object stores and indexes for `users`, `departments`, `doctors`, `patients`, `appointments`, `prescriptions`, `wards`, `beds`, `admissions`, `bills`, `payments`, and `meta`.
  - Automatic `createdAt` / `updatedAt` timestamps.
- **Demo Seeding**
  - Seeds default accounts only when the `users` store is empty.

## Demo Credentials

Seeded on first run if no users exist:

| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| Receptionist | `reception` | `reception123` |
| Doctor | `doctor` | `doctor123` |

## Project Structure

```text
.
├── index.html          # App shell, login view, navigation sidebar, modal & toast containers
├── css/
│   └── style.css       # Theme variables, animations, responsive layout, dark mode
└── js/
    ├── db.js           # IndexedDB wrapper and schema definitions (hms_db v1)
    ├── utils.js        # HTML escaping (esc) and paisa-to-BDT currency formatter (money)
    ├── ui.js           # Toast messages, searchable tables, modal forms, confirmations
    ├── auth.js         # PBKDF2 hashing and login verification
    ├── app.js          # Module registry, startup flow, role-based routing
    ├── users.js        # Admin user CRUD and "My account" password change
    ├── settings.js     # Hospital branding settings, table search/sort, dark mode toggle
    └── sample-data.js  # Initial user seeding helper

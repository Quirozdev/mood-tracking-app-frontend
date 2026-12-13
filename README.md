# Frontend Mentor - Mood Tracking App

A responsive mood-tracking application built as a full-stack solution to the [Mood Tracking App challenge](https://www.frontendmentor.io/challenges/mood-tracking-app-E2XeKhDF0B) on Frontend Mentor. The frontend is built with React and TypeScript and connects to a separate NestJS REST API.

**[Live Demo](https://quirozdev.github.io/mood-tracking-app-frontend/)** · **[Source Code](https://github.com/Quirozdev/mood-tracking-app-frontend)** · **[Backend API](https://github.com/Quirozdev/mood-tracking-app-backend)**

### Click the image below to see the youtube video.

[![Watch the project demo](./docs/screenshots/preview.webp)](https://youtu.be/QCRKZ48ouRg)

## Table of Contents

- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
- [Overview](#overview)
  - [Features](#features)
  - [Responsive Design & Accessibility](#responsive-design--accessibility)
- [Built With](#built-with)
- [Development Practices](#development-practices)
- [Testing](#testing)
- [Deployment](#deployment)
- [Author](#author)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 or later.
- npm.
- A running instance of the [Mood Tracking App backend](https://github.com/Quirozdev/mood-tracking-app-backend) for features that communicate with the API.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Quirozdev/mood-tracking-app-frontend.git
cd mood-tracking-app-frontend
```

**2. Install dependencies**

```bash
npm ci
```

**3. Configure environment variables**

Create a local environment file from the example:

```bash
cp .env.example .env
```

Set the backend API URL and the local application URL in `.env`. The backend must be running and configured to allow requests from the frontend origin.

**4. Start the development server**

```bash
npm run dev
```

Open the URL printed by Vite. With the repository's current base path, the local application is served under `/mood-tracking-app-frontend/`.

### Environment Variables

The repository includes an `.env.example` file with the variables used by the frontend.

| Variable            | Description                                           | Local example                                      |
| ------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| `VITE_BASE_URL`     | Frontend base URL used by the application.            | `http://localhost:5173/mood-tracking-app-frontend` |
| `VITE_API_BASE_URL` | Backend API base URL, including the `/api/v1` prefix. | `http://localhost:3000/api/v1`                     |

## Overview

The application helps users record their daily mood and sleep, reflect on their experiences, and review patterns across previous check-ins. It extends the original Frontend Mentor challenge with account authentication, persistent data and avatar uploads through a dedicated backend.

### Features

**Authentication and onboarding**

- Create an account and sign in.
- Protect application routes from unauthenticated access.
- Complete the onboarding flow before using the main application.
- Maintain the authenticated session using access and refresh tokens supplied by the backend.

**Mood tracking**

- Record a daily mood, feelings, journal reflection and sleep duration.
- Retrieve the current day's entry after it has been saved.
- Update an existing entry for the same day.
- View a mood-related quote based on the selected mood.

**Trends and insights**

- Review recent mood and sleep records in interactive charts.
- Select chart bars to inspect the details recorded for a particular day.
- Compare mood and sleep averages across the latest check-ins and the previous check-ins.

**Profile settings**

- Update the user's display name.
- Upload and display a profile avatar.

### Responsive Design & Accessibility

- Responsive layouts for desktop, tablet and mobile screen sizes.
- Interactive chart elements and navigation controls.
- Form validation with clear feedback.
- Visible hover and focus states for interactive elements.
- Semantic controls and accessible labels for form inputs.

## Built With

- [React](https://react.dev/) 19 — user interface.
- [TypeScript](https://www.typescriptlang.org/) — static typing.
- [Vite](https://vite.dev/) — development server and production bundler.
- [React Router](https://reactrouter.com/) — client-side routing.
- [TanStack Query](https://tanstack.com/query/latest) — server-state management and request caching.
- [Zustand](https://zustand.docs.pmnd.rs/) — client-side state management.
- [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) — form handling and schema validation.
- [Axios](https://axios-http.com/) — HTTP client.
- [Tailwind CSS](https://tailwindcss.com/) — utility-first styling.
- [Material UI](https://mui.com/) and [Emotion](https://emotion.sh/) — UI components and styling.
- [Motion](https://motion.dev/) — animations.
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) — unit and component testing.
- [Playwright](https://playwright.dev/) — browser end-to-end testing.
- [ESLint](https://eslint.org/) — code-quality checks.

## Development Practices

- Feature-oriented organization, keeping feature-specific components, hooks and API logic together.
- Shared components and utilities for functionality reused across features.
- Separation of server state and client-side UI state.
- Schema-based form validation.
- Centralized HTTP client configuration and authentication handling.
- TypeScript for application code and test utilities.
- Separate unit/component tests and browser-level tests.

A simplified view of the source structure:

```text
src/
├── features/
│   ├── auth/       # Registration, login, onboarding and session flows
│   ├── mood/       # Mood entries, summaries, trends and charts
│   └── user/       # Profile and avatar functionality
├── shared/         # Reusable components, hooks and utilities
└── ...             # Application setup, routing and global styles

tests/              # Playwright browser tests
```

## Testing

### Unit and Component Tests

Run the Vitest suite:

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

### Browser End-to-End Tests

Playwright starts the Vite development server through `playwright.config.ts`. It does not start the NestJS backend, so start the backend separately and make sure `VITE_API_BASE_URL` points to it. The backend must allow the frontend development origin through CORS.

```bash
# Run browser tests
npm run test:e2e

# Open Playwright UI mode
npm run test:e2e:ui

# Run tests with a visible browser
npm run test:e2e:headed

# Open the latest HTML report
npm run test:e2e:report
```

### Linting and Build

```bash
# Run ESLint
npm run lint

# Type-check and create a production build
npm run build
```

## Author

- GitHub — [@Quirozdev](https://github.com/Quirozdev)

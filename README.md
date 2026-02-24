# Jotish Employee Portal

A responsive employee management portal built as part of the **Jotish Internship Assignment (Frontend Dev)**. The app lets users log in, browse an employee directory, view individual profiles, capture photos via webcam, visualize salary data through charts, and explore office locations on an interactive world map.

## Live Features

### Login Page
The login screen has a clean, minimal layout with the company logo and a secure sign-in form. It validates usernames (alphanumeric, at least 3 characters) and passwords (minimum 7 characters, must have uppercase, lowercase, digit, and no keyboard sequences like "qwerty"). There's a real-time password strength checklist so users know exactly what's missing. Invalid attempts show a friendly error message.

**Credentials:** `testuser` / `Test123`

### Employee Directory
Once logged in, you land on the employee list page. It pulls data from the Jotish backend API and shows everyone in a sortable, paginated table. There's a search bar that filters by name, position, or city in real time. The filter panel has custom dropdown selectors for city and position, plus salary range inputs — all interdependent, meaning the available options update based on what you've already filtered. You can adjust how many results per page and sort by any column.

### Employee Detail & Camera
Clicking on any employee opens their full profile — a card with their name, position, city, employee ID, start date, and salary laid out in a clean grid. Below that is a camera section where you can open your webcam, see a live preview with corner brackets overlay, and capture a photo. The camera cleanup is handled properly so it stops when you navigate away.

### Photo Result
After capturing, you're taken to a result page showing the photo with a timestamp overlay. From there you can download the image as a PNG or go back and retake it.

### Salary Charts
The charts page gives three different visualizations of the salary data:
- **Bar Graph** — Salary of the first 10 employees, with rounded colored bars
- **Radar Chart** — Top 10 highest paid employees displayed in a radial layout for quick comparison
- **Polar Area Chart** — Employee distribution across cities

Each chart has custom tooltips with a white background and clean formatting.

### Office Locations Map
The map page is probably the most complex screen. It shows a world map using Leaflet with CARTO light tiles, country borders drawn from GeoJSON data (purple outlines), and custom teardrop pin markers for each office city. Clicking a city pill or a marker opens a sidebar with all employees in that office — searchable, with salary info and an average salary footer. The map supports smooth fly-to animations when selecting cities and a reset view button to zoom back out. Location labels are rendered on a separate tile layer so they sit on top of everything.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 (App Router) | Framework with file-based routing |
| TypeScript | Type safety across the entire codebase |
| Tailwind CSS 4 | Utility-first styling, light theme throughout |
| Framer Motion | Page transitions and micro-animations |
| Chart.js + react-chartjs-2 | Bar, Radar, and Polar Area charts |
| Leaflet + react-leaflet | Interactive map with custom markers |
| Lucide React | Icon set used across all pages |

## Project Structure

```
jotish-employee-portal/
├── public/
│   └── logo.png
├── src/
│   ├── app/
│   │   ├── page.tsx              (Login)
│   │   ├── layout.tsx            (Root layout with Navbar)
│   │   ├── globals.css           (Global styles + Leaflet overrides)
│   │   ├── employees/
│   │   │   ├── page.tsx          (Employee directory)
│   │   │   └── [id]/
│   │   │       ├── page.tsx      (Employee detail + camera)
│   │   │       └── photo/
│   │   │           └── page.tsx  (Photo result)
│   │   ├── charts/
│   │   │   └── page.tsx          (Salary analytics)
│   │   └── map/
│   │       └── page.tsx          (Office locations map)
│   ├── components/
│   │   ├── Navbar.tsx            (Floating navigation bar)
│   │   └── ProtectedRoute.tsx    (Auth guard wrapper)
│   ├── context/
│   │   ├── AuthContext.tsx        (Authentication state)
│   │   └── EmployeeContext.tsx    (Employee data + selected state)
│   ├── lib/
│   │   └── utils.ts              (Helpers, city coordinates, color generator)
│   └── types/
│       └── index.ts              (TypeScript interfaces)
├── Images/                        (Screenshots of all pages)
├── Videos/
│   └── Demo.mp4                   (Full walkthrough video)
└── package.json
```

## Getting Started

```bash
# Clone the repository
git clone https://github.com/rahul-1909/Employee-Portal.git
cd Employee-Portal/jotish-employee-portal

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with `testuser` / `Test123`.

## Screenshots

The `Images/` folder contains screenshots of every page:

- Login page (with validation states)
- Employee directory (with filters)
- Employee detail page
- Photo capture flow
- Salary charts
- Interactive map (with sidebar)

A full demo video is available in the `Videos/` folder.

## API

The app fetches employee data from:

```
POST https://backend.jotish.in/backend_dev/gettabledata.php
Body: { "username": "test", "password": "123456" }
```

## Design Choices

- **Light theme everywhere** — white backgrounds, subtle gradients, violet accent colors
- **Floating navbar** — shrinks into a pill-shaped bar with glass morphism when you scroll down, logo stays visible but the text hides to save space
- **No comments in code** — the codebase is kept clean and readable without inline comments, relying on clear naming and structure instead
- **Smooth animations** — every page transition, card hover, and sidebar reveal uses Framer Motion for a polished feel
- **Custom map styling** — CSS filters wash out the base tiles to white, country borders are drawn from GeoJSON, and a separate label layer keeps city names visible

## Built By

**Rahul Teja** — Jotish Internship Assignment (Frontend Developer)

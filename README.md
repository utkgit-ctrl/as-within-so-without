# As Within, So Without

*A little space to pause, reflect, dream, and become.*

## About the Project

As Within, So Without is a personal self-growth and manifestation website built around the idea that the way we feel, think, and grow internally shapes the world we create around us.

The project brings together different parts of a personal growth journey — gratitude, visualization, memories, self-reflection, and everyday progress — in one place.

Rather than being another productivity or task-management application, it is designed to feel like a personal space: somewhere to slow down, check in with yourself, write things down, revisit your dreams, and appreciate how far you have come.

The interface follows a soft, dreamy aesthetic with blush pink, lavender, white, and subtle golden accents.

## Features

### 1. Home Dashboard
The starting point of the website, designed to give a quick overview of your day.

- Daily affirmations that change according to the day.
- Mood tracker to record how you're feeling.
- Personal journal for everyday thoughts and reflections.
- Quick navigation to the different sections of the website.
- Shortcut to the Dream World.

### 2. The Present
A dedicated space for practising gratitude and appreciating the little things in everyday life.

### 3. The Dream World
A space for exploring dreams, aspirations, and the things you wish to work towards.

### 4. The Memory Garden
A space dedicated to meaningful memories and moments worth revisiting.

### 5. The Inner World
A space for self-reflection, thoughts, and getting to know yourself better.

### 6. The Becoming Journey
A space centred around personal growth and the journey of becoming the person you want to be.

### 7. Background Music
A calming instrumental track that can be played or paused while exploring the website. The music player is part of the main application layout, so it remains available when navigating between pages.

## Tech Stack

The project uses React and TypeScript for the frontend, with Vite for development and build tooling.

| Technology | How it is used |
|---|---|
| React.js | Builds the website using reusable components and manages the different pages and interactive sections. |
| TypeScript | Adds static typing to JavaScript, making component props, state, and application logic easier to maintain. |
| Vite | Provides the development server, fast refresh during development, and production build process. |
| CSS | Handles the visual design, layouts, colours, gradients, responsive styling, and animations. |
| Framer Motion | Adds smooth page transitions and interactive animations. |
| Lucide React | Provides consistent icons for navigation and interface elements. |
| localStorage | Stores selected browser-side information, such as daily mood and journal entries, so it remains available after refreshing the page. |
| HTML Audio | Plays the background instrumental track and provides audio playback controls. |

### A closer look at the technologies

**React.js — Building the interface**

React is the main frontend library used to build the application. The website is divided into smaller, reusable components rather than being written as one large file.

Each section of the website is organised as an individual component. React state is used to handle interactions such as changing pages, opening the mobile navigation, and updating dashboard information.

**TypeScript — Keeping the code structured**

TypeScript is used alongside React to make the code more predictable and easier to maintain.

It helps define component props, such as the navigation callback passed to the Home Dashboard, and provides type checking while developing the application.

**Vite — Development and build tooling**

Vite is used to run the project locally during development. It provides a fast development server and updates the browser when code changes.

It is also responsible for creating the optimised production build of the application.

**CSS — Styling and responsiveness**

CSS is used to create the overall visual identity of the website.

It handles the colour palette, typography, spacing, gradients, navigation layout, component styling, and responsive behaviour across desktop and mobile screens.

**Framer Motion — Animations and transitions**

Framer Motion is used to make navigation and page changes feel smoother.

It helps animate page transitions and adds movement to selected interface elements without having to manually implement every animation using CSS.

**Lucide React — Icons**

Lucide React provides the icons used throughout the interface, including navigation icons and controls.

**localStorage — Browser-side data persistence**

The application currently uses the browser's localStorage to retain certain user entries.

For example:
- The daily mood is stored using `as-within-daily-mood`.
- Journal content is stored using `as-within-daily-journal`.
- The background music preference is stored using `as-within-music-preference`.

This means the information can remain available when the page is refreshed in the same browser. It is currently stored locally and is not synced across devices or backed by a server.

**HTML Audio — Background music**

The HTML audio element is used to play the instrumental track. The player is placed at the application level rather than inside an individual page, allowing playback to continue while navigating between sections.

## Project Structure

The project follows a component-based structure.

```text
as-within-so-without/
│
├── public/
│   └── deux-notes.mp3
│
├── src/
│   ├── components/
│   │   ├── HomeDashboard.tsx
│   │   ├── GratitudeSection.tsx
│   │   ├── DreamWorld.tsx
│   │   ├── UniverseSurprises.tsx
│   │   ├── InnerWorld.tsx
│   │   └── BecomingJourney.tsx
│   │
│   ├── App.tsx
│   ├── AppPages.css
│   └── main.tsx
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

### Understanding the structure

- `App.tsx` — Main application component. Handles navigation, page rendering, mobile menu behaviour, and the global music player.
- `HomeDashboard.tsx` — Contains the dashboard, daily affirmation, mood tracker, and journal.
- `GratitudeSection.tsx` — Handles the Present section.
- `DreamWorld.tsx` — Handles the Dream World section.
- `UniverseSurprises.tsx` — Handles the Memory Garden section.
- `InnerWorld.tsx` — Handles the Inner World section.
- `BecomingJourney.tsx` — Handles the Becoming Journey section.
- `AppPages.css` — Contains the main application layout and shared styling.
- `public/` — Holds static assets such as the background music file.
- `package.json` — Contains project metadata, dependencies, and scripts.

Individual components also have their own CSS files for section-specific styling.

## Getting Started

To run the project locally, follow these steps.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/utkgit-ctrl/as-within-so-without.git
```

### 2. Move into the project directory

```bash
cd as-within-so-without
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the website.

### 5. Create a production build

```bash
npm run build
```

This generates the production-ready files in the `dist/` directory.

## Current Implementation

The current version is a frontend-focused application.

- Navigation between the different sections is handled within the React application.
- Mood and journal entries are stored using browser localStorage.
- Background music is served as a static file from the public directory.
- No backend server, external database, or user authentication is currently implemented.

## Future Improvements

Some areas that can be explored as the project develops:

- Cloud-based storage and synchronisation across devices.
- User accounts and personalised profiles.
- More interactive vision-board functionality.
- Improved memory organisation and journaling features.
- Additional ways to track personal growth over time.

## The Thought Behind It

This project started with a simple thought: becoming the person you want to be is not just about the goals you achieve. It is also about the little things you do every day, the thoughts you nurture, the memories you hold on to, and the relationship you build with yourself.

**As Within, So Without.**

*Still growing, just like the person building it.*
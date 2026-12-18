# As Within, So Without

## Project Overview

As Within, So Without is a web-based personal growth application developed using React, TypeScript and Supabase. The application provides a single platform where users can maintain gratitude entries, visualize their goals, save meaningful memories, record personal reflections and track their progress over time.

The project is designed around five main sections: The Present, The Dream World, The Memory Garden, The Inner World and The Becoming Journey. Each section provides a different functionality while maintaining a common interface and navigation system.

The application uses Supabase for user authentication, database management and image storage. User-generated records are associated with authenticated user accounts, allowing users to access their saved information across sessions and devices.

## Features

### 1. Home Dashboard

The home dashboard acts as the main entry point of the application.

- Displays a personalized welcome message.
- Shows a daily affirmation.
- Provides a daily mood tracker.
- Includes a personal journal for recording thoughts.
- Provides navigation to the different sections of the application.
- Includes a background music player.

### 2. The Present

This section focuses on gratitude journaling.

- Users can add gratitude entries.
- Saved entries can be viewed and managed.
- Entries are stored in the database and associated with the logged-in user.

### 3. The Dream World

The Dream World functions as a digital vision board where users can organize their aspirations.

- Create dream cards with titles and descriptions.
- Assign categories to different dreams.
- Upload images from a local device.
- Edit and delete existing dream cards.
- Search dreams using keywords.
- Filter dreams by category.
- Sort dreams by creation date or alphabetically.

Images are uploaded to Supabase Storage, while their corresponding storage paths are maintained in the database.

### 4. The Memory Garden

This section allows users to maintain a collection of meaningful memories.

- Add memories with titles and descriptions.
- Organize memories using categories.
- Edit and delete saved memories.
- Retrieve previously stored memories.

### 5. The Inner World

The Inner World provides functionality for personal reflection and self-awareness.

- Record and track moods.
- Maintain personal journal entries.
- Write letters to the future self.
- Save favourite affirmations.

### 6. The Becoming Journey

This section allows users to document their personal development.

- Add milestones and progress entries.
- Organize entries by category.
- Edit and delete existing entries.
- Retrieve previously recorded milestones.

## Technology Stack

The application uses the following technologies:

| Technology | Usage |
|---|---|
| React.js | Building the user interface using reusable components. |
| TypeScript | Adding static typing to components, application logic and data structures. |
| Vite | Frontend development server and production build tool. |
| HTML5 | Structuring application content. |
| CSS3 | Styling, responsive layouts, gradients and page-specific designs. |
| Framer Motion | Animations and page transitions. |
| Lucide React | Icons used throughout the interface. |
| Supabase | Backend services, authentication, database and file storage. |
| PostgreSQL | Relational database for storing application data. |
| Supabase Auth | User registration, login and session management. |
| Supabase Storage | Storing uploaded Dream World images. |
| localStorage | Maintaining selected browser-side data and fallback copies. |
| Git | Version control. |
| GitHub | Source-code hosting and repository management. |

## Application Architecture

The application follows a component-based frontend architecture.

React manages the user interface, while individual components handle the functionality of different sections. The main application component manages authentication state, navigation and the overall application layout.

Supabase acts as the backend service and provides three main functionalities:

**1. Authentication**

Supabase Auth manages user registration, email verification, login and authentication sessions. The application checks the current session before displaying the main dashboard.

**2. Database**

PostgreSQL stores user-generated information such as journal entries, moods, gratitude records, dreams, memories and milestones.

Each user-owned record is associated with a user ID. Row Level Security policies are configured to restrict access to records based on the authenticated user's ID.

**3. Storage**

Supabase Storage handles image uploads for the Dream World. Images are stored in a private storage bucket, and their storage paths are saved in the corresponding database records. Signed URLs are generated when images need to be displayed.

### Application Data Flow

The general flow of the application is:

1. A user opens the application.
2. Supabase checks the authentication session.
3. If the user is authenticated, the main application interface is displayed.
4. The selected React component retrieves the relevant data from Supabase.
5. When a user creates, edits or deletes an entry, the corresponding database operation is performed.
6. The interface updates to reflect the latest data.
7. Selected browser-side data is maintained using localStorage as a fallback.

## Database Design

The application uses PostgreSQL tables managed through Supabase.

The main tables include:

| Table | Purpose |
|---|---|
| `profiles` | Stores user profile information associated with authentication accounts. |
| `journal_entries` | Stores personal journal entries. |
| `mood_entries` | Stores daily mood records. |
| `gratitude_entries` | Stores gratitude journal entries. |
| `dreams` | Stores vision-board entries, descriptions, categories and image paths. |
| `memories` | Stores personal memories. |
| `journey_entries` | Stores personal milestones and progress records. |
| `inner_mood_entries` | Stores mood records for the Inner World section. |
| `future_letters` | Stores letters written to the future self. |
| `favorite_affirmations` | Stores affirmations saved by users. |

User-specific tables contain a `user_id` field that associates records with the corresponding authenticated account.

Row Level Security (RLS) policies are enabled on the relevant tables. These policies use the authenticated user's ID to control which records can be accessed or modified.

## Authentication and Security

Supabase Authentication is used to manage user accounts and sessions.

The application uses a Supabase publishable key for frontend initialization. Access to database records is controlled through Row Level Security policies rather than relying on frontend restrictions alone.

The Dream World uses a private Supabase Storage bucket. Storage policies restrict access to objects stored within the authenticated user's folder.

Environment variables are used to configure the Supabase connection. Sensitive credentials, such as service-role keys and database passwords, should never be included in frontend code or committed to the repository.

## Project Structure

The project is organized into reusable React components, shared configuration and styling files.

```text
as-within-so-without/
│
├── public/
│   └── deux-notes.mp3
│
├── src/
│   ├── components/
│   │   ├── AuthScreen.tsx
│   │   ├── AuthScreen.css
│   │   ├── HomeDashboard.tsx
│   │   ├── HomeDashboard.css
│   │   ├── GratitudeSection.tsx
│   │   ├── GratitudeSection.css
│   │   ├── DreamWorld.tsx
│   │   ├── DreamWorld.css
│   │   ├── UniverseSurprises.tsx
│   │   ├── UniverseSurprises.css
│   │   ├── InnerWorld.tsx
│   │   ├── InnerWorld.css
│   │   ├── BecomingJourney.tsx
│   │   └── BecomingJourney.css
│   │
│   ├── lib/
│   │   └── supabase.ts
│   │
│   ├── App.tsx
│   ├── AppPages.css
│   └── main.tsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

### Important Files

- `App.tsx`: Handles application-level navigation, authentication state, page rendering and the global music player.
- `AuthScreen.tsx`: Implements the authentication interface.
- `HomeDashboard.tsx`: Handles the home dashboard, daily mood tracking and journal functionality.
- `GratitudeSection.tsx`: Implements gratitude entry management.
- `DreamWorld.tsx`: Handles vision-board functionality and image uploads.
- `UniverseSurprises.tsx`: Implements memory management.
- `InnerWorld.tsx`: Handles personal reflection, mood records, future letters and favourite affirmations.
- `BecomingJourney.tsx`: Implements milestone and progress tracking.
- `supabase.ts`: Initializes the Supabase client.
- `AppPages.css`: Contains the shared application layout and navigation styling.

## Installation and Setup

Follow these steps to run the application locally.

### Prerequisites

- Node.js
- npm
- Git
- A Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/utkgit-ctrl/as-within-so-without.git
```

### 2. Navigate to the project directory

```bash
cd as-within-so-without
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory of the project.

Add the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the credentials from your Supabase project.

### 5. Configure Supabase

The application requires a Supabase project with the following configuration:

- Required PostgreSQL tables and columns.
- Row Level Security policies.
- Email authentication enabled.
- A private Storage bucket named `dream-images`.
- Appropriate Storage access policies.

### 6. Start the development server

```bash
npm run dev
```

Vite starts the local development server. Open the URL displayed in the terminal to access the application.

### 7. Create a production build

```bash
npm run build
```

The production-ready files are generated in the `dist` directory.

## Current Implementation and Future Scope

The current implementation includes the main application sections, authentication, database integration, user-specific data access and Dream World image storage.

Future improvements may include:

- More detailed mood and journaling analytics.
- Data export and backup functionality.
- Additional personalization options.
- Improved accessibility and performance.
- Additional visualization and progress-tracking features.

## Repository

GitHub: https://github.com/utkgit-ctrl/as-within-so-without

## Author

Developed as a personal project to explore modern frontend development, TypeScript, backend integration, authentication, relational database management and cloud storage using React and Supabase.
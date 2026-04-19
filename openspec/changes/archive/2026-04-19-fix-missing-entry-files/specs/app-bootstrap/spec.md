## ADDED Requirements

### Requirement: Application can be bootstrapped
The system SHALL provide the necessary entry files to bootstrap and launch the React application in a browser.

#### Scenario: Vite dev server loads application
- **WHEN** user starts the Vite development server with `npm run dev`
- **THEN** the server shall successfully compile and serve the application at `http://localhost:5173/`

#### Scenario: Browser renders application
- **WHEN** user navigates to `http://localhost:5173/` in a browser
- **THEN** the React application shall render without errors
- **AND** the ProjectList page shall be displayed as the default route

#### Scenario: Styles are applied
- **WHEN** application renders in the browser
- **THEN** all global styles from `src/styles/` shall be loaded and applied

### Requirement: HTML entry point exists
The system SHALL have a valid `index.html` file at the project root that serves as the Vite entry point.

#### Scenario: index.html has correct structure
- **WHEN** `index.html` exists in root directory
- **THEN** it shall contain a `<div id="root"></div>` element for React mounting
- **AND** it shall reference the `src/main.tsx` entry script

### Requirement: React entry point exists
The system SHALL have a valid `src/main.tsx` file that initializes and mounts the React application.

#### Scenario: main.tsx initializes React
- **WHEN** `src/main.tsx` is executed
- **THEN** it shall import and render the `<App />` component
- **AND** it shall use React 18's `createRoot` API for mounting
- **AND** it shall import global styles

# Interactive Wall Calendar

An offline-first, highly interactive period-tracking calendar built with React. Designed with a strict focus on premium user experience, this application features custom mobile touch gestures, multi-day drag-to-draft selection, and a zero-dependency local holiday parser.

## Source Code
Repository: https://github.com/kulasekharbura/Calendar

## Key Features

* **Multi-Day Drafting:** Click and drag (or tap and swipe) across dates and months to seamlessly create continuous periods.
* **Smart Pagination & Intent Locks:** Hovering near the edge of a month automatically flips the calendar page. A synchronous "Intent Lock" is implemented to completely eliminate infinite pagination loops during cross-month drafting.
* **Premium Mobile UX:** Bypasses native browser context menus to build a custom `setTimeout`-based Long Press gesture for mobile tooltips, ensuring a native-app feel within the browser.
* **Smart Tooltip Flipping:** Pure CSS logic detects when tooltips are in the first row and automatically flips them downwards to prevent container clipping.
* **Offline Holiday Parsing:** Parses raw `.ics` files natively in the browser without relying on external, latency-heavy APIs.
* **Persistent Storage:** Fully integrated with `localStorage` to save themes, notes, and drafted periods between sessions safely.
* **Fluid Theming:** Seamless Light and Dark modes managed via CSS variables and lifted React state.

## Architecture & Technical Decisions

While building this project, priority was given to performance, edge-case handling, and maintaining strict component architecture. 

### 1. Refs over State for Timers
To handle the high-frequency events of dragging, hovering, and long-pressing, `useRef` is utilized (e.g., `flipTimeoutRef`, `pressTimerRef`) instead of `useState`. This prevents React from triggering unnecessary re-renders during physical mouse or touch movements, keeping the UI strictly at 60fps.

### 2. The "Intent Lock" Pattern (Race Condition Prevention)
When auto-flipping months during a drag event, React's re-render cycle can cause infinite loop bugs if the cursor lands on another trigger zone. To solve this, a synchronous `canAutoFlipRef` locks the pagination the exact millisecond a flip occurs, forcing the user to intentionally move their cursor back to an active date to unlock it.

### 3. Derived State for Complex UI
Instead of duplicating the "Active Period" data into its own state variable (which risks data desynchronization), the `NotesPanel` component derives the active period directly from the master `periods` array using standard array methods. This ensures a single source of truth across the application.

### 4. Zero-Dependency Data Parsing
Instead of querying a public holiday API, which introduces CORS issues, API rate limits, and latency, the application bundles a static `indcal.ics` file. The component fetches and parses the raw text file locally, ensuring the calendar is immediately responsive and fully functional in offline environments.

## Tech Stack

* **Framework:** React 18 (Vite)
* **Date Manipulation:** date-fns
* **Icons:** lucide-react
* **Styling:** Pure CSS (CSS Variables, Flexbox, CSS Grid)

## Running the Project Locally

To run this project on your local machine, ensure you have Node.js installed, then follow these steps:

1. **Clone the repository:**
   git clone [https://github.com/kulasekharbura/Calendar.git](https://github.com/kulasekharbura/Calendar.git)
3. Navigate into the directory:
    cd Calendar
4. Install the dependencies:
    npm install
5. Start the development server:
    npm run dev
6. Open the application:
    Open your browser and navigate to the local host link provided in your terminal (typically http://localhost:5173).

# Form Builder - Exercise B

React Form Builder demonstrating integration of three state management domains: Redux, Context API, and React Router, with Supabase Backend-as-a-Service.


### State Domains Integration

1. **Redux (Global State)**
   - Manages form schema structure and form data
   - Implements optimistic updates with rollback mechanism
   - Uses memoized selectors to prevent unnecessary re-renders

2. **Context API (UI State)**
   - Split contexts: `ActiveFieldContext` and `DirtyContext`
   - Prevents re-render cascades by isolating UI concerns
   - Uses `useMemo` for referential stability

3. **React Router (URL State)**
   - Edit/preview modes stored in URL query parameters
   - Shareable URLs with browser history support
   - Mode persists across page refreshes

###Features

- **Optimistic Updates**: Schema changes update UI immediately, persist to Supabase asynchronously
- **Memoized Selectors**: Redux selectors use `createSelector` to prevent unnecessary recalculations
- **Context Splitting**: Separate contexts for active field and dirty flag to minimize re-renders
- **URL-Driven Modes**: Edit/preview mode encoded in URL for shareability
- **BaaS Integration**: Supabase handles schema persistence and form submissions

## Project Structure

src/
 
 state/
  formSlice.js                  # Redux store with optimistic updates
  context/FormUIContext.js      # Split contexts for UI state

hooks/
  useModeFromUrl.js             # Router state management
  useSchemaLifecycle.js         # Supabase integration

supabase/client.js              # Supabase client configuration

components/FormBuilder.js       # Main form component


## Setup

### Prerequisites

- Node.js and npm installed
- Supabase account

### Installation

```bash
npm install
```

### Supabase Configuration

1. Created a Supabase project at [supabase.com](https://supabase.com)
2. Ran the SQL schema from `supabase/schema.sql` in Supabase SQL Editor
3. Created `.env` file in project root:


5. started the development server:

```bash
npm start
```


## Usage

### Edit Mode

- Modify form title, field labels, and field types
- Changes are saved optimistically to Supabase
- Click fields to select and edit them

### Preview Mode

- View form as end users would see it
- Fill out form fields
- Submit to save data to Supabase `form_submissions` table

### URL State

- Switch modes using buttons or directly via URL:
  - Edit: `?mode=edit` (default)
  - Preview: `?mode=preview`
- URLs are shareable and maintain state on refresh

## Design Decisions

### State Domain Separation

- **Redux**: Global form schema and data (needs time-travel debugging, predictable updates)
- **Context**: UI state like active field selection (ephemeral, component-local concerns)
- **Router**: Navigation state (needs to be shareable via URL)

### Optimistic Updates

- Immediate UI feedback improves perceived performance
- Rollback mechanism handles network failures gracefully
- Trade-off: More complex error handling required

### Context Splitting

- Separate contexts prevent components from re-rendering when unrelated UI state changes

### Memoized Selectors

- `createSelector` prevents recalculating derived state on every render
- Only re-computes when input dependencies change
- Trade-off: Slightly more code, but essential for performance

## Tools

- React 19
- Redux Toolkit
- React Router
- Supabase
- Create React App


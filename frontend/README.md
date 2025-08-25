# Fantasy Football Frontend

React-based frontend application for fantasy football analysis and draft assistance.

## Features

- **Player Rankings**: View and filter players by position
- **Draft Assistant**: Get draft recommendations and strategy
- **Injury Updates**: Monitor player injury status
- **Schedule Analysis**: View NFL schedule and strength of schedule
- **Team Builder**: Build and manage your fantasy team
- **Analytics Dashboard**: Visualize player performance data

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm start
```

3. Build for production:
```bash
npm run build
```

## Technology Stack

- **React 18**: Modern React with hooks
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first CSS framework
- **Recharts**: Chart library for data visualization
- **Axios**: HTTP client for API calls
- **Lucide React**: Icon library

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # API service functions
├── hooks/         # Custom React hooks
├── utils/         # Utility functions
├── styles/        # Global styles and Tailwind config
└── App.js         # Main application component
```

## API Integration

The frontend connects to the backend API running on port 5501. The proxy is configured in package.json to handle CORS during development.

## Development

- Hot reloading enabled
- ESLint configuration included
- Responsive design with Tailwind CSS
- Component-based architecture

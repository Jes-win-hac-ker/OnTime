# MapTiler API Setup

To enable full road-following features in the OnTime Bus Tracker, you need a MapTiler API key.

## Getting a Free API Key

1. Go to [MapTiler Cloud](https://cloud.maptiler.com/)
2. Sign up for a free account
3. Create a new project
4. Copy your API key

## Setting Up the API Key

1. Create a `.env` file in the root directory of this project
2. Add the following line to the `.env` file:
   ```
   VITE_MAPTILER_API_KEY=your_actual_api_key_here
   ```
3. Replace `your_actual_api_key_here` with your actual MapTiler API key
4. Restart the development server

## Features Enabled with API Key

- **Road Snapping**: Bus locations automatically snap to the nearest road
- **Real Route Calculation**: Routes follow actual roads instead of direct lines
- **Accurate Distance & Duration**: Real-world routing data
- **Walking Routes**: When driving routes aren't available, walking routes are calculated

## Without API Key

The app will still work but with limited features:
- Simulated road-following paths
- Estimated distances and durations
- Basic location tracking

## Example .env file:
```
VITE_MAPTILER_API_KEY=sk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNrZXhhbXBsZSJ9.example
```

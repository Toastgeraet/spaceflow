## Brief overview
Guidelines for API-first development approach specific to the SpaceTraders Vue.js project, emphasizing the use of real API data over mock data and proper integration with the SpaceTraders API client.

## API data usage
- Always use the generated API client (src/client/sdk.gen.ts) and real SpaceTraders API endpoints instead of creating mock data
- Only use mock/placeholder data when explicitly requested by the user or when the API is unavailable during development
- Fetch real ship data using getMyShips() endpoint rather than hardcoding ship arrays
- Use proper error handling for all API calls with try/catch blocks
- Store API responses in reactive state (ref/reactive) for component updates

## Authentication and tokens
- Always use the active agent's token for authenticated API requests
- Pass tokens through component props or provide/inject pattern when needed
- Handle authentication failures gracefully with user-friendly error messages
- Store and retrieve agent tokens from localStorage as implemented in the login system

## Component data patterns
- Components that display game data should accept agent tokens as props
- Use Vue's composition API with computed properties for derived data from API responses
- Implement loading states while API requests are in progress
- Show appropriate messages when no data is available from the API

## API client integration
- Import specific functions from the generated API client rather than the entire module
- Use TypeScript types from types.gen.ts for proper type safety
- Follow the existing pattern of passing headers with Authorization bearer tokens
- Respect API rate limits and implement proper error handling for rate limit responses

## Development workflow
- Test components with real API data whenever possible
- Use the SpaceTraders API documentation as the source of truth for available endpoints and data structures
- Verify API responses match the expected TypeScript interfaces before implementation

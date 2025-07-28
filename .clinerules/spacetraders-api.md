## Brief overview
Guidelines for integrating with the SpaceTraders API in this Vue.js application, covering authentication, data handling, rate limiting, and API-specific patterns for the space trading game.

## API authentication and security
- Always use bearer token authentication with the AgentToken for secured endpoints
- Store authentication tokens securely and handle token refresh/expiration
- Never expose tokens in client-side code or logs
- Implement proper error handling for 401/403 authentication failures

## API integration patterns
- Use consistent base URL: https://api.spacetraders.io/v2
- Implement centralized API client with interceptors for common headers
- Follow RESTful conventions when interacting with endpoints
- Use TypeScript interfaces that match the OpenAPI schema definitions
- Implement proper pagination handling for list endpoints (page, limit parameters)

## Data modeling and state management
- Create TypeScript interfaces based on the OpenAPI schemas (Agent, Ship, Contract, System, etc.)
- Use Pinia stores for managing game state (ships, agent data, contracts, systems)
- Implement proper data normalization for related entities
- Cache frequently accessed static data (systems, waypoints, factions)

## Rate limiting and performance
- Implement rate limiting to respect API constraints
- Use proper cooldown handling for ship actions that trigger cooldowns
- Batch related API calls when possible to reduce request volume
- Implement retry logic with exponential backoff for failed requests

## Game-specific patterns
- Handle ship navigation states (DOCKED, IN_ORBIT, IN_TRANSIT) properly
- Implement proper error handling for game-specific errors (ship not at location, insufficient fuel, etc.)
- Use proper data structures for game entities (ships, cargo, waypoints, contracts)
- Handle real-time aspects like arrival times and cooldowns with proper timing logic

## Error handling
- Implement comprehensive error handling for all API endpoints
- Handle game-specific error codes and provide meaningful user feedback
- Log API errors appropriately for debugging while protecting sensitive information
- Implement fallback behaviors for network failures

## Offline-first considerations
- Cache essential game data in IndexedDB for offline access
- Implement background sync for actions that can be queued
- Handle connection loss gracefully with appropriate user feedback
- Store pending actions locally when offline

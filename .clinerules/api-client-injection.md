## Brief overview
Guidelines for using Vue's provide/inject mechanism for API client dependency injection in the SpaceTraders Vue.js project, ensuring centralized authentication and clean component architecture.

## API client setup
- Configure the API client in the App.vue component using client.setConfig() with the active agent's token
- Use provide('apiClient', client) in App.vue to make the configured client available to all descendant components
- Watch for active agent changes and reconfigure the client automatically to maintain authentication state

## Component API usage patterns
- Always inject the API client using inject<Client>('apiClient') instead of passing tokens as props
- Also inject the reactive agent state using inject<Ref<Agent | null>>('activeAgent') to watch for agent changes
- Pass the injected client to SDK functions using the client parameter: getMyShips({ client: apiClient })
- Remove agentToken props from components that make API calls - authentication is handled centrally
- Check for client availability before making API calls and handle gracefully if not available

## Reactive agent updates
- Components should watch the injected activeAgent for changes and automatically refetch data
- Use watch(activeAgent, callback, { immediate: true }) to trigger fetches on agent switch
- Guard the watch with if (activeAgent) to handle potential undefined injection
- Clear component data when agent becomes null or switches to prevent showing stale data

## Authentication flow
- App.vue is responsible for configuring the API client with the correct authentication headers
- Components should not manage tokens directly or pass them through props
- The injected client automatically includes the active agent's authentication for all API calls
- No manual header construction needed in individual components

## Dependency injection best practices
- Use TypeScript imports for proper typing: import type { Client } from '../client/client'
- Always check if the injected client exists before making API calls
- Components that use the API client should be descendants of App.vue in the component tree
- Avoid prop drilling for authentication - use the centralized injection pattern instead

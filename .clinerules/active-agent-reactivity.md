## Brief overview
Guidelines for implementing reactive agent state management in the SpaceTraders Vue.js project, ensuring all agent-related components and views automatically respond to active agent changes.

## Active agent state management
- All agent-related components, views, and actions should be reactively tied to the currently selected "active agent"
- Use a centralized reactive state (Pinia store or provide/inject) to manage the active agent across the entire application
- Components should automatically update their data and behavior when the active agent changes
- Avoid passing agent data down through multiple component layers when possible

## Component reactivity patterns
- Components should watch for active agent changes and refetch relevant data automatically
- Use Vue's computed properties to derive agent-specific data that updates when the active agent changes
- Implement automatic re-authentication and API calls when switching between agents
- Clear or reset component state appropriately when the active agent changes

## API integration with active agent
- All authenticated API calls should automatically use the active agent's token
- Components should not need to manually manage which agent token to use
- Implement reactive patterns where API calls are automatically retriggered when the active agent changes
- Handle cases where the active agent changes during ongoing API requests

## User experience considerations
- Provide clear visual indicators of which agent is currently active throughout the interface
- Ensure smooth transitions when switching between agents without jarring state changes
- Maintain consistent behavior across all views when the active agent changes
- Handle edge cases like network failures or invalid agent tokens gracefully

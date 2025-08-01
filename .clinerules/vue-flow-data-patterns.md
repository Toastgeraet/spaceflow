## Brief overview
Guidelines for managing data flow between Vue Flow nodes using Vue Flow's built-in composables and reactive patterns instead of Vue's provide/inject mechanism, ensuring proper node-to-node communication in graph-based interfaces.

## Vue Flow data management pattern
- Use `updateNodeData(nodeId, newData)` from `useVueFlow()` to update node data state
- Access connected node data using `useNodesData()` with connection tracking functions
- Use `useNodeConnections()` to track which nodes are connected to the current node
- Let Vue Flow handle the reactivity and state synchronization between connected nodes
- Avoid manual prop drilling or state management for node-specific data

## Node data update patterns
- Update node data from within the node component using `updateNodeData(props.id, dataObject)`
- Changes to node data automatically trigger reactive updates in connected nodes
- Use the node's `props.id` to identify which node to update
- Structure data updates as objects containing the specific properties to change
- Connected edges and nodes will automatically receive and react to data changes

## Reading connected node data
- Use `useNodeConnections({ handleType: 'target' })` to get incoming connections
- Use `useNodeConnections({ handleType: 'source' })` to get outgoing connections
- Access connected node data with `useNodesData(() => connections.value[0]?.source)`
- The data access is reactive and automatically updates when connected nodes change
- Use optional chaining (`?.`) when accessing connected node data to handle undefined states

## When to use Vue Flow patterns vs provide/inject
- Use Vue Flow patterns for node-to-node data communication in graph interfaces
- Vue Flow patterns are designed for connection-aware data flow and graph structures
- Use provide/inject for traditional component hierarchy data sharing (parent to deeply nested children)
- Vue Flow patterns automatically handle connection tracking and graph-based reactivity
- provide/inject would not understand node connections or graph relationships

## Edge and visual updates
- Update connected edge styles by getting edges with `getConnectedEdges(nodeId)`
- Iterate through connected edges and modify their `style` property directly
- Visual updates to edges should happen in response to node data changes
- Use the same event handlers that update node data to also update connected edge styling

## Brief overview
Strict adherence guidelines for working with the SpaceTraders API, emphasizing the importance of following the official API specification exactly without making assumptions or creating fictional endpoints.

## API documentation reference
- Always refer to the official SpaceTraders API specification at https://api.spacetraders.io/v2/documentation/json
- Never implement API calls without first verifying the endpoint exists in the official documentation
- Use the JSON specification as the single source of truth for all API interactions
- Bookmark and regularly reference the official documentation during development

## Endpoint verification practices
- Before implementing any API call, confirm the endpoint exists in the official spec
- Verify the correct HTTP method (GET, POST, PUT, DELETE) from the documentation
- Check required and optional parameters exactly as specified in the docs
- Validate response schemas match the official specification

## Anti-hallucination measures
- Never assume an API endpoint exists based on REST conventions or logical patterns
- Do not create fictional endpoints even if they seem like they should exist
- When uncertain about an API feature, always check the official documentation first
- If an endpoint doesn't exist in the spec, do not implement it or suggest workarounds

## Implementation standards
- Use exact parameter names and types as specified in the API documentation
- Follow the exact request/response structure defined in the specification
- Implement proper error handling based on documented error codes and responses
- Respect documented rate limits and authentication requirements

## Documentation workflow
- When working with new API endpoints, always start by reading the relevant section in the official spec
- Copy exact parameter names and types from the documentation when implementing interfaces
- Reference specific sections of the API documentation in code comments when helpful
- Keep the API documentation open as a reference during development sessions

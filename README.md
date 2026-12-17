# Code à Cuisine

**Your ingredients. Your preferences. Your next meal.**

Code à Cuisine is an AI-powered recipe generator and digital cookbook. It helps users discover meals based on ingredients they already have, their culinary preferences, and the number of people cooking and eating.

The project combines a reactive Angular frontend with an automated n8n backend, Google Gemini and a Supabase database. It is an educational and experimental full-stack project.

## Features

- Add, edit and remove ingredients with quantities and measurement units.
- Customize cuisine, dietary preferences, cooking time, portions and number of cooks.
- Generate three AI-powered recipe suggestions per successful request.
- View required and additional ingredients, detailed preparation steps and estimated nutritional information.
- Coordinate preparation steps between multiple cooks.
- Browse published recipes by cuisine in a paginated cookbook.
- Like recipes and display the five most popular recipes using reactive signals (once the Top 5 integration is added to the cookbook).
- Display loading animations and user-friendly error messages.
- Use a secondary Gemini model when the primary generation node fails.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Angular | Frontend framework and routing |
| TypeScript | Application logic and typed data models |
| Angular Signals | Reactive state management |
| RxJS / HttpClient | Asynchronous HTTP communication |
| HTML / SCSS | Responsive user interface |
| n8n | Backend workflow orchestration |
| Google Gemini | AI-powered recipe generation |
| Supabase / PostgreSQL | Recipe storage, access control and database functions |
| Hetzner | Self-hosted infrastructure |

## Architecture

```mermaid
flowchart TD
    A[Angular frontend] --> B[n8n webhook]
    B --> C[Validate request]
    C --> D[Extract and hash IP]
    D --> E[Supabase quota function]
    E --> F{Quota allowed?}
    F -->|No| G[HTTP 429]
    F -->|Yes| H[Primary Gemini model]
    H -->|Success| J[Prepare recipes]
    H -->|Node error| I[Fallback Gemini model]
    I -->|Success| J
    I -->|Node error| K[HTTP 503]
    J --> L[Save recipes in Supabase]
    L --> M[Return generated recipes]
    M --> A
    A -->|Read published recipes / submit likes| N[Supabase REST API]
```

The frontend communicates with n8n for recipe generation and directly with Supabase for cookbook data and likes. No separate custom application server is required.

## Recipe Generation

1. Enter available ingredients.
2. Select cooking preferences.
3. Submit the request with a unique request identifier.
4. n8n validates the request and checks the daily quotas.
5. Gemini generates structured recipe data. If the primary node fails, the fallback model is attempted.
6. n8n prepares and stores the recipes in Supabase.
7. Angular receives the response and navigates to the results page.

### Preferences

| Preference | Supported values |
| --- | --- |
| Ingredients | 1–30 entries |
| Units | g, pcs., ml |
| Cooks | 1–3 (backend-supported range) |
| Portions | 1–12 |
| Cooking time | Quick, Medium, Complex |
| Cuisine | German, Italian, Indian, Japanese, Gourmet, Fusion |
| Diet | Vegetarian, Vegan, Keto, No Preferences |

The AI prompt requests three distinct recipes, each using at least 70% of the supplied ingredient entries and no more than three additional food ingredients. Basic kitchen essentials such as water, salt, pepper and common oils are excluded from that additional-ingredient limit. The model is instructed to respect dietary preferences, available quantities and cooking time, and to coordinate tasks for multiple cooks.

These are generation instructions, not guarantees. Nutritional values, timing and dietary suitability should be checked by the user.

## Cookbook

Generated recipes are automatically published under the current database configuration. The cookbook provides cuisine-based browsing, recipe details, likes and client-side pagination with 15 recipes per page. The Top 5 ranking is designed to sort a copy of the shared recipe array by likes in descending order and react to changes in the shared signal.

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/generate` | Ingredient selection |
| `/preferences` | Cooking preferences |
| `/results` | Recipe suggestions |
| `/cookbook` | Cookbook overview |
| `/recipes/:cuisineType` | Recipes filtered by cuisine |
| `/recipe-view/:recipeName` | Recipe details (recipe UUID) |
| `/impressum` | Legal notice |
| `/privacy` | Privacy policy |

## Project Structure

Simplified structure based on the application components and services:

```text
src/
└── app/
    ├── components/ or pages/    # Application views and UI components
    ├── interfaces/
    │   ├── ingredient.ts
    │   ├── information-generate-recipe.ts
    │   └── recipe.interface.ts
    ├── services/
    │   ├── recipe-generation.ts
    │   └── recipe.ts
    └── app.routes.ts
```

`RecipeGenerationService` manages ingredients, preferences, generation state, webhook communication and recipe navigation. `RecipeService` retrieves published recipes, submits likes and updates local recipe state. Interfaces define the request, response, ingredient, nutrition and preparation-step structures.

## Getting Started

### Prerequisites

- Node.js and npm compatible with the Angular version in `package.json`
- Git
- An n8n instance
- A Google Gemini API credential
- A Supabase project

### Frontend setup

Clone your repository and install dependencies:

```bash
git clone <your-repository-url>
cd <repository-directory>
npm install
```

Configure the n8n webhook URL in `RecipeGenerationService` and the Supabase project URL and publishable key in `RecipeService`. Replace the test webhook with the production webhook when activating the workflow. For maintainability, these public configuration values can be moved to Angular environment files.

Start the development server:

```bash
npx ng serve
```

Open `http://localhost:4200` in your browser.

Create a production build:

```bash
npx ng build
```

Deploy the generated browser build to a static web server configured to serve the Angular entry point for client-side routes.

### Backend setup

- Create the Supabase tables and database functions described below using the project's SQL definitions.
- Import the n8n workflow export if available, or recreate the workflow using the architecture above.
- Configure Gemini credentials and both chat models, using the same generation prompt and structured output schema.
- Configure the Supabase backend credential and IP hashing secret in n8n.
- Configure the webhook, CORS and reverse proxy for the deployed frontend.
- Activate the workflow and test success, quota rejection, invalid requests and fallback failure.

The workflow export and database migration files are not included in this README; they are required to reproduce the complete backend.

## Database

| Table | Purpose |
| --- | --- |
| `recipes` | Recipe content, request IDs, nutrition, directions, likes and publication metadata |
| `daily_ip_quotas` | Daily request counts per pseudonymous IP hash |
| `daily_global_quotas` | Total daily generation request counts |

| Database function | Purpose |
| --- | --- |
| `check_and_reserve_quota` | Atomically checks and reserves daily request capacity |
| `increment_recipe_likes` | Atomically increments the like count of a published recipe |

Recipe ingredients, additional ingredients, nutrition and preparation steps are stored as JSONB. Published recipes are readable through the public API; recipe creation and quota management are restricted to the backend under the intended database permissions.

## API

### Generate recipes

`POST <n8n-production-webhook-url>`

Example request:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "ingredients": [
    { "id": "ingredient-1", "ingredient": "Pasta", "amount": 300, "unit": "g" },
    { "id": "ingredient-2", "ingredient": "Tomatoes", "amount": 250, "unit": "g" }
  ],
  "cooks": 2,
  "portions": 2,
  "cookingTime": "Medium",
  "cuisine": "Italian",
  "diet": "Vegetarian"
}
```

Successful responses contain `success`, `requestId` and a `recipes` array of complete recipe objects.

| HTTP status | Meaning |
| --- | --- |
| 200 | Recipe generation succeeded |
| 400 | Invalid request |
| 429 | Daily IP or global quota reached, or another rate limit |
| 503 | Both AI generation nodes failed, when the final error response node is configured |

## Rate Limiting and AI Fallback

The configured application quotas are three generation requests per IP per day and twelve requests globally per day. Quotas reset according to the Europe/Berlin calendar date. Each successful request is intended to produce three recipes. Failed AI attempts still consume a reserved request; the fallback does not reserve a second application quota.

The primary and fallback models use Google Gemini. The fallback handles node errors such as API failures and output parsing errors. A structured response containing `success: false` requires separate branching if it should also trigger the fallback. Both models share the same provider, so this is not protection against all provider-wide or project-wide outages.

## Security and Privacy

- Validate generation requests in the frontend and backend.
- Use HMAC-SHA-256 to pseudonymize IP addresses for quota tracking.
- Keep Gemini credentials, Supabase secret keys and hashing secrets on the backend.
- Use Supabase Row Level Security and database grants to restrict access.
- Use a publishable Supabase key in the frontend; it is not a secret.
- Send only the recipe-generation inputs to the AI model, not IP hashes or request headers.
- Configure n8n execution retention and review stored execution data.

IP hashes remain pseudonymous data. Production deployment requires verification of trusted proxy headers, IP normalization, access policies and logging behavior. The application's legal notice and privacy policy are available through the corresponding routes.

## Known Limitations and Roadmap

- Verify live generation and fallback behavior end to end.
- Ensure the results page uses the actual generated recipes rather than temporary cookbook data.
- Integrate and verify the Top 5 cookbook display.
- Align the frontend cook selector and request interface with the backend limit of three cooks.
- Add stronger semantic validation for AI-generated quantities, nutrition, dietary restrictions and recipe diversity.
- Handle structured AI failure responses and verify all error paths.
- Add persistent or server-side protection against repeated likes; the current component-local state is not an abuse prevention mechanism.
- Introduce server-side pagination as the recipe database grows.
- Improve reload behavior, request idempotency and automated testing.
- Maintain reproducible workflow exports and SQL migrations.

## Disclaimer

Code à Cuisine is an experimental learning project. AI-generated recipes may contain inaccurate quantities, cooking instructions, nutritional estimates or dietary classifications. Always verify allergens, food safety, cooking temperatures and suitability for individual dietary needs. The application is not a substitute for professional nutritional or medical advice.

## Author

**Thorben Schreyer** — TAS Development

Contact: [info@tas-development.de](mailto:info@tas-development.de)

## License

No license has been specified in this README. Refer to the repository's LICENSE file if one is provided. Public access to the repository does not itself grant permission to reuse or redistribute its contents.

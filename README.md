# AI Movie Insight Builder

A beautifully designed, full-stack Next.js application that fetches IMDb details and generates AI-driven audience sentiment summaries.

## Features
- **Real-Time Data Fetching**: Retrieves movie details, cast, and audience reviews directly via TMDB's API from IMDb IDs.
- **AI Sentiment Analysis**: Aggregates reviews using OpenAI to output concise summaries with "Positive", "Mixed", or "Negative" classifiers. (Includes a regex-based fallback if the API key is not configured).
- **Premium UI/UX**: Built with React, TailwindCSS, and Framer Motion for fully responsive, glassmorphic design and scroll-driven page transition animations.

## Tech Stack Rationale
- **Next.js 15 (App Router)**: Enables optimal server-side data fetching (Route Handlers) to keep external API keys completely hidden from the browser.
- **Tailwind CSS & Framer Motion**: Provides utility-first semantic styling coupled with performant rendering of complex UI transitions and hover states.
- **TypeScript**: Gives end-to-end type safety between the OMDB payload, AI summary outputs, and the frontend rendering.
- **Vitest**: Fast, simple unit testing compatible with modern ESM structure.

## Setup Instructions

### Prerequisites
Make sure `Node.js` (>=18) is installed on your local machine.

### Environment variables
Create a `.env.local` file at the root of the project with the following properties:

```env
TMDB_API_KEY="your_tmdb_api_key_here"
OPENAI_API_KEY="your_openai_api_key_here"
```

*Note: If `OPENAI_API_KEY` is omitted, the application will transparently use the mock-fallback text processing to generate the summary block.*

### Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

## Testing
Run the vitest unit test suite to verify the mock/summarization logic:
```bash
npm run test
```

## Deployment
1. Push your repository to GitHub.
2. Sign in to [Vercel](https://vercel.com/) and create a new project.
3. Import the Github repository.
4. **Important**: Under "Environment Variables", add:
   - `TMDB_API_KEY`
   - `OPENAI_API_KEY`
5. Click **Deploy**. The application is configured to build seamlessly with zero extra configuration.

## Assumptions
- The application assumes TMDB reviews correspond closely enough to generic "IMDb audience reviews" to form the baseline context.
- The UI handles mobile and desktop breakpoints gracefully relying primarily on Flexbox and modern CSS Grid architectures.

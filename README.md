# Data Story Scrollytelling

A client-side web app that transforms your data into interactive, scrollable stories with automatic analysis, charts, and natural language insights.

## Features

- **File Upload**: Drag-and-drop support for CSV, Excel (.xlsx), and JSON files
- **Auto EDA**: Automatic exploratory data analysis with statistics, distributions, correlations, and insights
- **Scrollytelling**: Beautiful narrative layout with sticky visualizations that update as you scroll
- **Prompt to Visual**: Natural language interface - ask questions like "histogram of revenue" or "sales by region"
- **Client-side Only**: Your data never leaves your browser

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- Recharts (charts)
- Framer Motion (animations)
- Zustand (state management)
- papaparse (CSV), xlsx (Excel)
- Fuse.js (fuzzy matching)

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```

3. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Upload Data**: Drag and drop a CSV, Excel, or JSON file onto the dropzone, or click to browse
2. **Or Try Sample Data**: Click "Load E-commerce Sample" to explore with demo data
3. **Explore the Story**: Scroll through the auto-generated narrative to see insights and charts
4. **Ask Questions**: Click the floating button to open the Prompt-to-Visual interface

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing/upload page
│   └── story/page.tsx     # Scrollytelling page
├── components/
│   ├── charts/            # Recharts visualizations
│   ├── prompt/            # Prompt-to-visual UI
│   ├── story/             # Scrollytelling components
│   ├── ui/                # Reusable UI primitives
│   └── upload/            # File upload components
├── lib/
│   ├── analysis/          # Statistics calculations
│   ├── data/              # Data normalization & type inference
│   ├── eda/               # EDA engine & narrative builder
│   ├── nlp/               # Prompt parser
│   └── parsers/           # File parsers (CSV, XLSX, JSON)
├── store/                 # Zustand state stores
├── types/                 # TypeScript type definitions
└── constants/             # Sample data & configuration
```

## Vercel Deployment

1. Push your code to a GitHub repository

2. Connect to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings

3. Deploy:
   - Click "Deploy"
   - No environment variables needed (client-side only)

4. Your app will be live at `your-project.vercel.app`

## Data Handling

- **File Size**: Datasets over 50,000 rows are automatically sampled
- **Privacy**: All processing happens in-browser; data is never sent to any server
- **Supported Formats**: CSV, Excel (.xlsx, .xls), JSON (array or object with array property)

## Sample Prompts

Try these in the Prompt-to-Visual interface:
- "histogram of total_amount"
- "breakdown by category"
- "sales over time"
- "quantity vs unit_price"
- "correlation matrix"

## License

MIT

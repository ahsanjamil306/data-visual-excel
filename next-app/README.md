# Manufacturing Process Analytics Dashboard

A Next.js application for uploading Excel files and visualizing manufacturing process data with interactive charts and analytics.

## Features

- **Excel File Upload**: Upload .xlsx or .xls files containing manufacturing process data
- **Interactive Visualizations**:
  - Bar charts for stage duration breakdown
  - Pie charts for time distribution by stage
  - Radar charts for process intensity mapping
  - Line charts for multi-product stage comparison
  - Comparative analysis with averages
- **Product-based Filtering**: Select and analyze individual products
- **Detailed Statistics**: View key metrics, percentages, and detailed data tables
- **Responsive Design**: Works on desktop and mobile devices
- **Dark Mode Support**: Automatic theme switching

## Data Format

The Excel file should have the following columns:

| Product Name | Dispensing | Blending | Granulation | Compression | Coating | Blistering | Printing | Packing | Transfer to wearhouse |
|--------------|------------|----------|-------------|-------------|---------|------------|----------|---------|---------------------|
| Product 1    | 3 hours    | half hour| 8 hours     | 2 days / 24hours | 2 days / 24 hours | 5 hours | 2 hours | 5 hours | 1.5 hours |

### Supported Time Formats:
- `X hours` (e.g., "3 hours", "8 hours")
- `X days / Y hours` (e.g., "2 days / 24 hours")
- `half hour` or `0.5 hours`
- Plain numbers (e.g., "3", "8.5")

## Getting Started

1. Navigate to the project directory:
```bash
cd next-app
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Click the upload area or drag and drop an Excel file
2. The dashboard will automatically parse and visualize the data
3. Use the product selector to switch between different products
4. Explore various charts and statistics:
   - **Key Metrics Cards**: Total production time, number of stages, longest stage
   - **Stage Duration Breakdown**: See how long each manufacturing stage takes
   - **Time Distribution**: Understand the percentage distribution across stages
   - **Process Intensity Map**: Visualize the intensity of each process stage
   - **Comparison Charts**: Compare current product with averages or other products
   - **Detailed Data Table**: View exact numbers and percentages

## Technologies Used

- **Next.js 16**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Interactive chart library
- **xlsx**: Excel file parsing
- **Lucide React**: Beautiful icons

## Chart Types

1. **Bar Chart**: Stage duration breakdown for individual products
2. **Pie Chart**: Percentage distribution of time across stages
3. **Radar Chart**: Multi-dimensional view of process intensity
4. **Line Chart**: Cross-product stage comparison
5. **Grouped Bar Chart**: Current vs average comparison

## Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
next-app/
├── app/
│   ├── page.tsx          # Main upload page with file handling
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   └── Dashboard.tsx     # Visualization dashboard component
└── public/               # Static assets
```

## Key Features Explained

### Smart Time Parsing
The application intelligently parses various time formats from your Excel file, converting them all to hours for consistent analysis.

### Multi-Product Support
Upload files with multiple products and compare them side-by-side with interactive charts.

### Responsive Analytics
All charts and tables are fully responsive and work seamlessly on different screen sizes.

### Visual Insights
Get instant insights into:
- Which stages take the longest time
- How time is distributed across the manufacturing process
- How different products compare
- Variance from average processing times

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## License

MIT

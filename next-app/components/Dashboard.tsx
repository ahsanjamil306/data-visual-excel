'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
} from 'recharts';
import { ProductData } from '@/app/page';

type DashboardProps = {
  data: ProductData[];
};

const COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#14b8a6', // teal
];

const STAGE_COLORS: { [key: string]: string } = {
  'Dispensing': '#3b82f6',
  'Blending': '#10b981',
  'Granulation': '#f59e0b',
  'Compression': '#ef4444',
  'Coating': '#8b5cf6',
  'Blistering': '#ec4899',
  'Printing': '#06b6d4',
  'Packing': '#f97316',
  'Transfer to warehouse': '#14b8a6',
};

export default function Dashboard({ data }: DashboardProps) {
  const [selectedProduct, setSelectedProduct] = useState<string>(data[0]?.productName || '');
  const [showAllProducts, setShowAllProducts] = useState<boolean>(false);

  const selectedProductData = data.find((p) => p.productName === selectedProduct);

  // Prepare data for stage comparison across all products
  const stageComparisonData = data[0]?.stages.map((_, stageIndex) => {
    const stageName = data[0].stages[stageIndex].stage;
    const dataPoint: any = { stage: stageName };

    data.forEach((product) => {
      dataPoint[product.productName] = product.stages[stageIndex].hours;
    });

    return dataPoint;
  }) || [];

  // Prepare data for total hours comparison
  const totalHoursData = data.map((product) => ({
    name: product.productName,
    hours: product.totalHours,
  }));

  // Prepare pie chart data for selected product
  const pieChartData = selectedProductData?.stages.map((stage) => ({
    name: stage.stage,
    value: stage.hours,
  })) || [];

  // Prepare radar chart data for selected product
  const radarData = selectedProductData?.stages.map((stage) => ({
    stage: stage.stage,
    hours: stage.hours,
    fullMark: Math.max(...(selectedProductData?.stages.map(s => s.hours) || [100])),
  })) || [];

  // Calculate statistics
  const avgHoursPerStage = selectedProductData?.stages.map((stage) => {
    const total = data.reduce((sum, product) => {
      const productStage = product.stages.find(s => s.stage === stage.stage);
      return sum + (productStage?.hours || 0);
    }, 0);
    return {
      stage: stage.stage,
      average: total / data.length,
      current: stage.hours,
    };
  }) || [];

  return (
    <div className="space-y-6">
      {/* View Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Product
            </label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              disabled={showAllProducts}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {data.map((product) => (
                <option key={product.productName} value={product.productName}>
                  {product.productName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {showAllProducts ? 'All Products View' : 'Single Product View'}
            </span>
            <button
              onClick={() => setShowAllProducts(!showAllProducts)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showAllProducts ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showAllProducts ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Conditional Rendering Based on View Mode */}
      {showAllProducts ? (
        <>
          {/* All Products Collective Performance */}
          <AllProductsView data={data} stageComparisonData={stageComparisonData} totalHoursData={totalHoursData} />
        </>
      ) : (
        <>
          {/* Single Product View */}
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Total Production Time</h3>
          <p className="text-3xl font-bold mt-2">{selectedProductData?.totalHours.toFixed(1)} hrs</p>
          <p className="text-sm opacity-75 mt-1">
            {(selectedProductData?.totalHours || 0 / 24).toFixed(1)} days
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Number of Stages</h3>
          <p className="text-3xl font-bold mt-2">{selectedProductData?.stages.length}</p>
          <p className="text-sm opacity-75 mt-1">Manufacturing processes</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Longest Stage</h3>
          <p className="text-3xl font-bold mt-2">
            {selectedProductData?.stages.reduce((max, stage) =>
              stage.hours > max.hours ? stage : max
            ).stage.split(' ')[0]}
          </p>
          <p className="text-sm opacity-75 mt-1">
            {selectedProductData?.stages.reduce((max, stage) =>
              stage.hours > max.hours ? stage : max
            ).hours.toFixed(1)} hours
          </p>
        </div>
      </div>

      {/* Stage Breakdown - Bar Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Stage Duration Breakdown - {selectedProductData?.productName}
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={selectedProductData?.stages}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="stage"
              angle={-45}
              textAnchor="end"
              height={120}
              interval={0}
            />
            <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="hours" fill="#3b82f6" name="Duration (hours)">
              {selectedProductData?.stages.map((stage, index) => (
                <Cell key={`cell-${index}`} fill={STAGE_COLORS[stage.stage] || COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Stage Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Time Distribution by Stage
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={STAGE_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Process Intensity Map
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="stage" />
              <PolarRadiusAxis />
              <Radar
                name="Hours"
                dataKey="hours"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison with Average */}
      {data.length > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Current Product vs Average (All Products)
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={avgHoursPerStage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="stage"
                angle={-45}
                textAnchor="end"
                height={120}
                interval={0}
              />
              <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="current" fill="#3b82f6" name="Current Product" />
              <Bar dataKey="average" fill="#10b981" name="Average" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* All Products Comparison */}
      {data.length > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Total Production Time - All Products
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={totalHoursData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: 'Total Hours', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="hours" fill="#8b5cf6" name="Total Hours">
                {totalHoursData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stage Comparison Across Products */}
      {data.length > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Stage Comparison Across All Products
          </h2>
          <ResponsiveContainer width="100%" height={500}>
            <LineChart data={stageComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="stage"
                angle={-45}
                textAnchor="end"
                height={120}
                interval={0}
              />
              <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              {data.map((product, index) => (
                <Line
                  key={product.productName}
                  type="monotone"
                  dataKey={product.productName}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Detailed Stage Data - {selectedProductData?.productName}
        </h2>
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Stage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Duration (hours)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Duration (days)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                % of Total
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {selectedProductData?.stages.map((stage, index) => (
              <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {stage.stage}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                  {stage.hours.toFixed(1)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                  {(stage.hours / 24).toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                  {((stage.hours / (selectedProductData?.totalHours || 1)) * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
            <tr className="bg-gray-50 dark:bg-gray-700 font-bold">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                TOTAL
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                {selectedProductData?.totalHours.toFixed(1)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                {((selectedProductData?.totalHours || 0) / 24).toFixed(2)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                100%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
        </>
      )}
    </div>
  );
}

// All Products Collective View Component
type AllProductsViewProps = {
  data: ProductData[];
  stageComparisonData: any[];
  totalHoursData: any[];
};

function AllProductsView({ data, stageComparisonData, totalHoursData }: AllProductsViewProps) {
  // Calculate overall statistics
  const totalProducts = data.length;
  const avgTotalHours = data.reduce((sum, p) => sum + p.totalHours, 0) / data.length;
  const maxTotalHours = Math.max(...data.map(p => p.totalHours));
  const minTotalHours = Math.min(...data.map(p => p.totalHours));

  // Find most time-consuming stage across all products
  const stageAverages = stageComparisonData.map(stage => {
    const stageData = { ...stage };
    delete stageData.stage;
    const values = Object.values(stageData) as number[];
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    return { stage: stage.stage, average: avg };
  });
  const longestStage = stageAverages.reduce((max, curr) => curr.average > max.average ? curr : max);

  // Prepare data for stacked bar chart
  const stackedData = data.map(product => {
    const productData: any = { name: product.productName };
    product.stages.forEach(stage => {
      productData[stage.stage] = stage.hours;
    });
    return productData;
  });

  return (
    <>
      {/* Overall Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Total Products</h3>
          <p className="text-3xl font-bold mt-2">{totalProducts}</p>
          <p className="text-sm opacity-75 mt-1">In production</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Avg Production Time</h3>
          <p className="text-3xl font-bold mt-2">{avgTotalHours.toFixed(1)} hrs</p>
          <p className="text-sm opacity-75 mt-1">{(avgTotalHours / 24).toFixed(1)} days</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Time Range</h3>
          <p className="text-3xl font-bold mt-2">{minTotalHours.toFixed(1)} - {maxTotalHours.toFixed(1)}</p>
          <p className="text-sm opacity-75 mt-1">Hours (min - max)</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium opacity-90">Longest Avg Stage</h3>
          <p className="text-3xl font-bold mt-2">{longestStage.stage.split(' ')[0]}</p>
          <p className="text-sm opacity-75 mt-1">{longestStage.average.toFixed(1)} hours avg</p>
        </div>
      </div>

      {/* Total Production Time Comparison */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Total Production Time - All Products Comparison
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={totalHoursData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: 'Total Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="hours" fill="#8b5cf6" name="Total Hours">
              {totalHoursData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stacked Bar Chart - All Products */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Stage Breakdown - All Products (Stacked)
        </h2>
        <ResponsiveContainer width="100%" height={500}>
          <BarChart data={stackedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            {data[0]?.stages.map((stage, index) => (
              <Bar
                key={stage.stage}
                dataKey={stage.stage}
                stackId="a"
                fill={STAGE_COLORS[stage.stage] || COLORS[index % COLORS.length]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stage Comparison Line Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Stage Duration Comparison - All Products
        </h2>
        <ResponsiveContainer width="100%" height={500}>
          <LineChart data={stageComparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="stage"
              angle={-45}
              textAnchor="end"
              height={120}
              interval={0}
            />
            <YAxis label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            {data.map((product, index) => (
              <Line
                key={product.productName}
                type="monotone"
                dataKey={product.productName}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Average Time per Stage */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Average Time per Stage (Across All Products)
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={stageAverages}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="stage"
              angle={-45}
              textAnchor="end"
              height={120}
              interval={0}
            />
            <YAxis label={{ value: 'Average Hours', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="average" fill="#3b82f6" name="Average Duration (hours)">
              {stageAverages.map((stage, index) => (
                <Cell key={`cell-${index}`} fill={STAGE_COLORS[stage.stage] || COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Products Performance Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          All Products Performance Summary
        </h2>
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Product Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Total Hours
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Total Days
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Longest Stage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Shortest Stage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Efficiency vs Avg
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {data.map((product, index) => {
              const longestStage = product.stages.reduce((max, stage) =>
                stage.hours > max.hours ? stage : max
              );
              const shortestStage = product.stages.reduce((min, stage) =>
                stage.hours < min.hours ? stage : min
              );
              const efficiency = ((avgTotalHours / product.totalHours) * 100).toFixed(1);
              const isEfficient = product.totalHours <= avgTotalHours;

              return (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {product.productName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {product.totalHours.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {(product.totalHours / 24).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {longestStage.stage} ({longestStage.hours.toFixed(1)}h)
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {shortestStage.stage} ({shortestStage.hours.toFixed(1)}h)
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`font-medium ${isEfficient ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {efficiency}% {isEfficient ? '✓' : '✗'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Detailed Stage Comparison Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          Detailed Stage Comparison - All Products
        </h2>
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider sticky left-0 bg-gray-50 dark:bg-gray-700">
                Stage
              </th>
              {data.map((product) => (
                <th key={product.productName} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {product.productName}
                </th>
              ))}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider bg-blue-50 dark:bg-blue-900">
                Average
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {stageComparisonData.map((stageRow, index) => {
              const stageName = stageRow.stage;
              const values = data.map(product => {
                const stage = product.stages.find(s => s.stage === stageName);
                return stage?.hours || 0;
              });
              const avg = values.reduce((sum, val) => sum + val, 0) / values.length;

              return (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white sticky left-0 bg-white dark:bg-gray-800">
                    {stageName}
                  </td>
                  {data.map((product) => {
                    const stage = product.stages.find(s => s.stage === stageName);
                    const hours = stage?.hours || 0;
                    return (
                      <td key={product.productName} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {hours.toFixed(1)}h
                      </td>
                    );
                  })}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900">
                    {avg.toFixed(1)}h
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

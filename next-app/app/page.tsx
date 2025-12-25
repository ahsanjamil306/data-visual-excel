'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload } from 'lucide-react';
import Dashboard from '@/components/Dashboard';

export type ProcessStage = {
  stage: string;
  hours: number;
};

export type ProductData = {
  productName: string;
  stages: ProcessStage[];
  totalHours: number;
};

export default function Home() {
  const [data, setData] = useState<ProductData[]>([]);
  const [fileName, setFileName] = useState<string>('');

  const parseTimeToHours = (timeStr: string): number => {
    if (!timeStr) return 0;

    const lowerStr = timeStr.toLowerCase().trim();

    // Handle "X days / Y hours" format
    if (lowerStr.includes('days') || lowerStr.includes('day')) {
      const daysMatch = lowerStr.match(/(\d+)\s*days?/);
      const hoursMatch = lowerStr.match(/(\d+)\s*hours?/);
      const days = daysMatch ? parseInt(daysMatch[1]) : 0;
      const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
      return days * 24 + hours;
    }

    // Handle "X minutes" format - convert to hours
    if (lowerStr.includes('minute')) {
      const match = lowerStr.match(/(\d+\.?\d*)\s*minutes?/);
      return match ? parseFloat(match[1]) / 60 : 0;
    }

    // Handle "X hours" format
    if (lowerStr.includes('hour')) {
      const match = lowerStr.match(/(\d+\.?\d*)/);
      return match ? parseFloat(match[1]) : 0;
    }

    // Handle "half hour" or similar
    if (lowerStr.includes('half')) {
      return 0.5;
    }

    // Try to parse as a number
    const num = parseFloat(lowerStr);
    return isNaN(num) ? 0 : num;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const binaryStr = event.target?.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const processedData: ProductData[] = jsonData.map((row: any) => {
        const stages: ProcessStage[] = [
          { stage: 'Dispensing', hours: parseTimeToHours(row['Dispensing']) },
          { stage: 'Blending', hours: parseTimeToHours(row['Blending']) },
          { stage: 'Granulation', hours: parseTimeToHours(row['Granulation']) },
          { stage: 'Compression', hours: parseTimeToHours(row['Compression']) },
          { stage: 'Coating', hours: parseTimeToHours(row['Coating']) },
          { stage: 'Blistering', hours: parseTimeToHours(row['Blistering']) },
          { stage: 'Printing', hours: parseTimeToHours(row['Printing']) },
          { stage: 'Packing', hours: parseTimeToHours(row['Packing']) },
          { stage: 'Transfer to warehouse', hours: parseTimeToHours(row['Transfer to wearhouse']) },
        ];

        const totalHours = stages.reduce((sum, stage) => sum + stage.hours, 0);

        return {
          productName: row['Product Name'] || 'Unknown Product',
          stages,
          totalHours,
        };
      });

      setData(processedData);
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            Manufacturing Process Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Upload your Excel file to visualize production data
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-8">
          <label
            htmlFor="file-upload"
            className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-12 h-12 mb-4 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Excel files (.xlsx, .xls)
              </p>
              {fileName && (
                <p className="mt-4 text-sm font-medium text-green-600 dark:text-green-400">
                  Uploaded: {fileName}
                </p>
              )}
            </div>
            <input
              id="file-upload"
              type="file"
              className="hidden"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
            />
          </label>
        </div>

        {data.length > 0 && <Dashboard data={data} />}
      </div>
    </div>
  );
}

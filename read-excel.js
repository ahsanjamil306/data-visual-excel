const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'data_example_expanded.xlsx');
const workbook = XLSX.readFile(filePath);
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(worksheet);

console.log('Column names:', Object.keys(data[0]));
console.log('\nSample data:');
console.log(JSON.stringify(data, null, 2));

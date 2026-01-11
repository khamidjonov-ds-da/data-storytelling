import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export type ParseResult = {
  data: Record<string, unknown>[];
  columns: string[];
};

export async function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (results) => {
        const data = results.data as Record<string, unknown>[];
        const columns = results.meta.fields || [];
        resolve({ data, columns });
      },
      error: (error) => {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      },
    });
  });
}

export async function parseXLSX(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: null }) as Record<string, unknown>[];

        const columns = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
        resolve({ data: jsonData, columns });
      } catch (error) {
        reject(new Error(`XLSX parsing failed: ${error}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export async function parseJSON(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        let data: Record<string, unknown>[];
        if (Array.isArray(parsed)) {
          data = parsed;
        } else if (typeof parsed === 'object' && parsed !== null) {
          const arrayKey = Object.keys(parsed).find(key => Array.isArray(parsed[key]));
          if (arrayKey) {
            data = parsed[arrayKey];
          } else {
            data = [parsed];
          }
        } else {
          throw new Error('Invalid JSON structure');
        }

        const columns = data.length > 0 ? Object.keys(data[0]) : [];
        resolve({ data, columns });
      } catch (error) {
        reject(new Error(`JSON parsing failed: ${error}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export async function parseFile(file: File): Promise<ParseResult> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'csv':
      return parseCSV(file);
    case 'xlsx':
    case 'xls':
      return parseXLSX(file);
    case 'json':
      return parseJSON(file);
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

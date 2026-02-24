import { Employee, ApiResponse } from "@/types";

export function parseSalary(salary: string): number {
  return Number(salary.replace(/[$,]/g, ""));
}

export function parseApiData(data: ApiResponse): Employee[] {
  return data.TABLE_DATA.data.map((row) => ({
    name: row[0],
    position: row[1],
    city: row[2],
    employeeId: row[3],
    startDate: row[4],
    salary: row[5],
    salaryNumber: parseSalary(row[5]),
  }));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export const cityCoordinates: Record<string, [number, number]> = {
  Edinburgh: [55.9533, -3.1883],
  Tokyo: [35.6762, 139.6503],
  "San Francisco": [37.7749, -122.4194],
  "New York": [40.7128, -74.006],
  London: [51.5074, -0.1278],
  Sidney: [-33.8688, 151.2093],
  Singapore: [1.3521, 103.8198],
};

export function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 55%)`;
}

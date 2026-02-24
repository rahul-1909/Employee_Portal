export interface Employee {
  name: string;
  position: string;
  city: string;
  employeeId: string;
  startDate: string;
  salary: string;
  salaryNumber: number;
}

export interface ApiResponse {
  TABLE_DATA: {
    data: string[][];
  };
}

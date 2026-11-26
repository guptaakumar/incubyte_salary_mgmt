export interface Employee {
  id: number;
  employee_number: string;
  full_name: string;
  job_title: string;
  department: string | null;
  country: string;
  salary: number;
  currency_code: string;
  hire_date: string | null;
  email: string | null;
}

export interface EmployeeInput {
  employee_number: string;
  full_name: string;
  job_title: string;
  department: string;
  country: string;
  salary: number;
  currency_code: string;
  hire_date: string;
  email: string;
}

export interface EmployeePage {
  employees: Employee[];
  meta: {
    page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
}

export interface Metadata {
  countries: string[];
  job_titles: string[];
}

export interface SalarySummary {
  currency_code: string;
  headcount: number;
  minimum_salary: number;
  maximum_salary: number;
  average_salary: number;
}

export interface JobTitleAverage {
  job_title: string;
  currency_code: string;
  average_salary: number;
}

export interface CountryInsights {
  country: string;
  total_employees: number;
  salary_summary: SalarySummary[];
  job_title_averages: JobTitleAverage[];
}

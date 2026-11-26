import type {
  CountryInsights,
  Employee,
  EmployeeInput,
  EmployeePage,
  Metadata,
} from "./types";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message =
      body?.errors && typeof body.errors === "object"
        ? Object.entries(body.errors)
            .map(([field, messages]) => `${field}: ${(messages as string[]).join(", ")}`)
            .join("; ")
        : body?.error ?? `Request failed (${response.status})`;
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getEmployees(
  filters: { page: number; perPage: number; q: string; country: string; jobTitle: string },
  signal?: AbortSignal,
): Promise<EmployeePage> {
  const params = new URLSearchParams({
    page: String(filters.page),
    per_page: String(filters.perPage),
  });
  if (filters.q) params.set("q", filters.q);
  if (filters.country) params.set("country", filters.country);
  if (filters.jobTitle) params.set("job_title", filters.jobTitle);
  return request<EmployeePage>(`/employees?${params}`, { signal });
}

export function getMetadata(signal?: AbortSignal): Promise<Metadata> {
  return request<Metadata>("/metadata", { signal });
}

export function getInsights(
  country: string,
  jobTitle: string,
  signal?: AbortSignal,
): Promise<CountryInsights> {
  const params = new URLSearchParams({ country });
  if (jobTitle) params.set("job_title", jobTitle);
  return request<CountryInsights>(`/insights?${params}`, { signal });
}

export function createEmployee(input: EmployeeInput): Promise<Employee> {
  return request<Employee>("/employees", {
    method: "POST",
    body: JSON.stringify({ employee: input }),
  });
}

export function updateEmployee(id: number, input: EmployeeInput): Promise<Employee> {
  return request<Employee>(`/employees/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ employee: input }),
  });
}

export function deleteEmployee(id: number): Promise<void> {
  return request<void>(`/employees/${id}`, { method: "DELETE" });
}

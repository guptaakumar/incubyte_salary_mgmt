import { afterEach, describe, expect, it, vi } from "vitest";
import { createEmployee, getEmployees } from "./api";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("employee API", () => {
  it("sends pagination and active filters to the employee endpoint", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({
        employees: [],
        meta: { page: 2, per_page: 25, total_count: 30, total_pages: 2 },
      }), { status: 200 }),
    );

    await getEmployees({
      page: 2,
      perPage: 25,
      q: "Alex Morgan",
      country: "Canada",
      jobTitle: "Software Engineer",
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const url = new URL(String(fetchMock.mock.calls[0][0]), "http://localhost");
    expect(url.pathname).toBe("/api/employees");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("per_page")).toBe("25");
    expect(url.searchParams.get("q")).toBe("Alex Morgan");
    expect(url.searchParams.get("country")).toBe("Canada");
    expect(url.searchParams.get("job_title")).toBe("Software Engineer");
  });

  it("surfaces field validation messages returned by the API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ errors: { full_name: ["can't be blank"] } }), { status: 422 }),
    );

    await expect(createEmployee({
      employee_number: "EMP00001",
      full_name: "",
      job_title: "Engineer",
      department: "",
      country: "Canada",
      salary: 90_000,
      currency_code: "CAD",
      hire_date: "",
      email: "",
    })).rejects.toThrow("full_name: can't be blank");
  });
});

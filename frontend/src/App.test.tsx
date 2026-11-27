import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "./api";
import App from "./App";
import type { Employee, EmployeePage } from "./types";

vi.mock("./api", () => ({
  getEmployees: vi.fn(),
  getMetadata: vi.fn(),
  getInsights: vi.fn(),
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
  deleteEmployee: vi.fn(),
}));

const employee: Employee = {
  id: 1,
  employee_number: "EMP00001",
  full_name: "Alex Morgan",
  job_title: "Software Engineer",
  department: "Engineering",
  country: "Canada",
  salary: 90_000,
  currency_code: "CAD",
  hire_date: "2022-01-15",
  email: "alex@example.org",
};

const employeePage: EmployeePage = {
  employees: [employee],
  meta: { page: 1, per_page: 25, total_count: 1, total_pages: 1 },
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("employee directory", () => {
  const mockDashboardData = () => {
    vi.mocked(api.getMetadata).mockResolvedValue({
      countries: ["Canada"],
      job_titles: ["Software Engineer"],
    });
    vi.mocked(api.getEmployees).mockResolvedValue(employeePage);
    vi.mocked(api.getInsights).mockResolvedValue({
      country: "Canada",
      total_employees: 1,
      salary_summary: [{
        currency_code: "CAD",
        headcount: 1,
        minimum_salary: 90_000,
        maximum_salary: 90_000,
        average_salary: 90_000,
      }],
      job_title_averages: [{
        job_title: "Software Engineer",
        currency_code: "CAD",
        average_salary: 90_000,
      }],
    });
  };

  it("creates an employee from the UI with a numeric salary", async () => {
    const user = userEvent.setup();
    mockDashboardData();
    vi.mocked(api.createEmployee).mockResolvedValue(employee);

    render(<App />);
    expect(await screen.findByText("Alex Morgan")).toBeInTheDocument();
    await waitFor(() => {
      expect(api.getInsights).toHaveBeenCalledWith("Canada", "", expect.any(AbortSignal));
    });

    await user.click(screen.getByRole("button", { name: "Add employee" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Employee number/), "DEMO0001");
    await user.type(within(dialog).getByLabelText(/Full name/), "Jordan Demo");
    await user.type(within(dialog).getByLabelText(/Job title/), "Product Manager");
    await user.type(within(dialog).getByLabelText(/Country/), "Canada");
    await user.type(within(dialog).getByLabelText(/Annual salary/), "123456.78");
    await user.click(within(dialog).getByRole("combobox", { name: /Currency/ }));
    await user.click(screen.getByRole("option", { name: "CAD" }));
    await user.click(within(dialog).getByRole("button", { name: "Add employee" }));

    await waitFor(() => {
      expect(api.createEmployee).toHaveBeenCalledWith(expect.objectContaining({
        employee_number: "DEMO0001",
        full_name: "Jordan Demo",
        salary: 123456.78,
        currency_code: "CAD",
      }));
    });
    expect(await screen.findByText("Jordan Demo was added.")).toBeInTheDocument();
  });

  it("updates an existing employee", async () => {
    const user = userEvent.setup();
    mockDashboardData();
    vi.mocked(api.updateEmployee).mockResolvedValue({
      ...employee,
      department: "Platform",
    });

    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Edit Alex Morgan" }));

    const dialog = screen.getByRole("dialog");
    const department = within(dialog).getByLabelText(/Department/);
    await user.clear(department);
    await user.type(department, "Platform");
    await user.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(api.updateEmployee).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ department: "Platform" }),
      );
    });
    expect(await screen.findByText("Alex Morgan’s record was updated.")).toBeInTheDocument();
  });

  it("deletes an employee after confirmation", async () => {
    const user = userEvent.setup();
    mockDashboardData();
    vi.mocked(api.deleteEmployee).mockResolvedValue();

    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Delete Alex Morgan" }));

    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(api.deleteEmployee).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText("Alex Morgan’s record was removed.")).toBeInTheDocument();
  });
});

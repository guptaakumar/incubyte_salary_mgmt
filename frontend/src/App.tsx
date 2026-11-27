import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import BarChartIcon from "@mui/icons-material/BarChart";
import BusinessCenterOutlinedIcon from "@mui/icons-material/BusinessCenterOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import * as api from "./api";
import EmployeeDialog from "./components/EmployeeDialog";
import DeleteEmployeeDialog from "./components/DeleteEmployeeDialog";
import type {
  CountryInsights,
  Employee,
  EmployeeInput,
  EmployeePage,
  Metadata,
} from "./types";

const PAGE_SIZE = 25;

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function App() {
  const [metadata, setMetadata] = useState<Metadata>({ countries: [], job_titles: [] });
  const [employeePage, setEmployeePage] = useState<EmployeePage | null>(null);
  const [insights, setInsights] = useState<CountryInsights | null>(null);
  const [countryFilter, setCountryFilter] = useState("");
  const [jobTitleFilter, setJobTitleFilter] = useState("");
  const [insightsCountry, setInsightsCountry] = useState("");
  const [insightsJobTitle, setInsightsJobTitle] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null | undefined>();
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.getMetadata(controller.signal)
      .then((result) => {
        setMetadata(result);
        setInsightsCountry((current) => current || result.countries[0] || "");
        setInsightsJobTitle((current) => current);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Could not load employee filters.");
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setLoading(true);
      api.getEmployees(
        { page, perPage: PAGE_SIZE, q: search.trim(), country: countryFilter, jobTitle: jobTitleFilter },
        controller.signal,
      )
        .then(setEmployeePage)
        .catch((reason: unknown) => {
          if (!controller.signal.aborted) {
            setError(reason instanceof Error ? reason.message : "Could not load employees.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [page, search, countryFilter, jobTitleFilter, refreshKey]);

  useEffect(() => {
    if (!insightsCountry) {
      setInsights(null);
      return;
    }

    const controller = new AbortController();
    setInsightsLoading(true);
    api.getInsights(insightsCountry, insightsJobTitle, controller.signal)
      .then(setInsights)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Could not load salary insights.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setInsightsLoading(false);
      });
    return () => controller.abort();
  }, [insightsCountry, insightsJobTitle, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  const handleSave = async (input: EmployeeInput, existing: Employee | null) => {
    if (existing) {
      await api.updateEmployee(existing.id, input);
      setNotice(`${input.full_name}’s record was updated.`);
    } else {
      await api.createEmployee(input);
      setNotice(`${input.full_name} was added.`);
    }
    setEmployeeToEdit(undefined);
    refresh();
  };

  const handleDelete = async () => {
    if (!employeeToDelete) return;
    const name = employeeToDelete.full_name;
    try {
      await api.deleteEmployee(employeeToDelete.id);
      setEmployeeToDelete(null);
      setNotice(`${name}’s record was removed.`);
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete employee.");
      setEmployeeToDelete(null);
    }
  };

  const totalPages = employeePage?.meta.total_pages ?? 0;
  const displayedPage = employeePage?.meta.page ?? page;
  const jobTitleMetrics = useMemo(
    () => insights?.job_title_averages ?? [],
    [insights],
  );
  const activeJobTitle = insightsJobTitle || "All job titles";

  return (
    <Box className="app-shell">
      <Box component="header" className="topbar">
        <Container maxWidth="xl" className="topbar-inner">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar className="brand-mark"><BusinessCenterOutlinedIcon /></Avatar>
            <Box>
              <Typography className="brand-title">Northstar</Typography>
              <Typography className="brand-subtitle">PEOPLE &amp; PAYROLL</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" className="topbar-status">
            <span className="status-dot" />
            <Typography variant="body2">People operations</Typography>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="xl" className="page-content">
        <Box className="page-heading">
          <Box>
            <Typography variant="overline" className="eyebrow">OVERVIEW</Typography>
            <Typography variant="h4">People &amp; payroll</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.6 }}>
              Manage your team and explore compensation across the organization.
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => setEmployeeToEdit(null)}
            aria-label="Add employee"
          >
            Add employee
          </Button>
        </Box>

        <Box component="section" aria-labelledby="insights-heading" className="insights-section">
          <Stack className="section-heading" direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
            <Box className="section-title">
              <Avatar className="section-icon"><BarChartIcon /></Avatar>
              <Box>
                <Typography id="insights-heading" variant="h6">Salary insights</Typography>
                <Typography variant="body2" color="text.secondary">
                  Compensation is shown in each employee’s recorded currency.
                </Typography>
              </Box>
            </Box>
            <Stack direction="row" spacing={1.5} className="insight-filters">
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel id="insights-country-label">Country</InputLabel>
                <Select
                  labelId="insights-country-label"
                  label="Country"
                  value={insightsCountry}
                  onChange={(event) => {
                    setInsightsCountry(event.target.value);
                    setInsightsJobTitle("");
                  }}
                  aria-label="Insights country"
                >
                  {metadata.countries.map((country) => <MenuItem key={country} value={country}>{country}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="insights-title-label">Job title</InputLabel>
                <Select
                  labelId="insights-title-label"
                  label="Job title"
                  value={insightsJobTitle}
                  onChange={(event) => setInsightsJobTitle(event.target.value)}
                  aria-label="Insights job title"
                >
                  <MenuItem value="">All job titles</MenuItem>
                  {metadata.job_titles.map((title) => <MenuItem key={title} value={title}>{title}</MenuItem>)}
                </Select>
              </FormControl>
            </Stack>
          </Stack>

          <Box className="insight-grid">
            <Card className="metric-card headcount-card">
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography className="metric-label">TEAM MEMBERS</Typography>
                    <Typography className="metric-value">
                      {insightsLoading ? "—" : (insights?.total_employees ?? 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Avatar className="metric-icon blue"><GroupsOutlinedIcon /></Avatar>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {insightsCountry || "Choose a country"}
                </Typography>
              </CardContent>
            </Card>

            {insights?.salary_summary.map((summary) => (
              <Card className="metric-card salary-card" key={summary.currency_code}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography className="metric-label">SALARY RANGE · {summary.currency_code}</Typography>
                      <Typography className="salary-average">
                        {formatMoney(summary.average_salary, summary.currency_code)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">Average annual salary</Typography>
                    </Box>
                    <Avatar className="metric-icon green"><TrendingUpIcon /></Avatar>
                  </Stack>
                  <Divider sx={{ my: 1.5 }} />
                  <Stack direction="row" justifyContent="space-between">
                    <Box>
                      <Typography className="range-label"><ArrowDownwardIcon /> Minimum</Typography>
                      <Typography className="range-value">{formatMoney(summary.minimum_salary, summary.currency_code)}</Typography>
                    </Box>
                    <Box>
                      <Typography className="range-label"><ArrowUpwardIcon /> Maximum</Typography>
                      <Typography className="range-value">{formatMoney(summary.maximum_salary, summary.currency_code)}</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}

            {jobTitleMetrics.length > 0 && (
              <Card className="metric-card title-card">
                <CardContent>
                  <Typography className="metric-label">AVERAGE · {activeJobTitle.toUpperCase()}</Typography>
                  <Stack spacing={1.4} sx={{ mt: 2 }}>
                    {jobTitleMetrics.map((metric) => (
                      <Stack key={`${metric.job_title}-${metric.currency_code}`} direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" color="text.secondary">
                          {insightsJobTitle ? metric.currency_code : `${metric.job_title} · ${metric.currency_code}`}
                        </Typography>
                        <Typography fontWeight={700}>{formatMoney(metric.average_salary, metric.currency_code)}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                  {insightsJobTitle && <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>Annual average for this role</Typography>}
                </CardContent>
              </Card>
            )}
          </Box>
        </Box>

        <Box component="section" aria-labelledby="employees-heading" className="employees-section">
          <Stack className="employees-header" direction={{ xs: "column", md: "row" }} spacing={2} justifyContent="space-between" alignItems={{ md: "center" }}>
            <Box>
              <Typography id="employees-heading" variant="h6">Employees</Typography>
              <Typography variant="body2" color="text.secondary">
                {employeePage?.meta.total_count.toLocaleString() ?? "—"} records in your directory
              </Typography>
            </Box>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} className="employee-filters">
              <TextField
                size="small"
                placeholder="Search people..."
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                aria-label="Search employees"
                className="search-field"
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel id="filter-country-label">All countries</InputLabel>
                <Select
                  labelId="filter-country-label"
                  label="All countries"
                  value={countryFilter}
                  onChange={(event) => { setCountryFilter(event.target.value); setPage(1); }}
                  aria-label="Filter by country"
                >
                  <MenuItem value="">All countries</MenuItem>
                  {metadata.countries.map((country) => <MenuItem key={country} value={country}>{country}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 155 }}>
                <InputLabel id="filter-title-label">All job titles</InputLabel>
                <Select
                  labelId="filter-title-label"
                  label="All job titles"
                  value={jobTitleFilter}
                  onChange={(event) => { setJobTitleFilter(event.target.value); setPage(1); }}
                  aria-label="Filter by job title"
                >
                  <MenuItem value="">All job titles</MenuItem>
                  {metadata.job_titles.map((title) => <MenuItem key={title} value={title}>{title}</MenuItem>)}
                </Select>
              </FormControl>
            </Stack>
          </Stack>

          <TableContainer component={Paper} className="employee-table-paper">
            <Table aria-label="Employees">
              <TableHead>
                <TableRow>
                  <TableCell>EMPLOYEE</TableCell>
                  <TableCell>JOB TITLE</TableCell>
                  <TableCell>DEPARTMENT</TableCell>
                  <TableCell>COUNTRY</TableCell>
                  <TableCell>HIRE DATE</TableCell>
                  <TableCell align="right">ANNUAL SALARY</TableCell>
                  <TableCell align="right">ACTIONS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={7} align="center"><CircularProgress size={28} sx={{ my: 4 }} aria-label="Loading employees" /></TableCell></TableRow>
                ) : employeePage?.employees.length ? employeePage.employees.map((employee) => (
                  <TableRow hover key={employee.id}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar className="employee-avatar">{initials(employee.full_name)}</Avatar>
                        <Box>
                          <Typography className="employee-name">{employee.full_name}</Typography>
                          <Typography variant="caption" color="text.secondary">{employee.employee_number}</Typography>
                          {employee.email && <Typography variant="caption" color="text.secondary" display="block">{employee.email}</Typography>}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <WorkOutlineIcon className="row-icon" />
                        <Typography variant="body2">{employee.job_title}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell><Typography variant="body2" color="text.secondary">{employee.department || "—"}</Typography></TableCell>
                    <TableCell><Chip size="small" variant="outlined" label={employee.country} className="country-chip" /></TableCell>
                    <TableCell><Typography variant="body2" color="text.secondary">{formatDate(employee.hire_date)}</Typography></TableCell>
                    <TableCell align="right">
                      <Typography className="salary-cell">{formatMoney(employee.salary, employee.currency_code)}</Typography>
                      <Typography variant="caption" color="text.secondary">{employee.currency_code}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title={`Edit ${employee.full_name}`}>
                        <IconButton
                          aria-label={`Edit ${employee.full_name}`}
                          size="small"
                          onClick={() => setEmployeeToEdit(employee)}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={`Delete ${employee.full_name}`}>
                        <IconButton
                          aria-label={`Delete ${employee.full_name}`}
                          size="small"
                          color="error"
                          onClick={() => setEmployeeToDelete(employee)}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={7} align="center">
                    <Box className="empty-state">
                      <GroupsOutlinedIcon />
                      <Typography fontWeight={600}>No employees found</Typography>
                      <Typography variant="body2" color="text.secondary">Try a different search or add a new employee.</Typography>
                    </Box>
                  </TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <Stack direction={{ xs: "column", sm: "row" }} alignItems="center" justifyContent="space-between" className="table-footer">
              <Typography variant="body2" color="text.secondary">
                {employeePage?.meta.total_count
                  ? `Showing ${(displayedPage - 1) * PAGE_SIZE + 1}–${Math.min(displayedPage * PAGE_SIZE, employeePage.meta.total_count)} of ${employeePage.meta.total_count.toLocaleString()}`
                  : "No results"}
              </Typography>
              {totalPages > 1 && (
                <Pagination
                  count={totalPages}
                  page={displayedPage}
                  onChange={(_, selectedPage) => setPage(selectedPage)}
                  color="primary"
                  size="small"
                  aria-label="Employee pages"
                />
              )}
            </Stack>
          </TableContainer>
        </Box>

        <Box component="footer" className="page-footer">
          <Typography variant="caption">NORTHSTAR PEOPLE OPERATIONS</Typography>
          <Typography variant="caption">{employeePage?.meta.total_count.toLocaleString() ?? "—"} employees · Annual compensation</Typography>
        </Box>
      </Container>

      <EmployeeDialog
        open={employeeToEdit !== undefined}
        employee={employeeToEdit ?? null}
        onClose={() => setEmployeeToEdit(undefined)}
        onSave={handleSave}
      />
      <DeleteEmployeeDialog
        employee={employeeToDelete}
        onClose={() => setEmployeeToDelete(null)}
        onConfirm={handleDelete}
      />
      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity="success" onClose={() => setNotice("")}>{notice}</Alert>
      </Snackbar>
      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={() => setError("")} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity="error" onClose={() => setError("")}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}

export default App;

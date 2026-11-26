import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import type { Employee, EmployeeInput } from "../types";

interface EmployeeDialogProps {
  open: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSave: (input: EmployeeInput, existing: Employee | null) => Promise<void>;
}

interface FormValues {
  employee_number: string;
  full_name: string;
  job_title: string;
  department: string;
  country: string;
  salary: string;
  currency_code: string;
  hire_date: string;
  email: string;
}

const EMPTY_FORM: FormValues = {
  employee_number: "",
  full_name: "",
  job_title: "",
  department: "",
  country: "",
  salary: "",
  currency_code: "",
  hire_date: "",
  email: "",
};

function toFormValues(employee: Employee | null): FormValues {
  if (!employee) return EMPTY_FORM;
  return {
    employee_number: employee.employee_number,
    full_name: employee.full_name,
    job_title: employee.job_title,
    department: employee.department ?? "",
    country: employee.country,
    salary: String(employee.salary),
    currency_code: employee.currency_code,
    hire_date: employee.hire_date ?? "",
    email: employee.email ?? "",
  };
}

function EmployeeDialog({ open, employee, onClose, onSave }: EmployeeDialogProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(toFormValues(employee));
      setError("");
    }
  }, [open, employee]);

  const setField = (field: keyof FormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const salary = Number(values.salary);
    if (!Number.isFinite(salary) || salary < 0) {
      setError("Enter a valid, non-negative salary.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave({ ...values, salary }, employee);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save this employee.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>{employee ? "Edit employee" : "Add employee"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Employee number"
              value={values.employee_number}
              onChange={setField("employee_number")}
              required
              disabled={Boolean(employee)}
              inputProps={{ maxLength: 30 }}
            />
            <TextField
              label="Full name"
              value={values.full_name}
              onChange={setField("full_name")}
              required
              inputProps={{ maxLength: 120 }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Job title"
                value={values.job_title}
                onChange={setField("job_title")}
                required
                fullWidth
                inputProps={{ maxLength: 100 }}
              />
              <TextField
                label="Department"
                value={values.department}
                onChange={setField("department")}
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Country"
                value={values.country}
                onChange={setField("country")}
                required
                fullWidth
                inputProps={{ maxLength: 100 }}
              />
              <TextField
                select
                label="Currency"
                value={values.currency_code}
                onChange={setField("currency_code")}
                required
                fullWidth
              >
                <MenuItem value="" disabled>Choose currency</MenuItem>
                {["USD", "CAD", "GBP", "INR", "AUD", "EUR"].map((currency) => (
                  <MenuItem value={currency} key={currency}>{currency}</MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Annual salary"
              type="number"
              value={values.salary}
              onChange={setField("salary")}
              required
              inputProps={{ min: 0, step: 0.01 }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Hire date"
                type="date"
                value={values.hire_date}
                onChange={setField("hire_date")}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Work email"
                type="email"
                value={values.email}
                onChange={setField("email")}
                fullWidth
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving..." : employee ? "Save changes" : "Add employee"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default EmployeeDialog;

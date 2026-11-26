import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { Employee } from "../types";

interface DeleteEmployeeDialogProps {
  employee: Employee | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function DeleteEmployeeDialog({ employee, onClose, onConfirm }: DeleteEmployeeDialogProps) {
  return (
    <Dialog open={Boolean(employee)} onClose={onClose} aria-labelledby="delete-employee-title">
      <DialogTitle id="delete-employee-title">Delete employee?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          This will permanently remove {employee?.full_name ?? "this employee"} from the directory.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={() => void onConfirm()} color="error" variant="contained">Delete</Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeleteEmployeeDialog;

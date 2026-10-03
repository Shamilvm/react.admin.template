import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createJob, createLeaveRequest, fetchAttendance, fetchCandidates, fetchDepartments, fetchEmployee, fetchEmployees,
  fetchHrOverview, fetchJobs, fetchLeaveBalances, fetchLeaveRequests, fetchPayRuns, fetchPayslip, fetchPayslips,
  fetchTodayAttendance, moveCandidate, updateLeaveStatus, updatePayRunStatus,
  type Candidate, type CandidateStage, type JobOpening, type LeaveInput, type LeaveStatus, type PayRunStatus,
} from "@/lib/mock/hr";

export const hrKeys = {
  all: ["hr"] as const,
  overview: ["hr", "overview"] as const,
  employees: ["hr", "employees"] as const,
  employee: (id: string) => ["hr", "employees", id] as const,
  departments: ["hr", "departments"] as const,
  attendance: ["hr", "attendance"] as const,
  today: ["hr", "attendance", "today"] as const,
  leave: ["hr", "leave"] as const,
  balances: ["hr", "leave", "balances"] as const,
  payRuns: ["hr", "payroll"] as const,
  payslips: (runId: string) => ["hr", "payroll", runId] as const,
  payslip: (id: string) => ["hr", "payroll", "slip", id] as const,
  jobs: ["hr", "jobs"] as const,
  candidates: ["hr", "candidates"] as const,
};

export const useHrOverview = () => useQuery({ queryKey: hrKeys.overview, queryFn: fetchHrOverview });
export const useEmployees = () => useQuery({ queryKey: hrKeys.employees, queryFn: fetchEmployees });
export const useEmployee = (id: string) =>
  useQuery({ queryKey: hrKeys.employee(id), queryFn: () => fetchEmployee(id), enabled: !!id });
export const useDepartments = () => useQuery({ queryKey: hrKeys.departments, queryFn: fetchDepartments });
export const useAttendance = () => useQuery({ queryKey: hrKeys.attendance, queryFn: fetchAttendance });
export const useTodayAttendance = () => useQuery({ queryKey: hrKeys.today, queryFn: fetchTodayAttendance });
export const useLeaveRequests = () => useQuery({ queryKey: hrKeys.leave, queryFn: fetchLeaveRequests });
export const useLeaveBalances = () => useQuery({ queryKey: hrKeys.balances, queryFn: fetchLeaveBalances });
export const usePayRuns = () => useQuery({ queryKey: hrKeys.payRuns, queryFn: fetchPayRuns });
export const usePayslips = (runId: string) =>
  useQuery({ queryKey: hrKeys.payslips(runId), queryFn: () => fetchPayslips(runId), enabled: !!runId });
export const usePayslip = (id: string) =>
  useQuery({ queryKey: hrKeys.payslip(id), queryFn: () => fetchPayslip(id), enabled: !!id });
export const useJobs = () => useQuery({ queryKey: hrKeys.jobs, queryFn: fetchJobs });
export const useCandidates = () => useQuery({ queryKey: hrKeys.candidates, queryFn: fetchCandidates });

export function useCreateLeave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ data, employeeId }: { data: LeaveInput; employeeId: string }) => createLeaveRequest(data, employeeId),
    onSuccess: () => qc.invalidateQueries({ queryKey: hrKeys.all }),
  });
}

export function useUpdateLeaveStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: LeaveStatus }) => updateLeaveStatus(ids, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: hrKeys.all }),
  });
}

export function useUpdatePayRun() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PayRunStatus }) => updatePayRunStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: hrKeys.payRuns }),
  });
}

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<JobOpening, "id" | "postedAt">) => createJob(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: hrKeys.jobs }),
  });
}

/** Optimistic stage move so the Kanban card doesn't snap back while the mock resolves. */
export function useMoveCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: CandidateStage }) => moveCandidate(id, stage),
    onMutate: ({ id, stage }) => {
      qc.setQueryData<Candidate[]>(hrKeys.candidates, (prev) => prev?.map((c) => (c.id === id ? { ...c, stage } : c)));
    },
  });
}

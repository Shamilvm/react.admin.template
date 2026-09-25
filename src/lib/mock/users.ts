import { sleep } from "@/lib/utils";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "viewer" | "editor";
  status: "active" | "inactive" | "pending";
  department: string;
  joinedAt: string;
  avatarUrl?: string;
  lastSeen: string;
  phone?: string;
  location?: string;
}

const USERS: User[] = [
  { id: "u1", name: "Alice Johnson", email: "alice@example.com", role: "admin", status: "active", department: "Engineering", joinedAt: "2022-01-15", lastSeen: "2026-09-23T10:00:00Z", phone: "+1 555-0101", location: "San Francisco, CA" },
  { id: "u2", name: "Bob Smith", email: "bob@example.com", role: "manager", status: "active", department: "Sales", joinedAt: "2022-03-10", lastSeen: "2026-09-23T09:30:00Z", phone: "+1 555-0102", location: "New York, NY" },
  { id: "u3", name: "Carol Davis", email: "carol@example.com", role: "editor", status: "active", department: "Marketing", joinedAt: "2022-06-01", lastSeen: "2026-09-22T16:00:00Z", phone: "+1 555-0103", location: "Austin, TX" },
  { id: "u4", name: "Dan Wilson", email: "dan@example.com", role: "viewer", status: "inactive", department: "Finance", joinedAt: "2021-11-20", lastSeen: "2026-08-01T12:00:00Z", phone: "+1 555-0104", location: "Chicago, IL" },
  { id: "u5", name: "Eve Martinez", email: "eve@example.com", role: "editor", status: "active", department: "Engineering", joinedAt: "2023-02-14", lastSeen: "2026-09-23T11:00:00Z", phone: "+1 555-0105", location: "Seattle, WA" },
  { id: "u6", name: "Frank Brown", email: "frank@example.com", role: "manager", status: "pending", department: "Product", joinedAt: "2024-01-01", lastSeen: "2026-09-20T14:00:00Z", phone: "+1 555-0106", location: "Denver, CO" },
  { id: "u7", name: "Grace Lee", email: "grace@example.com", role: "viewer", status: "active", department: "Design", joinedAt: "2023-08-15", lastSeen: "2026-09-23T08:00:00Z", phone: "+1 555-0107", location: "Los Angeles, CA" },
  { id: "u8", name: "Henry Clark", email: "henry@example.com", role: "editor", status: "active", department: "Engineering", joinedAt: "2022-09-01", lastSeen: "2026-09-22T18:00:00Z", phone: "+1 555-0108", location: "Boston, MA" },
  { id: "u9", name: "Iris White", email: "iris@example.com", role: "manager", status: "active", department: "HR", joinedAt: "2021-07-30", lastSeen: "2026-09-23T10:45:00Z", phone: "+1 555-0109", location: "Miami, FL" },
  { id: "u10", name: "Jack Taylor", email: "jack@example.com", role: "viewer", status: "inactive", department: "Legal", joinedAt: "2020-05-12", lastSeen: "2026-07-01T10:00:00Z", phone: "+1 555-0110", location: "Washington, DC" },
  { id: "u11", name: "Karen Anderson", email: "karen@example.com", role: "editor", status: "active", department: "Marketing", joinedAt: "2023-11-01", lastSeen: "2026-09-23T09:00:00Z", phone: "+1 555-0111", location: "Portland, OR" },
  { id: "u12", name: "Liam Thomas", email: "liam@example.com", role: "admin", status: "active", department: "Engineering", joinedAt: "2021-03-20", lastSeen: "2026-09-23T11:30:00Z", phone: "+1 555-0112", location: "Austin, TX" },
];

export interface UsersQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  role?: string;
}

export interface PaginatedUsers {
  data: User[];
  total: number;
  page: number;
  pageSize: number;
}

export async function fetchUsers(query: UsersQuery = {}): Promise<PaginatedUsers> {
  await sleep(400);
  const { page = 1, pageSize = 10, search = "", status, role } = query;

  let filtered = [...USERS];
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }
  if (status) filtered = filtered.filter((u) => u.status === status);
  if (role) filtered = filtered.filter((u) => u.role === role);

  const total = filtered.length;
  const data = filtered.slice((page - 1) * pageSize, page * pageSize);
  return { data, total, page, pageSize };
}

export async function fetchUser(id: string): Promise<User | null> {
  await sleep(300);
  return USERS.find((u) => u.id === id) ?? null;
}

export async function createUser(data: Omit<User, "id" | "joinedAt" | "lastSeen">): Promise<User> {
  await sleep(500);
  const user: User = {
    ...data,
    id: `u${Date.now()}`,
    joinedAt: new Date().toISOString().split("T")[0],
    lastSeen: new Date().toISOString(),
  };
  USERS.push(user);
  return user;
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  await sleep(400);
  const idx = USERS.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error("User not found");
  USERS[idx] = { ...USERS[idx], ...data };
  return USERS[idx];
}

export async function deleteUser(id: string): Promise<void> {
  await sleep(400);
  const idx = USERS.findIndex((u) => u.id === id);
  if (idx !== -1) USERS.splice(idx, 1);
}

export async function deleteUsers(ids: string[]): Promise<void> {
  await sleep(600);
  ids.forEach((id) => {
    const idx = USERS.findIndex((u) => u.id === id);
    if (idx !== -1) USERS.splice(idx, 1);
  });
}

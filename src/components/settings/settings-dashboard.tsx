"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import {
  Settings,
  Users,
  Building2,
  Shield,
  Plus,
  Search,
  ChevronRight,
} from "lucide-react";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  userRoles: Array<{ role: { id: string; name: string } }>;
}

interface Department {
  id: string;
  name: string;
  code: string | null;
  isActive: boolean;
  rooms: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string }>;
}

interface ClinicSettings {
  id: string;
  name: string;
  subdomain: string;
  slug: string;
  departments: Department[];
  rooms: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string }>;
  roles: Array<{ id: string; name: string; _count: { users: number } }>;
  userCount: number;
}

const roleLabels: Record<string, string> = {
  clinic_admin: "Clinic Admin",
  doctor: "Doctor",
  nurse: "Nurse",
  receptionist: "Receptionist",
  cashier: "Cashier",
  lab_technician: "Lab Technician",
  lab_manager: "Lab Manager",
  pharmacist: "Pharmacist",
  accountant: "Accountant",
  user: "User",
};

export function SettingsDashboard() {
  const [activeTab, setActiveTab] = React.useState("clinic");
  const [clinic, setClinic] = React.useState<ClinicSettings | null>(null);
  const [users, setUsers] = React.useState<User[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const initializedRef = React.useRef(false);

  const fetchClinic = React.useCallback(async () => {
    try {
      const response = await fetch("/api/settings");
      const data = await response.json();
      setClinic(data.clinic);
    } catch {
      console.error("Failed to fetch clinic settings");
    }
  }, []);

  const fetchUsers = React.useCallback(async () => {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      setUsers(data.users || []);
    } catch {
      console.error("Failed to fetch users");
    }
  }, []);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      Promise.all([fetchClinic(), fetchUsers()]).then(() => setIsLoading(false));
    }
  }, [fetchClinic, fetchUsers]);

  const tabs = [
    { id: "clinic", label: "Clinic", icon: Building2 },
    { id: "users", label: "Users", icon: Users },
    { id: "roles", label: "Roles", icon: Shield },
    { id: "departments", label: "Departments", icon: Building2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-normal text-ink tracking-tight">Settings</h1>
        <p className="mt-1 text-body">Manage your clinic configuration</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-soft p-1 rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-canvas text-ink shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 animate-pulse">
                <div className="h-6 bg-surface-strong rounded w-1/4 mb-4" />
                <div className="space-y-2">
                  <div className="h-4 bg-surface-strong rounded w-3/4" />
                  <div className="h-4 bg-surface-strong rounded w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {activeTab === "clinic" && clinic && <ClinicSettingsTab clinic={clinic} />}
          {activeTab === "users" && <UsersTab users={users} />}
          {activeTab === "roles" && clinic && <RolesTab roles={clinic.roles} />}
          {activeTab === "departments" && clinic && <DepartmentsTab departments={clinic.departments} />}
        </>
      )}
    </div>
  );
}

function ClinicSettingsTab({ clinic }: { clinic: ClinicSettings }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Clinic Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted block mb-1">Clinic Name</label>
                <p className="text-sm font-medium text-ink">{clinic.name}</p>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Subdomain</label>
                <p className="text-sm font-medium text-ink">{clinic.subdomain}.robinclinic.com</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted block mb-1">Total Users</label>
                <p className="text-sm font-medium text-ink">{clinic.userCount}</p>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Departments</label>
                <p className="text-sm font-medium text-ink">{clinic.departments.length}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-surface-soft rounded-xl text-center">
              <p className="text-2xl font-semibold text-ink font-mono">{clinic.departments.length}</p>
              <p className="text-xs text-muted">Departments</p>
            </div>
            <div className="p-3 bg-surface-soft rounded-xl text-center">
              <p className="text-2xl font-semibold text-ink font-mono">{clinic.rooms.length}</p>
              <p className="text-xs text-muted">Rooms</p>
            </div>
            <div className="p-3 bg-surface-soft rounded-xl text-center">
              <p className="text-2xl font-semibold text-ink font-mono">{clinic.services.length}</p>
              <p className="text-xs text-muted">Services</p>
            </div>
            <div className="p-3 bg-surface-soft rounded-xl text-center">
              <p className="text-2xl font-semibold text-ink font-mono">{clinic.roles.length}</p>
              <p className="text-xs text-muted">Roles</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function UsersTab({ users }: { users: User[] }) {
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");
  const [showAddUser, setShowAddUser] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  const [formFirstName, setFormFirstName] = React.useState("");
  const [formLastName, setFormLastName] = React.useState("");
  const [formEmail, setFormEmail] = React.useState("");
  const [formPhone, setFormPhone] = React.useState("");
  const [formPassword, setFormPassword] = React.useState("");
  const [formRole, setFormRole] = React.useState("user");

  function resetForm() {
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setFormPhone("");
    setFormPassword("");
    setFormRole("user");
    setShowAddUser(false);
  }

  async function saveUser() {
    if (!formFirstName || !formLastName || !formEmail || !formPassword) return;
    setIsSaving(true);
    try {
      await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formFirstName,
          lastName: formLastName,
          email: formEmail,
          phone: formPhone || null,
          password: formPassword,
          role: formRole,
        }),
      });
      resetForm();
      window.location.reload();
    } catch {
      console.error("Failed to save user");
    } finally {
      setIsSaving(false);
    }
  }

  const filteredUsers = users.filter((u) => {
    if (roleFilter && u.role !== roleFilter) return false;
    if (search) {
      const term = search.toLowerCase();
      return (
        u.firstName.toLowerCase().includes(term) ||
        u.lastName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-ink">User Management</h2>
        <Button variant="primary" onClick={() => { resetForm(); setShowAddUser(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {showAddUser && (
        <Card>
          <CardHeader>
            <CardTitle>Add New User</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input placeholder="First Name *" value={formFirstName} onChange={(e) => setFormFirstName(e.target.value)} />
              <Input placeholder="Last Name *" value={formLastName} onChange={(e) => setFormLastName(e.target.value)} />
              <Input type="email" placeholder="Email *" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
              <Input type="tel" placeholder="Phone" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
              <Input type="password" placeholder="Password *" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} />
              <Select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value)}
                options={Object.entries(roleLabels).map(([value, label]) => ({ value, label }))}
              />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={saveUser} isLoading={isSaving}>Add User</Button>
              <Button variant="secondary" onClick={resetForm}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: "", label: "All Roles" },
                ...Object.entries(roleLabels).map(([value, label]) => ({ value, label })),
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Staff ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No users found</p>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {filteredUsers.map((user) => (
                <div key={user.id} className="py-4 flex items-center justify-between hover:bg-surface-soft -mx-8 px-8 transition-colors">
                  <div className="flex items-center gap-4">
                    <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-ink">{user.firstName} {user.lastName}</p>
                        {user.isActive ? (
                          <Badge variant="success" size="sm">Active</Badge>
                        ) : (
                          <Badge variant="danger" size="sm">Inactive</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted">{user.email}</span>
                        <Badge variant="default" size="sm">{roleLabels[user.role] || user.role}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      {user.lastLoginAt ? (
                        <p className="text-xs text-muted">Last login: {new Date(user.lastLoginAt).toLocaleDateString()}</p>
                      ) : (
                        <p className="text-xs text-muted">Never logged in</p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RolesTab({ roles }: { roles: ClinicSettings["roles"] }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-medium text-ink">Roles & Permissions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{role.name}</p>
                  <p className="text-xs text-muted">{role._count.users} user{role._count.users !== 1 ? "s" : ""}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DepartmentsTab({ departments }: { departments: Department[] }) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-medium text-ink">Departments</h2>
      {departments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-12 w-12 text-muted-soft mx-auto mb-4" />
            <p className="text-lg font-medium text-ink">No departments configured</p>
            <p className="text-sm text-muted mt-1">Departments are created during clinic setup</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {departments.map((dept) => (
            <Card key={dept.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-ink">{dept.name}</p>
                        {dept.code && <span className="text-xs text-muted font-mono">{dept.code}</span>}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted">{dept.rooms.length} rooms</span>
                        <span className="text-xs text-muted">{dept.services.length} services</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { deleteUserAction, createUserAction, updateUserAction, resetPasswordAction, toggleUserStatusAction } from "@/actions/platform-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";

export function UserTableClient({ users, tenants }: { users: any[], tenants: any[] }) {
  const [isPending, startTransition] = useTransition();
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  const [resetUser, setResetUser] = useState<any>(null);
  
  const [filterTenant, setFilterTenant] = useState<string>("all");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const handleDelete = (userId: string, email: string) => {
    if (!confirm(`Are you sure you want to permanently delete user ${email}?`)) return;
    startTransition(async () => {
      const result = await deleteUserAction(userId);
      if (!result.success) alert(result.error);
    });
  };

  const handleToggleStatus = (userId: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleUserStatusAction(userId, currentStatus);
      if (!result.success) alert(result.error);
    });
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createUserAction(formData);
      if (!result.success) alert(result.error);
      else setShowCreate(false);
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateUserAction(formData);
      if (!result.success) alert(result.error);
      else setEditUser(null);
    });
  };

  const handleResetPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get("newPassword") as string;
    startTransition(async () => {
      const result = await resetPasswordAction(resetUser.id, newPassword);
      if (!result.success) alert(result.error);
      else {
        alert("Password reset successfully!");
        setResetUser(null);
      }
    });
  };

  const roleOptions = (
    <>
      <option value="clinic_admin">Clinic Admin</option>
      <option value="head_doctor">Head Doctor</option>
      <option value="doctor">Doctor</option>
      <option value="nurse">Nurse</option>
      <option value="receptionist">Receptionist</option>
      <option value="cashier">Cashier</option>
      <option value="lab_tech">Lab Technician</option>
      <option value="pharmacy_tech">Pharmacy Technician</option>
      <option value="clinic_staff">General Staff</option>
      <option value="platform_admin">Platform Admin</option>
    </>
  );

  const filteredUsers = filterTenant === "all" 
    ? users 
    : filterTenant === "platform" 
      ? users.filter(u => !u.tenantId)
      : users.filter(u => u.tenantId === filterTenant);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Filter by Clinic:</label>
          <select 
            value={filterTenant} 
            onChange={(e) => setFilterTenant(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
          >
            <option value="all">All Clinics & Platform</option>
            <option value="platform">Platform Admins Only</option>
            {tenants.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ Create User</Button>
      </div>

      {showCreate && (
        <div className="p-4 border rounded-lg bg-gray-50 mb-4 shadow-sm relative">
          <button onClick={() => setShowCreate(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">✕</button>
          <h3 className="text-lg font-semibold mb-4">Create New User</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
            <Input name="firstName" placeholder="First Name" required />
            <Input name="lastName" placeholder="Last Name" required />
            <Input name="email" type="email" placeholder="Email Address" required />
            
            <div className="relative">
              <Input 
                name="password" 
                type={showCreatePassword ? "text" : "password"} 
                placeholder="Temporary Password" 
                required 
              />
              <button 
                type="button"
                onClick={() => setShowCreatePassword(!showCreatePassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showCreatePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <select name="role" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" required>
              {roleOptions}
            </select>
            <select name="tenantId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background">
              <option value="">No Tenant (Platform Level)</option>
              {tenants.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.subdomain})</option>
              ))}
            </select>
            <div className="col-span-2 flex justify-end">
              <Button type="submit" disabled={isPending}>{isPending ? "Creating..." : "Create User"}</Button>
            </div>
          </form>
        </div>
      )}

      {editUser && (
        <div className="p-4 border border-blue-200 rounded-lg bg-blue-50 mb-4 shadow-sm relative">
          <button onClick={() => setEditUser(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">✕</button>
          <h3 className="text-lg font-semibold mb-4">Edit User: {editUser.email}</h3>
          <form onSubmit={handleUpdate} className="flex gap-4 items-end">
            <input type="hidden" name="userId" value={editUser.id} />
            <div className="flex-1">
              <label className="text-xs font-medium">First Name</label>
              <Input name="firstName" defaultValue={editUser.firstName} required />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium">Last Name</label>
              <Input name="lastName" defaultValue={editUser.lastName} required />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium">Role</label>
              <select name="role" defaultValue={editUser.role} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" required>
                {roleOptions}
              </select>
            </div>
            <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save Changes"}</Button>
          </form>
        </div>
      )}

      {resetUser && (
        <div className="p-4 border border-orange-200 rounded-lg bg-orange-50 mb-4 shadow-sm relative">
          <button onClick={() => setResetUser(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">✕</button>
          <h3 className="text-lg font-semibold mb-4">Reset Password: {resetUser.email}</h3>
          <form onSubmit={handleResetPassword} className="flex gap-4 items-end">
            <div className="flex-1 relative max-w-xs">
              <label className="text-xs font-medium block mb-1">New Password</label>
              <div className="relative">
                <Input 
                  name="newPassword" 
                  type={showResetPassword ? "text" : "password"} 
                  required 
                  minLength={6} 
                />
                <button 
                  type="button"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" variant="secondary" disabled={isPending}>{isPending ? "Resetting..." : "Reset Password"}</Button>
          </form>
        </div>
      )}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Clinic</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {user.isActive ? 'Active' : 'Blocked'}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{user.email}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {user.tenant ? (
                    <div>
                      <span className="block font-medium text-gray-900">{user.tenant.name}</span>
                      <span className="block text-xs font-mono">{user.tenant.subdomain}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">Platform</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setEditUser(user)}>Edit</Button>
                  <Button variant="secondary" size="sm" onClick={() => setResetUser(user)}>Reset Pwd</Button>
                  {user.tenantId && (
                    <>
                      <Button 
                        variant={user.isActive ? "danger" : "primary"} 
                        size="sm" 
                        disabled={isPending}
                        onClick={() => handleToggleStatus(user.id, user.isActive)}
                      >
                        {user.isActive ? 'Block' : 'Unblock'}
                      </Button>
                      <Button variant="danger" size="sm" disabled={isPending} onClick={() => handleDelete(user.id, user.email)}>Delete</Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No users found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

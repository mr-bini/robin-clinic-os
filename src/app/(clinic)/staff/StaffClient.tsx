"use client";

import { useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createDepartmentAction, deleteDepartmentAction, createClinicStaffAction, updateClinicStaffAction, toggleClinicStaffStatusAction } from "@/actions/clinic";
import { Eye, EyeOff } from "lucide-react";

export function StaffClient({ users, departments }: { users: any[], departments: any[] }) {
  const [activeTab, setActiveTab] = useState<"staff" | "departments">("staff");
  const [isPending, startTransition] = useTransition();

  const [showAddStaff, setShowAddStaff] = useState(false);
  const [editStaff, setEditStaff] = useState<any>(null);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  
  const [showAddDept, setShowAddDept] = useState(false);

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
    </>
  );

  // -- Staff Handlers --
  const handleAddStaff = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createClinicStaffAction(formData);
      if (!result.success) alert(result.error);
      else setShowAddStaff(false);
    });
  };

  const handleEditStaff = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateClinicStaffAction(formData);
      if (!result.success) alert(result.error);
      else setEditStaff(null);
    });
  };

  const handleToggleStatus = (userId: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await toggleClinicStaffStatusAction(userId, currentStatus);
      if (!result.success) alert(result.error);
    });
  };

  // -- Department Handlers --
  const handleAddDept = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createDepartmentAction(formData);
      if (!result.success) alert(result.error);
      else setShowAddDept(false);
    });
  };

  const handleDeleteDept = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the ${name} department? Users in this department will remain but lose their department assignment.`)) return;
    startTransition(async () => {
      const result = await deleteDepartmentAction(id);
      if (!result.success) alert(result.error);
    });
  };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab("staff")}
            className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === "staff" ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            Staff Directory
          </button>
          <button 
            onClick={() => setActiveTab("departments")}
            className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === "departments" ? "border-primary text-primary" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            Departments
          </button>
        </div>

        <div className="p-6">
          {activeTab === "staff" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => setShowAddStaff(true)}>+ Add Staff</Button>
              </div>

              {showAddStaff && (
                <div className="p-4 border rounded-lg bg-gray-50 shadow-sm relative">
                  <button onClick={() => setShowAddStaff(false)} className="absolute top-4 right-4 text-gray-500">✕</button>
                  <h3 className="text-sm font-semibold mb-4">Add New Staff Member</h3>
                  <form onSubmit={handleAddStaff} className="grid grid-cols-2 gap-4">
                    <Input name="firstName" placeholder="First Name" required />
                    <Input name="lastName" placeholder="Last Name" required />
                    <Input name="email" type="email" placeholder="Email Address" required />
                    
                    <div className="relative">
                      <Input 
                        name="password" 
                        type={showCreatePassword ? "text" : "password"} 
                        placeholder="Password (e.g. Clinic123!)" 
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
                    
                    <select name="role" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                      {roleOptions}
                    </select>
                    
                    <select name="departmentId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">No Department</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>

                    <div className="col-span-2 flex justify-end mt-2">
                      <Button type="submit" disabled={isPending}>{isPending ? "Creating..." : "Create Staff"}</Button>
                    </div>
                  </form>
                </div>
              )}

              {editStaff && (
                <div className="p-4 border border-blue-200 rounded-lg bg-blue-50 shadow-sm relative">
                  <button onClick={() => setEditStaff(null)} className="absolute top-4 right-4 text-gray-500">✕</button>
                  <h3 className="text-sm font-semibold mb-4">Edit Staff: {editStaff.firstName} {editStaff.lastName}</h3>
                  <form onSubmit={handleEditStaff} className="grid grid-cols-2 gap-4">
                    <input type="hidden" name="userId" value={editStaff.id} />
                    
                    <div>
                      <label className="text-xs font-medium text-gray-700">First Name</label>
                      <Input name="firstName" defaultValue={editStaff.firstName} required />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-700">Last Name</label>
                      <Input name="lastName" defaultValue={editStaff.lastName} required />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-gray-700">Role</label>
                      <select name="role" defaultValue={editStaff.role} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                        {roleOptions}
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-gray-700">Department</label>
                      <select name="departmentId" defaultValue={editStaff.departmentId || ""} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option value="">No Department</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>

                    <div className="col-span-2 flex justify-end mt-2">
                      <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save Changes"}</Button>
                    </div>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-left text-sm text-gray-500">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {user.isActive ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-900 font-medium">
                          {user.firstName} {user.lastName}
                          <div className="text-xs text-gray-500 font-normal">{user.email}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {user.department ? user.department.name : <span className="text-gray-400 italic">None</span>}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <Button variant="outline" size="sm" onClick={() => setEditStaff(user)}>Edit</Button>
                          <Button 
                            variant={user.isActive ? "danger" : "primary"} 
                            size="sm" 
                            disabled={isPending}
                            onClick={() => handleToggleStatus(user.id, user.isActive)}
                          >
                            {user.isActive ? 'Block' : 'Unblock'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "departments" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button onClick={() => setShowAddDept(true)}>+ Add Department</Button>
              </div>

              {showAddDept && (
                <div className="p-4 border rounded-lg bg-gray-50 shadow-sm relative">
                  <button onClick={() => setShowAddDept(false)} className="absolute top-4 right-4 text-gray-500">✕</button>
                  <h3 className="text-sm font-semibold mb-4">Create New Department</h3>
                  <form onSubmit={handleAddDept} className="grid grid-cols-2 gap-4">
                    <Input name="name" placeholder="Department Name (e.g. Cardiology)" required />
                    <Input name="description" placeholder="Description (optional)" />
                    <div className="col-span-2 flex justify-end mt-2">
                      <Button type="submit" disabled={isPending}>{isPending ? "Creating..." : "Create Department"}</Button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map(dept => (
                  <div key={dept.id} className="p-4 border rounded-lg shadow-sm relative hover:border-primary transition-colors">
                    <button 
                      onClick={() => handleDeleteDept(dept.id, dept.name)}
                      disabled={isPending}
                      className="absolute top-3 right-3 text-red-500 hover:text-red-700"
                      title="Delete Department"
                    >
                      ✕
                    </button>
                    <h3 className="text-lg font-semibold text-gray-900">{dept.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{dept.description || "No description"}</p>
                    <div className="mt-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {dept._count.users} Staff Members
                    </div>
                  </div>
                ))}
                {departments.length === 0 && (
                  <div className="col-span-full p-8 text-center text-gray-500 border rounded-lg border-dashed">
                    No departments created yet. Create one to organize your staff.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

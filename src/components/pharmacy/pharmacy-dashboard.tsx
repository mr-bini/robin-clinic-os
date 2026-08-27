"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Pill,
  Search,
  Plus,
  Package,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

interface Medication {
  id: string;
  name: string;
  genericName: string | null;
  category: string | null;
  form: string | null;
  strength: string | null;
  unit: string | null;
  reorderLevel: number | null;
  isActive: boolean;
  currentStock: number;
  latestExpiry: string | null;
}

export function PharmacyDashboard() {
  const [medications, setMedications] = React.useState<Medication[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  const [formName, setFormName] = React.useState("");
  const [formGenericName, setFormGenericName] = React.useState("");
  const [formCategory, setFormCategory] = React.useState("medication");
  const [formForm, setFormForm] = React.useState("tablet");
  const [formStrength, setFormStrength] = React.useState("");
  const [formUnit, setFormUnit] = React.useState("pcs");
  const [formReorderLevel, setFormReorderLevel] = React.useState("");
  const initializedRef = React.useRef(false);

  const fetchMedications = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (categoryFilter) params.set("category", categoryFilter);
      const response = await fetch(`/api/pharmacy/stock?${params}`);
      const data = await response.json();
      setMedications(data.medications || []);
    } catch {
      console.error("Failed to fetch medications");
    } finally {
      setIsLoading(false);
    }
  }, [search, categoryFilter]);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetchMedications();
    }
  }, [fetchMedications]);

  function resetForm() {
    setFormName("");
    setFormGenericName("");
    setFormCategory("medication");
    setFormForm("tablet");
    setFormStrength("");
    setFormUnit("pcs");
    setFormReorderLevel("");
    setShowAddForm(false);
  }

  async function saveMedication() {
    if (!formName) return;
    setIsSaving(true);
    try {
      await fetch("/api/pharmacy/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          genericName: formGenericName || null,
          category: formCategory,
          form: formForm,
          strength: formStrength || null,
          unit: formUnit,
          reorderLevel: formReorderLevel || null,
        }),
      });
      resetForm();
      fetchMedications();
    } catch {
      console.error("Failed to save medication");
    } finally {
      setIsSaving(false);
    }
  }

  const lowStockMeds = medications.filter(
    (m) => m.reorderLevel && m.currentStock <= m.reorderLevel
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-normal text-ink tracking-tight">Pharmacy</h1>
          <p className="mt-1 text-body">Manage medications and inventory</p>
        </div>
        <Button variant="primary" onClick={() => { resetForm(); setShowAddForm(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Medication
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Pill className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{medications.length}</p>
              <p className="text-xs text-muted">Medications</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{lowStockMeds.length}</p>
              <p className="text-xs text-muted">Low Stock</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{medications.length - lowStockMeds.length}</p>
              <p className="text-xs text-muted">In Stock</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">
                {medications.reduce((sum, m) => sum + m.currentStock, 0)}
              </p>
              <p className="text-xs text-muted">Total Units</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Medication</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input placeholder="Medication Name *" value={formName} onChange={(e) => setFormName(e.target.value)} />
              <Input placeholder="Generic Name" value={formGenericName} onChange={(e) => setFormGenericName(e.target.value)} />
              <Select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                options={[
                  { value: "medication", label: "Medication" },
                  { value: "consumable", label: "Consumable" },
                  { value: "equipment", label: "Equipment" },
                ]}
              />
              <Select
                value={formForm}
                onChange={(e) => setFormForm(e.target.value)}
                options={[
                  { value: "tablet", label: "Tablet" },
                  { value: "capsule", label: "Capsule" },
                  { value: "syrup", label: "Syrup" },
                  { value: "injection", label: "Injection" },
                  { value: "cream", label: "Cream" },
                  { value: "drops", label: "Drops" },
                  { value: "inhaler", label: "Inhaler" },
                  { value: "other", label: "Other" },
                ]}
              />
              <Input placeholder="Strength (e.g. 500mg)" value={formStrength} onChange={(e) => setFormStrength(e.target.value)} />
              <Input placeholder="Unit" value={formUnit} onChange={(e) => setFormUnit(e.target.value)} />
              <Input type="number" placeholder="Reorder Level" value={formReorderLevel} onChange={(e) => setFormReorderLevel(e.target.value)} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={saveMedication} isLoading={isSaving}>Add Medication</Button>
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
                placeholder="Search medications..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { value: "", label: "All Categories" },
                { value: "medication", label: "Medication" },
                { value: "consumable", label: "Consumable" },
                { value: "equipment", label: "Equipment" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Medications List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pill className="h-4 w-4" />
            Medications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center gap-4 py-3">
                  <div className="h-12 w-12 rounded-lg bg-surface-strong" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-surface-strong rounded w-1/4" />
                    <div className="h-3 bg-surface-strong rounded w-1/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : medications.length === 0 ? (
            <div className="text-center py-12">
              <Pill className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No medications found</p>
              <p className="text-sm text-muted mt-1">Add your first medication to get started</p>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {medications.map((med) => {
                const isLow = med.reorderLevel && med.currentStock <= med.reorderLevel;
                return (
                  <div
                    key={med.id}
                    className="py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Pill className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-ink">{med.name}</p>
                          {med.strength && <span className="text-xs text-muted">{med.strength}</span>}
                          {isLow && <Badge variant="danger" size="sm">Low Stock</Badge>}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          {med.category && <Badge variant="default" size="sm">{med.category}</Badge>}
                          {med.form && <Badge variant="default" size="sm">{med.form}</Badge>}
                          {med.genericName && <span className="text-xs text-muted">{med.genericName}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink font-mono">
                          {med.currentStock} {med.unit || "pcs"}
                        </p>
                        {med.reorderLevel && (
                          <p className="text-xs text-muted">Reorder: {med.reorderLevel}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

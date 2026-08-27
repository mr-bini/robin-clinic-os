"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import {
  FlaskConical,
  Clock,
  CheckCircle,
  Search,
  Microscope,
  ChevronRight,
} from "lucide-react";

interface LabOrder {
  id: string;
  status: string;
  priority: string;
  createdAt: string;
  clinicalInfo: string | null;
  patient: { id: string; mrn: string; firstName: string; lastName: string; age: number | null; gender: string };
  doctor: { id: string; firstName: string; lastName: string };
  labTest: { id: string; name: string; code: string | null; category: string | null; sampleType: string | null; unit: string | null; referenceRange: string | null };
  results: Array<{
    id: string;
    value: string | null;
    numericValue: number | null;
    isAbnormal: boolean;
    isCritical: boolean;
    status: string;
  }>;
}

interface LabStats {
  status: string;
  _count: { id: number };
}

const statusConfig: Record<string, { variant: "success" | "warning" | "danger" | "info" | "default"; label: string }> = {
  ordered: { variant: "warning", label: "Ordered" },
  paid: { variant: "info", label: "Paid" },
  collected: { variant: "info", label: "Collected" },
  processing: { variant: "info", label: "Processing" },
  verified: { variant: "success", label: "Verified" },
  released: { variant: "success", label: "Released" },
};

export function LabWorklist() {
  const [orders, setOrders] = React.useState<LabOrder[]>([]);
  const [stats, setStats] = React.useState<LabStats[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("ordered");
  const [search, setSearch] = React.useState("");
  const [showResultEntry, setShowResultEntry] = React.useState<string | null>(null);
  const [resultValue, setResultValue] = React.useState("");
  const [resultNotes, setResultNotes] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const initializedRef = React.useRef(false);

  const fetchOrders = React.useCallback(async (status: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ status });
      const response = await fetch(`/api/lab/orders?${params}`);
      const data = await response.json();
      setOrders(data.orders || []);
      setStats(data.stats || []);
    } catch {
      console.error("Failed to fetch lab orders");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetchOrders(statusFilter);
    }
  }, [statusFilter, fetchOrders]);

  async function updateOrderStatus(orderId: string, newStatus: string) {
    try {
      await fetch(`/api/lab/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchOrders(statusFilter);
    } catch {
      console.error("Failed to update order");
    }
  }

  async function submitResult(orderId: string) {
    if (!resultValue.trim()) return;
    setIsSaving(true);
    try {
      const order = orders.find((o) => o.id === orderId);
      await fetch(`/api/lab/orders/${orderId}/results`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          results: [{
            value: resultValue,
            unit: order?.labTest?.unit || null,
            referenceRange: order?.labTest?.referenceRange || null,
            notes: resultNotes || null,
          }],
        }),
      });
      setShowResultEntry(null);
      setResultValue("");
      setResultNotes("");
      fetchOrders(statusFilter);
    } catch {
      console.error("Failed to submit result");
    } finally {
      setIsSaving(false);
    }
  }

  const statCounts = Object.fromEntries(stats.map((s) => [s.status, s._count.id]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-normal text-ink tracking-tight">Laboratory</h1>
        <p className="mt-1 text-body">Manage test orders and results</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.ordered || 0}</p>
              <p className="text-xs text-muted">Ordered</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FlaskConical className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.processing || 0}</p>
              <p className="text-xs text-muted">Processing</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Microscope className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.verified || 0}</p>
              <p className="text-xs text-muted">Verified</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{statCounts.released || 0}</p>
              <p className="text-xs text-muted">Released</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by patient name or MRN..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "ordered", label: "Ordered" },
                { value: "collected", label: "Collected" },
                { value: "processing", label: "Processing" },
                { value: "verified", label: "Verified" },
                { value: "released", label: "Released" },
                { value: "all", label: "All" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4" />
            Test Orders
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
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <FlaskConical className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No lab orders</p>
              <p className="text-sm text-muted mt-1">
                {search ? "No matching orders found" : "No orders for this status"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {orders
                .filter((o) => {
                  if (!search) return true;
                  const term = search.toLowerCase();
                  return (
                    o.patient.firstName.toLowerCase().includes(term) ||
                    o.patient.lastName.toLowerCase().includes(term) ||
                    o.patient.mrn.toLowerCase().includes(term)
                  );
                })
                .map((order) => (
                  <div
                    key={order.id}
                    className="py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar
                          firstName={order.patient.firstName}
                          lastName={order.patient.lastName}
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-ink">
                              {order.patient.firstName} {order.patient.lastName}
                            </p>
                            {order.priority === "urgent" && (
                              <Badge variant="danger" size="sm">Urgent</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-muted font-mono">{order.patient.mrn}</span>
                            <span className="text-xs text-muted">
                              {order.labTest.name}
                              {order.labTest.code && ` (${order.labTest.code})`}
                            </span>
                            {order.labTest.sampleType && (
                              <Badge variant="default" size="sm">{order.labTest.sampleType}</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant={statusConfig[order.status]?.variant || "default"} size="sm">
                          {statusConfig[order.status]?.label || order.status}
                        </Badge>

                        {order.status === "ordered" && (
                          <Button variant="primary" size="sm" onClick={() => updateOrderStatus(order.id, "collected")}>
                            Collect
                          </Button>
                        )}
                        {order.status === "collected" && (
                          <Button variant="primary" size="sm" onClick={() => updateOrderStatus(order.id, "processing")}>
                            Process
                          </Button>
                        )}
                        {order.status === "processing" && (
                          <Button variant="primary" size="sm" onClick={() => setShowResultEntry(order.id)}>
                            Enter Results
                          </Button>
                        )}
                        {order.status === "verified" && (
                          <Button variant="primary" size="sm" onClick={() => updateOrderStatus(order.id, "released")}>
                            Release
                          </Button>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted" />
                      </div>
                    </div>

                    {/* Result Entry Inline */}
                    {showResultEntry === order.id && (
                      <div className="mt-4 p-4 bg-surface-soft rounded-xl space-y-3">
                        <p className="text-sm font-medium text-ink">
                          Enter Result: {order.labTest.name}
                          {order.labTest.unit && ` (${order.labTest.unit})`}
                        </p>
                        {order.labTest.referenceRange && (
                          <p className="text-xs text-muted">
                            Reference Range: {order.labTest.referenceRange}
                          </p>
                        )}
                        <div className="flex gap-3">
                          <Input
                            placeholder="Enter result value"
                            value={resultValue}
                            onChange={(e) => setResultValue(e.target.value)}
                            className="flex-1"
                          />
                          <Input
                            placeholder="Notes (optional)"
                            value={resultNotes}
                            onChange={(e) => setResultNotes(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => submitResult(order.id)} isLoading={isSaving}>
                            Save Result
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => { setShowResultEntry(null); setResultValue(""); setResultNotes(""); }}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

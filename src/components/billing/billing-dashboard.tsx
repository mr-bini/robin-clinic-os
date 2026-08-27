"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import {
  DollarSign,
  Search,
  Plus,
  Receipt,
  CreditCard,
  CheckCircle,
  Clock,
  ChevronRight,
} from "lucide-react";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface InvoicePayment {
  id: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
  notes: string | null;
  createdAt: string;
  patient: { id: string; mrn: string; firstName: string; lastName: string };
  items: InvoiceItem[];
  payments: InvoicePayment[];
}

function formatETB(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const statusConfig: Record<string, { variant: "success" | "warning" | "danger" | "info" | "default"; label: string }> = {
  draft: { variant: "default", label: "Draft" },
  issued: { variant: "info", label: "Issued" },
  partial: { variant: "warning", label: "Partial" },
  paid: { variant: "success", label: "Paid" },
  cancelled: { variant: "danger", label: "Cancelled" },
};

export function BillingDashboard() {
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [showPayModal, setShowPayModal] = React.useState<string | null>(null);
  const [payAmount, setPayAmount] = React.useState("");
  const [payMethod, setPayMethod] = React.useState("cash");
  const [isSaving, setIsSaving] = React.useState(false);
  const initializedRef = React.useRef(false);

  const fetchInvoices = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      const response = await fetch(`/api/billing/invoices?${params}`);
      const data = await response.json();
      setInvoices(data.invoices || []);
    } catch {
      console.error("Failed to fetch invoices");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  React.useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetchInvoices();
    }
  }, [fetchInvoices]);

  async function recordPayment(invoiceId: string) {
    if (!payAmount) return;
    setIsSaving(true);
    try {
      await fetch(`/api/billing/invoices/${invoiceId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(payAmount),
          method: payMethod,
          createdBy: "current-user-id",
        }),
      });
      setShowPayModal(null);
      setPayAmount("");
      fetchInvoices();
    } catch {
      console.error("Failed to record payment");
    } finally {
      setIsSaving(false);
    }
  }

  const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.paidAmount), 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + Number(inv.dueAmount), 0);
  const paidCount = invoices.filter((i) => i.status === "paid").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-normal text-ink tracking-tight">Billing</h1>
          <p className="mt-1 text-body">Manage invoices and payments</p>
        </div>
        <Button variant="primary">
          <Plus className="h-4 w-4 mr-2" />
          New Invoice
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{formatETB(totalRevenue)}</p>
              <p className="text-xs text-muted">Total Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{formatETB(totalOutstanding)}</p>
              <p className="text-xs text-muted">Outstanding</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{invoices.length}</p>
              <p className="text-xs text-muted">Total Invoices</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">{paidCount}/{invoices.length || "-"}</p>
              <p className="text-xs text-muted">Paid</p>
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
                placeholder="Search invoices..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "", label: "All Status" },
                { value: "issued", label: "Issued" },
                { value: "partial", label: "Partial" },
                { value: "paid", label: "Paid" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Invoices List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Invoices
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
          ) : invoices.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="h-12 w-12 text-muted-soft mx-auto mb-4" />
              <p className="text-lg font-medium text-ink">No invoices found</p>
              <p className="text-sm text-muted mt-1">No invoices match the current filter</p>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="py-4 hover:bg-surface-soft -mx-8 px-8 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar
                        firstName={invoice.patient.firstName}
                        lastName={invoice.patient.lastName}
                        size="sm"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-ink">
                            {invoice.patient.firstName} {invoice.patient.lastName}
                          </p>
                          <span className="text-xs text-muted font-mono">{invoice.patient.mrn}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-muted font-mono">{invoice.invoiceNumber}</span>
                          <span className="text-xs text-muted">
                            {invoice.items.length} item{invoice.items.length !== 1 ? "s" : ""}
                          </span>
                          <span className="text-xs text-muted">
                            {new Date(invoice.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink font-mono">{formatETB(Number(invoice.total))}</p>
                        {Number(invoice.dueAmount) > 0 && (
                          <p className="text-xs text-warning-dark font-mono">
                            Due: {formatETB(Number(invoice.dueAmount))}
                          </p>
                        )}
                        {Number(invoice.paidAmount) > 0 && invoice.status !== "paid" && (
                          <p className="text-xs text-semantic-up font-mono">
                            Paid: {formatETB(Number(invoice.paidAmount))}
                          </p>
                        )}
                      </div>
                      <Badge variant={statusConfig[invoice.status]?.variant || "default"} size="sm">
                        {statusConfig[invoice.status]?.label || invoice.status}
                      </Badge>
                      {invoice.status !== "paid" && invoice.status !== "cancelled" && Number(invoice.dueAmount) > 0 && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => { setShowPayModal(invoice.id); setPayAmount(String(invoice.dueAmount)); }}
                        >
                          <CreditCard className="h-4 w-4 mr-1" />
                          Pay
                        </Button>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted" />
                    </div>
                  </div>

                  {/* Inline Payment Form */}
                  {showPayModal === invoice.id && (
                    <div className="mt-4 p-4 bg-surface-soft rounded-xl space-y-3">
                      <p className="text-sm font-medium text-ink">Record Payment for {invoice.invoiceNumber}</p>
                      <p className="text-xs text-muted">Amount Due: {formatETB(Number(invoice.dueAmount))}</p>
                      <div className="flex gap-3">
                        <Input
                          type="number"
                          placeholder="Amount"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="flex-1"
                        />
                        <Select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value)}
                          options={[
                            { value: "cash", label: "Cash" },
                            { value: "card", label: "Card" },
                            { value: "mobile_banking", label: "Mobile Banking" },
                            { value: "insurance", label: "Insurance" },
                          ]}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => recordPayment(invoice.id)} isLoading={isSaving}>
                          Record Payment
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setShowPayModal(null)}>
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

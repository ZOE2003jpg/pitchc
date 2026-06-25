import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { FileText, Clock, CheckCircle2, XCircle, TrendingUp, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/admin/StatCard";
import { getAllApplications, formatNaira } from "@/lib/mock-applications";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — Admin" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const apps = useMemo(() => getAllApplications(), []);
  const total = apps.length;
  const pending = apps.filter((a) => a.status === "Pending").length;
  const review = apps.filter((a) => a.status === "Under Review").length;
  const approved = apps.filter((a) => a.status === "Approved").length;
  const rejected = apps.filter((a) => a.status === "Rejected").length;
  const totalApprovedAmount = apps
    .filter((a) => a.status === "Approved")
    .reduce((s, a) => s + (a.approvedAmount ?? a.amountRequested), 0);

  const approvalRate = total ? Math.round((approved / total) * 100) : 0;
  const rejectionRate = total ? Math.round((rejected / total) * 100) : 0;

  // simple monthly bar chart
  const months = useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      map.set(d.toLocaleString("en", { month: "short" }), 0);
    }
    apps.forEach((a) => {
      const key = new Date(a.submittedAt).toLocaleString("en", { month: "short" });
      if (map.has(key)) map.set(key, (map.get(key) ?? 0) + 1);
    });
    return Array.from(map.entries());
  }, [apps]);

  const maxMonth = Math.max(1, ...months.map(([, v]) => v));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Reports</h1>
        <p className="text-sm text-muted-foreground">Performance metrics for loan applications.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total" value={total} icon={FileText} tone="primary" />
        <StatCard label="Pending" value={pending} icon={Clock} tone="warning" />
        <StatCard label="Approved" value={approved} icon={CheckCircle2} tone="success" />
        <StatCard label="Rejected" value={rejected} icon={XCircle} tone="danger" />
        <StatCard label="Approval rate" value={`${approvalRate}%`} icon={Percent} tone="success" />
        <StatCard label="Rejection rate" value={`${rejectionRate}%`} icon={Percent} tone="danger" />
        <StatCard label="Under review" value={review} icon={Clock} tone="info" />
        <StatCard label="Total approved (₦)" value={formatNaira(totalApprovedAmount)} icon={TrendingUp} tone="success" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Applications by month</CardTitle>
            <CardDescription>Last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-56 items-end justify-between gap-3">
              {months.map(([m, v]) => (
                <div key={m} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                  <div className="text-xs font-semibold text-foreground">{v}</div>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary/60"
                    style={{ height: `${(v / maxMonth) * 100}%`, minHeight: 4 }}
                  />
                  <div className="text-xs text-muted-foreground">{m}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status distribution</CardTitle>
            <CardDescription>Share of applications by status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Approved", n: approved, color: "bg-emerald-500" },
              { label: "Pending", n: pending, color: "bg-amber-500" },
              { label: "Under Review", n: review, color: "bg-blue-500" },
              { label: "Rejected", n: rejected, color: "bg-rose-500" },
            ].map((row) => {
              const pct = total ? Math.round((row.n / total) * 100) : 0;
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
                      {row.label}
                    </span>
                    <span className="font-semibold">{row.n} ({pct}%)</span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

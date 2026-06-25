import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { format } from "date-fns";
import { FileText, Clock, CheckCircle2, XCircle, TrendingUp, Users, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/admin/StatCard";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { getAllApplications, formatNaira } from "@/lib/mock-applications";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Dashboard — Admin" }] }),
  component: DashboardPage,
});

function DashboardPage() {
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

  const recent = [...apps]
    .sort((a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of loan applications and activity.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applications" value={total} icon={FileText} tone="primary" hint="All time" />
        <StatCard label="Pending" value={pending} icon={Clock} tone="warning" hint="Awaiting review" />
        <StatCard label="Approved" value={approved} icon={CheckCircle2} tone="success" hint={formatNaira(totalApprovedAmount)} />
        <StatCard label="Rejected" value={rejected} icon={XCircle} tone="danger" hint={`${total - approved - rejected} in progress`} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>Latest 6 applications submitted</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/applications">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={a.passport} alt={a.firstName} />
                            <AvatarFallback>{a.firstName[0]}{a.surname[0]}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{a.firstName} {a.surname}</div>
                            <div className="truncate text-xs text-muted-foreground">{a.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{formatNaira(a.amountRequested)}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {format(new Date(a.submittedAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell><StatusBadge status={a.status} /></TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link to="/admin/applications/$id" params={{ id: a.id }}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Approval rate</span>
                  <span className="font-semibold">{approvalRate}%</span>
                </div>
                <Progress value={approvalRate} />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Under review</span>
                  <span className="font-semibold">{review}</span>
                </div>
                <Progress value={total ? (review / total) * 100 : 0} />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Pending</span>
                  <span className="font-semibold">{pending}</span>
                </div>
                <Progress value={total ? (pending / total) * 100 : 0} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Users className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">Unique applicants</div>
                  <div className="text-xs text-muted-foreground">{total} this period</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">Total disbursed</div>
                  <div className="text-xs text-muted-foreground">{formatNaira(totalApprovedAmount)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

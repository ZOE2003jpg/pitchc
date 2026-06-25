import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { getAllApplications, formatNaira, type AppStatus } from "@/lib/mock-applications";

export const Route = createFileRoute("/admin/applications")({
  head: () => ({ meta: [{ title: "Applications — Admin" }] }),
  component: ApplicationsPage,
});

const FILTERS: ("All" | AppStatus)[] = ["All", "Pending", "Under Review", "Approved", "Rejected"];
const PAGE_SIZE = 8;

function ApplicationsPage() {
  const all = useMemo(() => getAllApplications(), []);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | AppStatus>("All");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = all
      .filter((a) => (filter === "All" ? true : a.status === filter))
      .filter((a) =>
        q
          ? `${a.firstName} ${a.surname} ${a.id} ${a.email}`.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => {
        const diff = +new Date(b.submittedAt) - +new Date(a.submittedAt);
        return sortDesc ? diff : -diff;
      });
    return list;
  }, [all, search, filter, sortDesc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Applications</h1>
        <p className="text-sm text-muted-foreground">Review and manage all loan applications.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div>
              <CardTitle>All applications</CardTitle>
              <CardDescription>{filtered.length} result{filtered.length === 1 ? "" : "s"}</CardDescription>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by name, ID, email"
                className="pl-9 sm:w-64"
              />
            </div>
            <Select value={filter} onValueChange={(v) => { setFilter(v as "All" | AppStatus); setPage(1); }}>
              <SelectTrigger className="sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FILTERS.map((f) => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>
                    <button
                      className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground hover:text-foreground"
                      onClick={() => setSortDesc((s) => !s)}
                    >
                      Date <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-16 text-center text-sm text-muted-foreground">
                      No applications match your filters.
                    </TableCell>
                  </TableRow>
                ) : pageItems.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={a.passport} alt={a.firstName} />
                          <AvatarFallback>{a.firstName[0]}{a.surname[0]}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{a.firstName} {a.surname}</div>
                          <div className="truncate text-xs text-muted-foreground">{a.id} • {a.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">{formatNaira(a.amountRequested)}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {format(new Date(a.submittedAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell><StatusBadge status={a.status} /></TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/admin/applications/$id" params={{ id: a.id }}>
                          <Eye className="mr-1 h-3.5 w-3.5" /> View
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between gap-2 border-t px-4 py-3">
            <div className="text-xs text-muted-foreground">
              Page {safePage} of {totalPages}
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="outline" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

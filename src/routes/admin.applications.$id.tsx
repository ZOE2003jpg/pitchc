import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowLeft, Printer, FileText, User, Briefcase, Banknote, Users, Paperclip, Info, Check, XCircle, Clock, Building2,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Timeline } from "@/components/admin/Timeline";
import {
  getApplicationById, updateApplication, appendTimeline, formatNaira, type AppStatus,
} from "@/lib/mock-applications";

export const Route = createFileRoute("/admin/applications/$id")({
  head: () => ({ meta: [{ title: "Application Details — Admin" }] }),
  component: ApplicationDetailsPage,
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <h2 className="text-lg font-semibold">Application not found</h2>
      <Button asChild variant="link" className="mt-2">
        <Link to="/admin/applications">Back to applications</Link>
      </Button>
    </div>
  ),
});

function Section({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">{children}</CardContent>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 break-words text-sm font-medium text-foreground">{value ?? "—"}</div>
    </div>
  );
}

function ApplicationDetailsPage() {
  const { id } = Route.useParams();
  const router = useRouter();
  const app = useMemo(() => getApplicationById(id), [id]);

  const [approvedAmount, setApprovedAmount] = useState(app?.approvedAmount?.toString() ?? app?.amountRequested.toString() ?? "");
  const [interestRate, setInterestRate] = useState(app?.interestRate?.toString() ?? "12");
  const [repaymentDuration, setRepaymentDuration] = useState(app?.repaymentDuration ?? app?.tenor ?? "12 months");
  const [reviewNotes, setReviewNotes] = useState(app?.reviewNotes ?? "");

  if (!app) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-lg font-semibold">Application not found</h2>
        <Button asChild variant="link" className="mt-2">
          <Link to="/admin/applications">Back to applications</Link>
        </Button>
      </div>
    );
  }

  const handleDecision = (status: AppStatus, label: string, note?: string) => {
    updateApplication(app.id, {
      status,
      approvedAmount: status === "Approved" ? Number(approvedAmount) : app.approvedAmount,
      interestRate: status === "Approved" ? Number(interestRate) : app.interestRate,
      repaymentDuration: status === "Approved" ? repaymentDuration : app.repaymentDuration,
      reviewNotes: reviewNotes || app.reviewNotes,
      reviewedAt: new Date().toISOString(),
    });
    appendTimeline(app.id, { label, at: new Date().toISOString(), note });
    toast.success(`Application ${status.toLowerCase()}`);
    router.invalidate();
  };

  return (
    <div className="space-y-6">
      {/* Toolbar (hidden on print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link to="/admin/applications">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to applications
          </Link>
        </Button>
        <Button onClick={() => window.print()} variant="outline">
          <Printer className="mr-2 h-4 w-4" /> Print Application
        </Button>
      </div>

      {/* Print-only letterhead */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-primary pb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-7 w-7" />
          </div>
          <div>
            <div className="text-xl font-bold">Pitch Capital Limited</div>
            <div className="text-xs text-muted-foreground">Official Loan Application Record</div>
          </div>
        </div>
        <div className="text-right text-xs">
          <div>Application ID: <strong>{app.id}</strong></div>
          <div>Generated: {format(new Date(), "PPP")}</div>
        </div>
      </div>

      {/* Applicant header */}
      <Card>
        <CardContent className="flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center">
          <img
            src={app.passport}
            alt={`${app.firstName} ${app.surname}`}
            className="h-32 w-32 shrink-0 rounded-xl border-4 border-primary/20 object-cover shadow-sm sm:h-36 sm:w-36"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold leading-tight">{app.firstName} {app.middleName} {app.surname}</h2>
              <StatusBadge status={app.status} />
            </div>
            <div className="text-sm text-muted-foreground">{app.id} • Submitted {format(new Date(app.submittedAt), "PPP")}</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 pt-2 text-sm sm:grid-cols-4">
              <div>
                <div className="text-xs text-muted-foreground">Requested</div>
                <div className="font-semibold">{formatNaira(app.amountRequested)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Tenor</div>
                <div className="font-semibold">{app.tenor}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Phone</div>
                <div className="font-semibold">{app.phone}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Email</div>
                <div className="truncate font-semibold">{app.email}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Personal Information" icon={User}>
            <Field label="Surname" value={app.surname} />
            <Field label="First name" value={app.firstName} />
            <Field label="Middle name" value={app.middleName || "—"} />
            <Field label="Date of birth" value={format(new Date(app.dob), "PPP")} />
            <Field label="Gender" value={app.gender} />
            <Field label="Marital status" value={app.maritalStatus} />
            <Field label="Phone" value={app.phone} />
            <Field label="Email" value={app.email} />
            <div className="sm:col-span-2">
              <Field label="Residential address" value={app.address} />
            </div>
          </Section>

          <Section title="Employment Information" icon={Briefcase}>
            <Field label="IPPIS / Staff ID" value={app.ippis} />
            <Field label="Employer" value={app.employer} />
            <Field label="Paypoint" value={app.paypoint} />
            <Field label="Monthly income" value={formatNaira(app.monthlyIncome)} />
            <Field label="Date of employment" value={format(new Date(app.dateOfEmployment), "PPP")} />
            <Field label="Date of retirement" value={format(new Date(app.dateOfRetirement), "PPP")} />
          </Section>

          <Section title="Loan Information" icon={Banknote}>
            <Field label="Amount requested" value={formatNaira(app.amountRequested)} />
            <Field label="Tenor" value={app.tenor} />
            <div className="sm:col-span-2">
              <Field label="Purpose" value={app.purpose} />
            </div>
            <Field label="Bank" value={app.bank} />
            <Field label="Account number" value={app.accountNo} />
            <Field label="Alternate account" value={app.altAccount || "—"} />
            <Field label="BVN" value={app.bvn} />
          </Section>

          <Section title="Guarantor / Next of Kin" icon={Users}>
            <Field label="Name" value={app.nokName} />
            <Field label="Relationship" value={app.nokRelationship} />
            <Field label="Phone" value={app.nokPhone} />
            <div className="sm:col-span-2">
              <Field label="Address" value={app.nokAddress} />
            </div>
          </Section>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Paperclip className="h-4 w-4 text-primary" /> Uploaded Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {app.documents.map((d, i) => (
                <a
                  key={i}
                  href={d.url}
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:border-primary hover:bg-muted/50"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{d.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{d.type}</div>
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>

          <Section title="Additional Information" icon={Info}>
            <Field label="Submitted at" value={format(new Date(app.submittedAt), "PPP p")} />
            <Field label="Last reviewed" value={app.reviewedAt ? format(new Date(app.reviewedAt), "PPP p") : "—"} />
          </Section>
        </div>

        <div className="space-y-6">
          {/* Review panel — hidden on print */}
          <Card className="border-primary/30 print:hidden">
            <CardHeader>
              <CardTitle>Loan Review & Decision</CardTitle>
              <CardDescription>Capture the review terms before approving.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="approvedAmount">Approved amount (₦)</Label>
                <Input id="approvedAmount" type="number" value={approvedAmount} onChange={(e) => setApprovedAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="interestRate">Interest rate (%)</Label>
                <Input id="interestRate" type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Repayment duration</Label>
                <Select value={repaymentDuration} onValueChange={setRepaymentDuration}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["3 months", "6 months", "9 months", "12 months", "18 months", "24 months", "36 months"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Review notes / remarks</Label>
                <Textarea id="notes" rows={3} value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} placeholder="Add a remark for the record" />
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-2">
                <ConfirmAction
                  trigger={
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                      <Check className="mr-2 h-4 w-4" /> Approve loan
                    </Button>
                  }
                  title="Approve this loan?"
                  description={`This will mark ${app.firstName} ${app.surname}'s application as Approved at ${formatNaira(Number(approvedAmount))}.`}
                  confirmLabel="Approve"
                  onConfirm={() => handleDecision("Approved", "Loan Approved", reviewNotes || `Approved at ${formatNaira(Number(approvedAmount))}`)}
                />
                <ConfirmAction
                  trigger={
                    <Button variant="outline" className="w-full">
                      <Clock className="mr-2 h-4 w-4" /> Mark as under review
                    </Button>
                  }
                  title="Mark as under review?"
                  description="The applicant will be notified that their file is being reviewed."
                  confirmLabel="Mark under review"
                  onConfirm={() => handleDecision("Under Review", "Marked Under Review", reviewNotes || undefined)}
                />
                <ConfirmAction
                  trigger={
                    <Button variant="destructive" className="w-full">
                      <XCircle className="mr-2 h-4 w-4" /> Reject loan
                    </Button>
                  }
                  title="Reject this loan?"
                  description="This action will mark the application as Rejected. Please add a remark explaining the decision."
                  confirmLabel="Reject"
                  destructive
                  onConfirm={() => handleDecision("Rejected", "Loan Rejected", reviewNotes || "Application rejected")}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Application Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline events={app.timeline} />
            </CardContent>
          </Card>

          {/* Print-only approval summary */}
          <Card className="hidden print:block">
            <CardHeader><CardTitle className="text-base">Approval Summary</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>Status:</strong> {app.status}</div>
              <div><strong>Approved amount:</strong> {formatNaira(app.approvedAmount)}</div>
              <div><strong>Interest rate:</strong> {app.interestRate ? `${app.interestRate}%` : "—"}</div>
              <div><strong>Repayment:</strong> {app.repaymentDuration ?? "—"}</div>
              <div><strong>Remarks:</strong> {app.reviewNotes ?? "—"}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Print-only signature section */}
      <div className="hidden print:grid grid-cols-2 gap-8 pt-12">
        <div>
          <div className="border-t pt-2 text-sm">Applicant signature & date</div>
        </div>
        <div>
          <div className="border-t pt-2 text-sm">Authorized officer signature & date</div>
        </div>
      </div>
    </div>
  );
}

function ConfirmAction({
  trigger, title, description, confirmLabel, onConfirm, destructive,
}: {
  trigger: React.ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className={destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : undefined}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

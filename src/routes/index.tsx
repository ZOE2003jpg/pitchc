import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, ChevronLeft, ChevronRight, Check, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pitch Capital — Loan Application" },
      { name: "description", content: "Apply for a Pitch Capital loan in minutes. Secure, simple, and tailored for salary-earners." },
      { property: "og:title", content: "Pitch Capital — Loan Application" },
      { property: "og:description", content: "Apply for a Pitch Capital loan in minutes. Secure, simple, and tailored for salary-earners." },
    ],
  }),
  component: LoanApplication,
});

const MARITAL = ["Single", "Married", "Divorced", "Widowed"];
const RELATIONSHIPS = ["Spouse", "Parent", "Sibling", "Child", "Relative", "Friend", "Colleague"];
const PAYPOINTS = ["Federal Government (IPPIS)", "State Government", "Local Government", "Parastatal", "Military / Paramilitary", "Other"];
const TENORS = ["3 months", "6 months", "9 months", "12 months", "18 months", "24 months", "36 months"];
const BANKS = [
  "Access Bank", "Citibank", "Ecobank", "Fidelity Bank", "First Bank of Nigeria",
  "First City Monument Bank (FCMB)", "Globus Bank", "Guaranty Trust Bank (GTBank)",
  "Heritage Bank", "Keystone Bank", "Polaris Bank", "Providus Bank", "Stanbic IBTC",
  "Standard Chartered", "Sterling Bank", "SunTrust Bank", "Union Bank", "United Bank for Africa (UBA)",
  "Unity Bank", "Wema Bank", "Zenith Bank",
];

type FormData = {
  passport: string;
  surname: string; firstName: string; middleName: string;
  dob: Date | undefined; maritalStatus: string;
  address: string; phone: string;
  ippis: string; dateOfEmployment: Date | undefined; dateOfRetirement: Date | undefined;
  paypoint: string; monthlyIncome: string;
  nokName: string; nokAddress: string; nokPhone: string; nokRelationship: string;
  bank: string; accountNo: string; altAccount: string; bvn: string;
  existingLoan: string;
  loanAmount: string; tenor: string; deductionStart: Date | undefined;
  brokerCode: string;
  agree: boolean; signatureName: string;
};

const initial: FormData = {
  passport: "",
  surname: "", firstName: "", middleName: "",
  dob: undefined, maritalStatus: "",
  address: "", phone: "",
  ippis: "", dateOfEmployment: undefined, dateOfRetirement: undefined,
  paypoint: "", monthlyIncome: "",
  nokName: "", nokAddress: "", nokPhone: "", nokRelationship: "",
  bank: "", accountNo: "", altAccount: "", bvn: "",
  existingLoan: "",
  loanAmount: "", tenor: "", deductionStart: undefined,
  brokerCode: "",
  agree: false, signatureName: "",
};

const STEPS = ["Personal", "Employment", "Bank & Next of Kin", "Loan & Agreement"];

function LoanApplication() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(initial);
  const [submitted, setSubmitted] = useState(false);

  const update = <K extends keyof FormData>(k: K, v: FormData[K]) => setData((d) => ({ ...d, [k]: v }));

  const validateStep = (): boolean => {
    if (step === 0) {
      if (!data.surname || !data.firstName || !data.dob || !data.maritalStatus || !data.address || !data.phone) {
        toast.error("Please fill all required fields."); return false;
      }
      if (!data.passport) { toast.error("Please upload a passport photograph."); return false; }
    }
    if (step === 1) {
      if (!data.ippis || !data.dateOfEmployment || !data.dateOfRetirement || !data.paypoint || !data.monthlyIncome) {
        toast.error("Please fill all required fields."); return false;
      }
    }
    if (step === 2) {
      if (!data.nokName || !data.nokPhone || !data.nokRelationship || !data.bank || !data.accountNo || !data.bvn) {
        toast.error("Please fill all required fields."); return false;
      }
      if (data.bvn.length !== 11) { toast.error("BVN must be 11 digits."); return false; }
    }
    if (step === 3) {
      if (!data.loanAmount || !data.tenor || !data.agree || !data.signatureName) {
        toast.error("Complete loan details and accept the agreement."); return false;
      }
    }
    return true;
  };

  const next = () => { if (validateStep()) setStep((s) => Math.min(STEPS.length - 1, s + 1)); };
  const prev = () => setStep((s) => Math.max(0, s - 1));
  const submit = () => {
    if (!validateStep()) return;
    setSubmitted(true);
    toast.success("Application submitted successfully.");
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-card border rounded-xl p-8 text-center shadow-sm">
          <div className="mx-auto w-14 h-14 rounded-full bg-accent flex items-center justify-center mb-4">
            <Check className="w-7 h-7 text-accent-foreground" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Application received</h1>
          <p className="mt-2 text-muted-foreground">
            Thank you, {data.firstName}. Our team will review your application and get back to you within 48 hours.
          </p>
          <Button className="mt-6" onClick={() => { setSubmitted(false); setStep(0); setData(initial); }}>
            Submit another application
          </Button>
        </div>
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-accent flex items-center justify-center">
              <Building2 className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <div className="font-semibold tracking-tight">Pitch Capital Limited</div>
              <div className="text-xs opacity-80">Loans · Investments · Advisory</div>
            </div>
          </div>
          <div className="hidden sm:block text-right text-xs opacity-80">
            <div>info@pitchcapital.ng</div>
            <div>0808 553 3191</div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Loan Application</h1>
          <p className="text-muted-foreground text-sm mt-1">Complete all four steps to submit your application.</p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            {STEPS.map((label, i) => (
              <div key={label} className="flex-1 flex items-center gap-2 min-w-0">
                <div className={cn(
                  "w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold border",
                  i < step && "bg-accent border-accent text-accent-foreground",
                  i === step && "bg-primary border-primary text-primary-foreground",
                  i > step && "bg-background border-border text-muted-foreground",
                )}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={cn("text-xs sm:text-sm truncate", i === step ? "text-foreground font-medium" : "text-muted-foreground")}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
        </div>

        <div className="bg-card border rounded-xl shadow-sm p-5 sm:p-8">
          {step === 0 && <PersonalStep data={data} update={update} />}
          {step === 1 && <EmploymentStep data={data} update={update} />}
          {step === 2 && <BankNokStep data={data} update={update} />}
          {step === 3 && <LoanStep data={data} update={update} />}

          <div className="mt-8 pt-6 border-t flex items-center justify-between gap-3">
            <Button variant="outline" onClick={prev} disabled={step === 0}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next}>Continue <ChevronRight className="w-4 h-4 ml-1" /></Button>
            ) : (
              <Button onClick={submit} className="bg-accent text-accent-foreground hover:bg-accent/90">
                Submit application
              </Button>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs text-muted-foreground text-center">
          Information you provide is treated in strict confidence.
        </p>
      </main>
      <Toaster />
    </div>
  );
}

type StepProps = { data: FormData; update: <K extends keyof FormData>(k: K, v: FormData[K]) => void };

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label} {required && <span className="text-destructive">*</span>}</Label>
      {children}
    </div>
  );
}

function DateField({ value, onChange, placeholder, max }: { value: Date | undefined; onChange: (d: Date | undefined) => void; placeholder: string; max?: Date }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !value && "text-muted-foreground")}>
          <CalendarIcon className="w-4 h-4 mr-2" />
          {value ? format(value, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={onChange}
          captionLayout="dropdown"
          defaultMonth={value ?? new Date(1990, 0)}
          startMonth={new Date(1940, 0)}
          endMonth={max ?? new Date(2070, 11)}
          disabled={max ? { after: max } : undefined}
          className={cn("p-3 pointer-events-auto")}
        />
      </PopoverContent>
    </Popover>
  );
}

function SectionTitle({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {desc && <p className="text-sm text-muted-foreground mt-0.5">{desc}</p>}
    </div>
  );
}

function PersonalStep({ data, update }: StepProps) {
  const onPassport = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast.error("Image must be under 3MB."); return; }
    const reader = new FileReader();
    reader.onload = () => update("passport", String(reader.result));
    reader.readAsDataURL(file);
  };
  return (
    <div>
      <SectionTitle title="Personal information" desc="Tell us a bit about yourself." />

      <div className="mb-5 flex items-start gap-4">
        <div className="w-28 h-32 rounded-md border bg-secondary/40 overflow-hidden flex items-center justify-center shrink-0">
          {data.passport ? (
            <img src={data.passport} alt="Passport preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-[10px] text-muted-foreground text-center px-2">Passport photograph</span>
          )}
        </div>
        <div className="flex-1">
          <Label className="text-sm">Passport photograph <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1 mb-2">Upload a recent passport-style photo (JPG/PNG, max 3MB).</p>
          <Input type="file" accept="image/*" onChange={(e) => onPassport(e.target.files?.[0])} />
          {data.passport && (
            <Button type="button" variant="ghost" size="sm" className="mt-2 h-7 px-2 text-xs" onClick={() => update("passport", "")}>
              Remove photo
            </Button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Surname" required><Input value={data.surname} onChange={(e) => update("surname", e.target.value)} /></Field>
        <Field label="First name" required><Input value={data.firstName} onChange={(e) => update("firstName", e.target.value)} /></Field>
        <Field label="Middle name"><Input value={data.middleName} onChange={(e) => update("middleName", e.target.value)} /></Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Date of birth" required>
          <DateField value={data.dob} onChange={(d) => update("dob", d)} placeholder="Pick your date of birth" max={new Date()} />
        </Field>
        <Field label="Marital status" required>
          <Select value={data.maritalStatus} onValueChange={(v) => update("maritalStatus", v)}>
            <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
            <SelectContent>
              {MARITAL.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Permanent address" required>
          <Textarea rows={3} value={data.address} onChange={(e) => update("address", e.target.value)} />
        </Field>
        <Field label="Telephone number" required>
          <Input type="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} placeholder="080X XXX XXXX" />
        </Field>
      </div>
    </div>
  );
}

function EmploymentStep({ data, update }: StepProps) {
  return (
    <div>
      <SectionTitle title="Employment details" desc="Your payroll and employer information." />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="IPPIS / Staff number" required><Input value={data.ippis} onChange={(e) => update("ippis", e.target.value)} /></Field>
        <Field label="Paypoint" required>
          <Select value={data.paypoint} onValueChange={(v) => update("paypoint", v)}>
            <SelectTrigger><SelectValue placeholder="Select paypoint" /></SelectTrigger>
            <SelectContent>
              {PAYPOINTS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Date of employment" required>
          <DateField value={data.dateOfEmployment} onChange={(d) => update("dateOfEmployment", d)} placeholder="Pick a date" max={new Date()} />
        </Field>
        <Field label="Date of retirement" required>
          <DateField value={data.dateOfRetirement} onChange={(d) => update("dateOfRetirement", d)} placeholder="Pick a date" />
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Guaranteed monthly income (₦)" required>
          <Input inputMode="numeric" value={data.monthlyIncome} onChange={(e) => update("monthlyIncome", e.target.value.replace(/[^0-9]/g, ""))} />
        </Field>
        <Field label="Existing monthly loan deduction (₦)">
          <Input inputMode="numeric" value={data.existingLoan} onChange={(e) => update("existingLoan", e.target.value.replace(/[^0-9]/g, ""))} placeholder="0" />
        </Field>
      </div>
    </div>
  );
}

function BankNokStep({ data, update }: StepProps) {
  return (
    <div>
      <SectionTitle title="Bank & next of kin" desc="MFB accounts are not accepted." />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Bank" required>
          <Select value={data.bank} onValueChange={(v) => update("bank", v)}>
            <SelectTrigger><SelectValue placeholder="Select bank" /></SelectTrigger>
            <SelectContent>
              {BANKS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Account number" required>
          <Input inputMode="numeric" maxLength={10} value={data.accountNo} onChange={(e) => update("accountNo", e.target.value.replace(/[^0-9]/g, ""))} />
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Alternate account details">
          <Input value={data.altAccount} onChange={(e) => update("altAccount", e.target.value)} placeholder="Bank · Account no" />
        </Field>
        <Field label="BVN" required>
          <Input inputMode="numeric" maxLength={11} value={data.bvn} onChange={(e) => update("bvn", e.target.value.replace(/[^0-9]/g, ""))} placeholder="11 digits" />
        </Field>
      </div>

      <div className="border-t my-6" />

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Next of kin — full name" required>
          <Input value={data.nokName} onChange={(e) => update("nokName", e.target.value)} />
        </Field>
        <Field label="Relationship" required>
          <Select value={data.nokRelationship} onValueChange={(v) => update("nokRelationship", v)}>
            <SelectTrigger><SelectValue placeholder="Select relationship" /></SelectTrigger>
            <SelectContent>
              {RELATIONSHIPS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Next of kin address">
          <Textarea rows={3} value={data.nokAddress} onChange={(e) => update("nokAddress", e.target.value)} />
        </Field>
        <Field label="Next of kin phone" required>
          <Input type="tel" value={data.nokPhone} onChange={(e) => update("nokPhone", e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

function LoanStep({ data, update }: StepProps) {
  return (
    <div>
      <SectionTitle title="Loan request & agreement" desc="Specify the amount and review the terms." />
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Loan amount requested (₦)" required>
          <Input inputMode="numeric" value={data.loanAmount} onChange={(e) => update("loanAmount", e.target.value.replace(/[^0-9]/g, ""))} />
        </Field>
        <Field label="Tenor" required>
          <Select value={data.tenor} onValueChange={(v) => update("tenor", v)}>
            <SelectTrigger><SelectValue placeholder="Select tenor" /></SelectTrigger>
            <SelectContent>
              {TENORS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Preferred deduction start date">
          <DateField value={data.deductionStart} onChange={(d) => update("deductionStart", d)} placeholder="Pick a date" />
        </Field>
        <Field label="Broker code (optional)">
          <Input value={data.brokerCode} onChange={(e) => update("brokerCode", e.target.value)} />
        </Field>
      </div>

      <div className="mt-6 rounded-lg border bg-secondary/40 p-4 max-h-72 overflow-y-auto text-xs text-foreground leading-relaxed space-y-3">
        <p className="font-semibold text-sm">Loan Agreement — Terms & Conditions</p>

        <p><span className="font-semibold">1. Authorization to Verify.</span> I hereby authorize Pitch Capital Limited (hereinafter "the Company") to make any and all enquiries it considers necessary to verify the information provided in this application, including but not limited to references to my employer, bankers, credit bureaus, and any other person or institution.</p>

        <p><span className="font-semibold">2. Salary Deduction at Source.</span> I irrevocably authorize my employer and/or the relevant salary-paying authority (IPPIS, State Treasury, or Parastatal) to deduct from my monthly salary the agreed instalment and remit same directly to Pitch Capital Limited, until the loan together with all interest, fees and charges has been fully repaid.</p>

        <p><span className="font-semibold">3. Interest, Fees & Charges.</span> The loan attracts interest, management fees, insurance and processing fees at the prevailing rate published by the Company at the time of disbursement. I acknowledge that these charges form part of the total repayable amount.</p>

        <p><span className="font-semibold">4. Pre-Liquidation / Top-Up Penalty.</span> Any pre-liquidation, refinancing, or top-up of this loan attracts a penal charge of ten percent (10%) of the outstanding principal in the first month, and seven and a half percent (7.5%) per month from the second month up to the sixth month. After the sixth month, the Company's standard pre-liquidation policy shall apply.</p>

        <p><span className="font-semibold">5. Default & Recovery.</span> Failure to meet any repayment when due shall constitute default. In the event of default, the entire outstanding balance shall become immediately due and payable, and the Company shall be entitled to recover same through any lawful means, including direct debit on my designated and alternate bank accounts, instruction to my employer, or legal action — the cost of which shall be borne by me.</p>

        <p><span className="font-semibold">6. Leaving Service.</span> Should I resign, retire, be dismissed, transferred, or otherwise leave service before the loan is fully repaid, I irrevocably authorize my employer to recover any outstanding balance from my terminal benefits, gratuity, pension, or any other entitlement due to me, and remit same to Pitch Capital Limited.</p>

        <p><span className="font-semibold">7. Existing Obligations.</span> I declare that I have no other pending payroll-deductible loan obligation that has not been disclosed in this application, and I undertake not to obtain any further salary-deductible facility from any other institution without the prior written consent of Pitch Capital Limited while this loan subsists.</p>

        <p><span className="font-semibold">8. Bank Account Mandate.</span> I confirm that the bank account details provided are correct and are in my name. I authorize the Company to place a lien on, set off against, or debit the said account (and the alternate account provided) for any sum due under this agreement.</p>

        <p><span className="font-semibold">9. Data & Credit Reporting.</span> I consent to my personal and credit information being shared with licensed credit bureaus, the Central Bank of Nigeria, and other regulatory bodies, and to my details being reported in the event of default.</p>

        <p><span className="font-semibold">10. Declaration.</span> I declare that the information provided in this application is true, complete and accurate to the best of my knowledge, and I understand that any false statement may result in the rejection of this application, recall of the facility, and/or prosecution. I have read and understood the terms above and accept them without reservation.</p>
      </div>

      <div className="mt-4 flex items-start gap-3">
        <Checkbox id="agree" checked={data.agree} onCheckedChange={(v) => update("agree", Boolean(v))} className="mt-1" />
        <Label htmlFor="agree" className="text-sm font-normal leading-snug cursor-pointer">
          I have read, understood and agree to the terms and conditions above.
        </Label>
      </div>

      <div className="mt-4">
        <Field label="Signature (type your full name)" required>
          <Input value={data.signatureName} onChange={(e) => update("signatureName", e.target.value)} placeholder="Full name as signature" />
        </Field>
      </div>
    </div>
  );
}

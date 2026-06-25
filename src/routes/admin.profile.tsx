import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { User, Lock, Settings as SettingsIcon, Mail, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getSession, getProfile, saveProfile, getDisplayIdentity } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({ meta: [{ title: "Profile — Admin" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [initials, setInitials] = useState("A");

  useEffect(() => {
    const s = getSession();
    const p = getProfile();
    const id = getDisplayIdentity();
    if (s) setEmail(s.email);
    setName(p.name);
    setPhone(p.phone);
    setRole(p.role);
    setInitials(id.initials);
  }, []);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [settings, setSettings] = useState({ emailAlerts: false, weeklyReport: false, twoFA: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="text-lg font-bold">{name || "Unnamed admin"}</div>
              <div className="text-sm text-muted-foreground">{role || "No role set"}</div>
            </div>
            <div className="mt-2 flex w-full flex-col gap-2 text-sm">
              <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{email || "—"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span>Role: {role || "—"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><User className="h-4 w-4 text-primary" /> Profile Information</CardTitle>
              <CardDescription>Update your personal details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveProfile({ name: name.trim(), phone: phone.trim(), role: role.trim() });
                  setInitials(getDisplayIdentity().initials);
                  toast.success("Profile updated");
                }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Add phone number" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="role">Role / title</Label>
                  <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Administrator" />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit">Save changes</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Lock className="h-4 w-4 text-primary" /> Change Password</CardTitle>
              <CardDescription>Use a strong, unique password.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!pw.current || !pw.next) return toast.error("All fields are required");
                  if (pw.next !== pw.confirm) return toast.error("New passwords do not match");
                  setPw({ current: "", next: "", confirm: "" });
                  toast.success("Password updated");
                }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-3"
              >
                <div className="space-y-2 sm:col-span-3">
                  <Label htmlFor="current">Current password</Label>
                  <Input id="current" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="next">New password</Label>
                  <Input id="next" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Confirm</Label>
                  <Input id="confirm" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
                </div>
                <div className="flex items-end">
                  <Button type="submit" className="w-full">Update password</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><SettingsIcon className="h-4 w-4 text-primary" /> Account Settings</CardTitle>
              <CardDescription>Notifications and security.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {[
                { key: "emailAlerts" as const, label: "Email alerts", desc: "Get notified when a new application is submitted." },
                { key: "weeklyReport" as const, label: "Weekly report", desc: "Receive a summary email every Monday." },
                { key: "twoFA" as const, label: "Two-factor authentication", desc: "Add an extra layer of security to your account." },
              ].map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{row.label}</div>
                    <div className="text-xs text-muted-foreground">{row.desc}</div>
                  </div>
                  <Switch
                    checked={settings[row.key]}
                    onCheckedChange={(v) => { setSettings((s) => ({ ...s, [row.key]: v })); toast.success("Preference saved"); }}
                  />
                </div>
              ))}
              <Separator />
              <div className="pt-3">
                <Button variant="destructive">Sign out everywhere</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

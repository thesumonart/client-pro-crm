"use client";

import {
  Bell,
  Building2,
  CreditCard,
  Globe,
  Languages,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Shield,
  Sun,
  Upload,
  User,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { useShell } from "@/components/shell/shell-context";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/checkbox";
import {
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useLocalValue } from "@/hooks/use-storage";
import { seedSettings } from "@/lib/seed";
import { KEYS } from "@/lib/storage";
import type { AppSettings, UserProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "general", label: "General", icon: Globe },
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "language", label: "Language", icon: Languages },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "organization", label: "Organization", icon: Building2 },
];

export default function SettingsPage() {
  return (
    <React.Suspense fallback={null}>
      <SettingsView />
    </React.Suspense>
  );
}

function SettingsView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { collapsed } = useShell();
  const tabParam = searchParams.get("tab") ?? "general";
  const [tab, setTab] = React.useState(tabParam);
  React.useEffect(() => setTab(tabParam), [tabParam]);

  const setTabAndUrl = (id: string) => {
    setTab(id);
    router.replace(`/settings?tab=${id}`);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        description="Manage your workspace and account preferences."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Settings" },
        ]}
      />

      {/*
       * When the sidebar is collapsed the sidebar settings submenu is hidden.
       * We render a vertical left-side nav alongside the content.
       * When expanded, the sidebar handles navigation — no duplicate nav.
       */}
      {collapsed ? (
        <div className="flex min-h-0 gap-6">
          {/* Vertical settings nav (collapsed sidebar mode) */}
          <nav className="w-44 shrink-0">
            <div className="sticky top-4 space-y-0.5">
              {TABS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setTabAndUrl(t.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors [&_svg]:size-4",
                    tab === t.id
                      ? "bg-accent text-foreground [&_svg]:text-primary"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <t.icon />
                  <span className="truncate">{t.label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Settings content */}
          <div className="min-w-0 flex-1">
            {tab === "general" && <GeneralSettings />}
            {tab === "profile" && <ProfileSettings />}
            {tab === "security" && <SecuritySettings />}
            {tab === "appearance" && <AppearanceSettings />}
            {tab === "notifications" && <NotificationSettings />}
            {tab === "language" && <LanguageSettings />}
            {tab === "billing" && <BillingSettings />}
            {tab === "organization" && <OrganizationSettings />}
          </div>
        </div>
      ) : (
        <div className="min-w-0">
          {tab === "general" && <GeneralSettings />}
          {tab === "profile" && <ProfileSettings />}
          {tab === "security" && <SecuritySettings />}
          {tab === "appearance" && <AppearanceSettings />}
          {tab === "notifications" && <NotificationSettings />}
          {tab === "language" && <LanguageSettings />}
          {tab === "billing" && <BillingSettings />}
          {tab === "organization" && <OrganizationSettings />}
        </div>
      )}
    </PageContainer>
  );
}

function useSettings() {
  return useLocalValue<AppSettings>(KEYS.settings, seedSettings());
}

function GeneralSettings() {
  const [settings, setSettings] = useSettings();
  const [form, setForm] = React.useState(settings.general);
  React.useEffect(() => setForm(settings.general), [settings.general]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>General</CardTitle>
        <p className="text-sm text-muted-foreground">
          Basic workspace configuration.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company name">
            <Input
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
            />
          </Field>
          <Field label="Timezone">
            <Select
              value={form.timezone}
              onValueChange={(v) => setForm({ ...form, timezone: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="America/New_York">Eastern (ET)</SelectItem>
                <SelectItem value="America/Chicago">Central (CT)</SelectItem>
                <SelectItem value="America/Denver">Mountain (MT)</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific (PT)</SelectItem>
                <SelectItem value="Europe/London">London (GMT)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Date format">
            <Select
              value={form.dateFormat}
              onValueChange={(v) => setForm({ ...form, dateFormat: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MMM D, YYYY">MMM D, YYYY</SelectItem>
                <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Currency">
            <Select
              value={form.currency}
              onValueChange={(v) => setForm({ ...form, currency: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="GBP">GBP (£)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <SaveBar
          onSave={() => {
            setSettings({ ...settings, general: form });
            toast.success("Settings saved");
          }}
          onReset={() => setForm(settings.general)}
        />
      </CardContent>
    </Card>
  );
}

function ProfileSettings() {
  const [profile, setProfile] = useLocalValue<UserProfile | null>(
    KEYS.profile,
    null,
  );
  const [form, setForm] = React.useState<UserProfile | null>(profile);
  const [avatarOpen, setAvatarOpen] = React.useState(false);
  React.useEffect(() => setForm(profile), [profile]);
  if (!form)
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading profile…
        </CardContent>
      </Card>
    );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <p className="text-sm text-muted-foreground">
          Update your personal information.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={form.name} colorIndex={form.avatarColor} size="xl" />
          <div className="space-y-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAvatarOpen(true)}
            >
              <Upload /> Change avatar
            </Button>
            <p className="text-xs text-muted-foreground">
              JPG, PNG or GIF. Max 2MB.
            </p>
          </div>
        </div>
        <Separator />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Job title">
            <Input
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>
          <Field label="Location">
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Bio">
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            className="w-full resize-y rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </Field>
        <SaveBar
          onSave={() => {
            setProfile(form);
            toast.success("Profile updated");
          }}
          onReset={() => setForm(profile)}
        />
      </CardContent>
      <Dialog open={avatarOpen} onOpenChange={setAvatarOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Change avatar</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <div className="flex flex-col items-center gap-4 pb-2">
              <Avatar
                name={form.name}
                colorIndex={form.avatarColor}
                size="xl"
              />
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setForm({ ...form, avatarColor: i })}
                    className={cn(
                      "size-8 rounded-full border-2",
                      form.avatarColor === i
                        ? "border-primary"
                        : "border-transparent",
                    )}
                  >
                    <Avatar name={form.name} colorIndex={i} size="sm" />
                  </button>
                ))}
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAvatarOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setProfile(form);
                setAvatarOpen(false);
                toast.success("Avatar updated");
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function SecuritySettings() {
  const [pwOpen, setPwOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [twoFa, setTwoFa] = React.useState(false);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <p className="text-sm text-muted-foreground">
            Change your account password.
          </p>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => setPwOpen(true)}>
            <Shield /> Change password
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Two-factor authentication</CardTitle>
          <p className="text-sm text-muted-foreground">
            Add an extra layer of security to your account.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Authenticator app</p>
              <p className="text-xs text-muted-foreground">
                Use an app like Google Authenticator.
              </p>
            </div>
            <Switch
              checked={twoFa}
              onCheckedChange={(v) => {
                setTwoFa(v);
                toast.success(v ? "2FA enabled" : "2FA disabled");
              }}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
          <p className="text-sm text-muted-foreground">
            Irreversible account actions.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <div>
              <p className="text-sm font-medium">Delete account</p>
              <p className="text-xs text-muted-foreground">
                Permanently delete your account and all data.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              Delete account
            </Button>
          </div>
        </CardContent>
      </Card>

      <ChangePasswordDialog open={pwOpen} onOpenChange={setPwOpen} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete account?"
        description="This action is permanent and cannot be undone. All your data will be erased."
        confirmLabel="Delete account"
        onConfirm={() => {
          toast.error(
            "Account deletion",
            "This is a demo — your account is safe.",
          );
          setDeleteOpen(false);
        }}
      />
    </div>
  );
}

function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [form, setForm] = React.useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [error, setError] = React.useState("");
  React.useEffect(() => {
    if (open) {
      setForm({ current: "", next: "", confirm: "" });
      setError("");
    }
  }, [open]);
  const submit = () => {
    if (!form.current || !form.next) {
      setError("All fields are required");
      return;
    }
    if (form.next.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (form.next !== form.confirm) {
      setError("Passwords don't match");
      return;
    }
    toast.success("Password changed", "Your password has been updated.");
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <Field label="Current password">
            <Input
              type="password"
              value={form.current}
              onChange={(e) => setForm({ ...form, current: e.target.value })}
            />
          </Field>
          <Field label="New password" hint="At least 8 characters">
            <Input
              type="password"
              value={form.next}
              onChange={(e) => setForm({ ...form, next: e.target.value })}
            />
          </Field>
          <Field label="Confirm new password" error={error}>
            <Input
              type="password"
              value={form.confirm}
              invalid={!!error}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>Update password</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useSettings();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const themes = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <p className="text-sm text-muted-foreground">
          Customize how the app looks.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium">Theme</p>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors",
                  mounted && theme === t.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40",
                )}
              >
                <t.icon className="size-5" />
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Compact density</p>
            <p className="text-xs text-muted-foreground">
              Reduce spacing to fit more content.
            </p>
          </div>
          <Switch
            checked={settings.appearance.density === "compact"}
            onCheckedChange={(v) => {
              setSettings({
                ...settings,
                appearance: {
                  ...settings.appearance,
                  density: v ? "compact" : "comfortable",
                },
              });
              toast.success("Density updated");
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationSettings() {
  const [settings, setSettings] = useSettings();
  const items: {
    key: keyof AppSettings["notifications"];
    label: string;
    desc: string;
  }[] = [
    {
      key: "emailDigest",
      label: "Email digest",
      desc: "Weekly summary of your activity.",
    },
    {
      key: "dealUpdates",
      label: "Deal updates",
      desc: "When deals move stages or close.",
    },
    {
      key: "taskReminders",
      label: "Task reminders",
      desc: "Reminders for upcoming due dates.",
    },
    { key: "mentions", label: "Mentions", desc: "When someone @mentions you." },
    {
      key: "productNews",
      label: "Product news",
      desc: "Updates and announcements.",
    },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <p className="text-sm text-muted-foreground">
          Choose what you want to be notified about.
        </p>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        {items.map((it) => (
          <div
            key={it.key}
            className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
          >
            <div>
              <p className="text-sm font-medium">{it.label}</p>
              <p className="text-xs text-muted-foreground">{it.desc}</p>
            </div>
            <Switch
              checked={settings.notifications[it.key]}
              onCheckedChange={(v) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, [it.key]: v },
                })
              }
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function LanguageSettings() {
  const [settings, setSettings] = useSettings();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Language & region</CardTitle>
        <p className="text-sm text-muted-foreground">
          Set your preferred language.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Field label="Language" className="max-w-xs">
          <Select
            value={settings.language}
            onValueChange={(v) => {
              setSettings({ ...settings, language: v });
              toast.success("Language updated");
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Español</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
              <SelectItem value="pt">Português</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  );
}

function BillingSettings() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Current plan</CardTitle>
            <p className="text-sm text-muted-foreground">
              You're on the Business plan.
            </p>
          </div>
          <Badge tone="primary">Business</Badge>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-border p-4">
            <div>
              <p className="text-3xl font-semibold">
                $49
                <span className="text-base font-normal text-muted-foreground">
                  /mo
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                Billed monthly · renews Aug 1, 2026
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  toast.info("Manage plan", "Opening billing portal…")
                }
              >
                Manage plan
              </Button>
              <Button
                onClick={() =>
                  toast.success(
                    "Upgraded!",
                    "You're now on the Enterprise plan.",
                  )
                }
              >
                Upgrade
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment method</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-muted">
                <CreditCard className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">Visa ending in 4242</p>
                <p className="text-xs text-muted-foreground">Expires 08/2027</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.info("Update card", "Opening secure form…")}
            >
              Update
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function OrganizationSettings() {
  const [settings] = useSettings();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization</CardTitle>
        <p className="text-sm text-muted-foreground">
          Details about your organization.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Organization name">
            <Input defaultValue={settings.general.companyName} />
          </Field>
          <Field label="Industry">
            <Select defaultValue="tech" onValueChange={() => {}}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tech">Technology</SelectItem>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="health">Healthcare</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Team size">
            <Select defaultValue="10-50" onValueChange={() => {}}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1-10</SelectItem>
                <SelectItem value="10-50">10-50</SelectItem>
                <SelectItem value="50-200">50-200</SelectItem>
                <SelectItem value="200+">200+</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Website">
            <Input defaultValue="www.vendorco.com" />
          </Field>
        </div>
        <SaveBar
          onSave={() => toast.success("Organization updated")}
          onReset={() => {}}
        />
      </CardContent>
    </Card>
  );
}

function SaveBar({
  onSave,
  onReset,
}: {
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex justify-end gap-2 border-t border-border pt-4">
      <Button variant="ghost" onClick={onReset}>
        <RotateCcw /> Reset
      </Button>
      <Button onClick={onSave}>Save changes</Button>
    </div>
  );
}

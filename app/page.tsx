"use client";

import { useState, type ComponentType, type FormEvent } from "react";
import {
  Activity,
  ArrowLeft,
  Bell,
  Briefcase,
  Building,
  CalendarDays,
  CircleCheck,
  ChevronDown,
  ChevronRight,
  Clock3,
  FilePlus,
  FileText,
  Globe,
  HeartPulse,
  Home as HomeIcon,
  History,
  IdCard,
  Info,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plane,
  QrCode,
  ScanLine,
  Settings,
  ShieldCheck,
  User,
  UserCog,
  type IconProps,
} from "@keyline-icons/react/fill";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type Screen = "home" | "history" | "permit" | "profile" | "notifications";
type UserProfile = { name: string; email: string; phone: string };
type PermitType = "Izin" | "Cuti" | "Sakit";
type PermitStatus = "Menunggu" | "Disetujui" | "Ditolak";
type PermitHistoryFilter = "Semua" | PermitStatus;
type PermitRequest = {
  id: string;
  type: PermitType;
  title: string;
  detail: string;
  submittedAt: string;
  status: PermitStatus;
};
type AttendanceState = "not-started" | "checked-in" | "checked-out";
type HistoryFilter = "Semua" | "Absen" | "Pengajuan";
type KeylineIcon = ComponentType<IconProps>;
type NotificationFilter = "Semua" | "Belum dibaca";
type NotificationTone = "amber" | "mint" | "sky" | "rose";
type AppNotification = {
  id: string;
  group: "Hari ini" | "Kemarin";
  time: string;
  title: string;
  description: string;
  category: string;
  icon: KeylineIcon;
  tone: NotificationTone;
  unread: boolean;
};

const historyItems = [
  {
    date: "Jum, 4 Des",
    title: "Absen masuk",
    detail: "Kantor Jakarta · 08.42",
    status: "Tepat waktu",
    kind: "Absen",
  },
  {
    date: "Kam, 3 Des",
    title: "Absen masuk & pulang",
    detail: "Kantor Jakarta · 08.51 — 17.12",
    status: "Terlambat",
    kind: "Absen",
  },
  {
    date: "Rab, 2 Des",
    title: "Cuti tahunan",
    detail: "2 — 3 Desember 2026",
    status: "Disetujui",
    kind: "Pengajuan",
  },
  {
    date: "Sel, 1 Des",
    title: "Absen masuk & pulang",
    detail: "Kantor Jakarta · 08.37 — 17.04",
    status: "Tepat waktu",
    kind: "Absen",
  },
  {
    date: "Sen, 30 Nov",
    title: "Izin keperluan pribadi",
    detail: "1 hari · Disetujui oleh Rina",
    status: "Disetujui",
    kind: "Pengajuan",
  },
];

const permitTypes: {
  value: PermitType;
  icon: KeylineIcon;
  description: string;
}[] = [
  { value: "Izin", icon: Briefcase, description: "Keperluan pribadi" },
  { value: "Cuti", icon: Plane, description: "Cuti tahunan" },
  { value: "Sakit", icon: HeartPulse, description: "Kondisi kesehatan" },
];

const initialPermitRequests: PermitRequest[] = [
  {
    id: "permit-1",
    type: "Cuti",
    title: "Cuti tahunan",
    detail: "2–3 Desember 2026 · 2 hari",
    submittedAt: "Diajukan 27 Nov 2026",
    status: "Disetujui",
  },
  {
    id: "permit-2",
    type: "Izin",
    title: "Keperluan keluarga",
    detail: "7 Desember 2026 · 1 hari",
    submittedAt: "Diajukan 4 Des 2026",
    status: "Menunggu",
  },
  {
    id: "permit-3",
    type: "Sakit",
    title: "Istirahat dan pemulihan",
    detail: "25 November 2026 · 1 hari",
    submittedAt: "Diajukan 25 Nov 2026",
    status: "Disetujui",
  },
  {
    id: "permit-4",
    type: "Izin",
    title: "Keperluan pribadi",
    detail: "18 November 2026 · 2 jam",
    submittedAt: "Diajukan 17 Nov 2026",
    status: "Ditolak",
  },
];

const initialNotifications: AppNotification[] = [
  {
    id: "notification-1",
    group: "Hari ini",
    time: "07.45",
    title: "Waktunya absen masuk",
    description:
      "Shift reguler kamu dimulai pukul 08.00. Jangan lupa catat kehadiran.",
    category: "Absensi",
    icon: Clock3,
    tone: "amber",
    unread: true,
  },
  {
    id: "notification-2",
    group: "Hari ini",
    time: "07.12",
    title: "Pengajuan cuti disetujui",
    description:
      "Cuti tahunan 2-3 Desember telah disetujui oleh Rina Kusuma.",
    category: "Work permit",
    icon: CircleCheck,
    tone: "mint",
    unread: true,
  },
  {
    id: "notification-3",
    group: "Kemarin",
    time: "08.42",
    title: "Absensi masuk berhasil",
    description: "Kehadiran tercatat di Kantor Jakarta.",
    category: "Absensi",
    icon: MapPin,
    tone: "sky",
    unread: false,
  },
  {
    id: "notification-4",
    group: "Kemarin",
    time: "17.00",
    title: "Pengingat absen pulang",
    description:
      "Selesaikan hari kerja dengan mencatat waktu absen pulang.",
    category: "Pengingat",
    icon: Bell,
    tone: "rose",
    unread: false,
  },
];

const notificationToneClasses: Record<NotificationTone, string> = {
  amber: "bg-home-amber text-home-amber-foreground",
  mint: "bg-home-mint text-home-mint-foreground",
  sky: "bg-home-sky text-home-sky-foreground",
  rose: "bg-home-rose text-home-rose-foreground",
};

function FinderCell({
  row,
  col,
  top,
  left,
}: {
  row: number;
  col: number;
  top: number;
  left: number;
}) {
  const localRow = row - top;
  const localCol = col - left;
  if (localRow < 0 || localRow > 6 || localCol < 0 || localCol > 6) {
    return null;
  }

  return (
    localRow === 0 ||
    localRow === 6 ||
    localCol === 0 ||
    localCol === 6 ||
    (localRow >= 2 &&
      localRow <= 4 &&
      localCol >= 2 &&
      localCol <= 4)
  );
}

function MockQrCode() {
  const cells = Array.from({ length: 25 }, (_, row) =>
    Array.from({ length: 25 }, (_, col) => {
      const inFinder =
        FinderCell({ row, col, top: 0, left: 0 }) ||
        FinderCell({ row, col, top: 0, left: 18 }) ||
        FinderCell({ row, col, top: 18, left: 0 });
      const isFinderArea =
        (row < 8 && col < 8) ||
        (row < 8 && col > 16) ||
        (row > 16 && col < 8);
      const dataCell =
        !isFinderArea &&
        (row * row + col * col + row * col * 3 + row * 5 + col * 7) % 11 < 5;
      return inFinder || dataCell;
    }),
  );

  return (
    <div
      aria-label="Ilustrasi kode QR"
      className="mx-auto grid aspect-square w-52 grid-cols-[repeat(25,minmax(0,1fr))] gap-[2px] rounded-xl bg-white p-3"
      role="img"
    >
      {cells.flatMap((row, rowIndex) =>
        row.map((isDark, colIndex) => (
          <span
            className={isDark ? "rounded-[1px] bg-foreground" : "rounded-[1px]"}
            key={`${rowIndex}-${colIndex}`}
          />
        )),
      )}
    </div>
  );
}

function AppHeader({
  screen,
  profile,
  onOpenNotifications,
  hasUnreadNotifications,
}: {
  screen: Screen;
  profile: UserProfile;
  onOpenNotifications: () => void;
  hasUnreadNotifications: boolean;
}) {
  if (screen === "home") {
    return (
      <header className="bg-gradient-to-b from-home-rose/50 via-home-amber/25 to-transparent px-5 pb-8 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Jumat, 4 Desember 2026
          </p>
          <div className="flex items-center gap-2">
            <Button
              aria-label="Buka notifikasi"
              className="relative size-11"
              onClick={onOpenNotifications}
              size="icon"
              variant="ghost"
            >
              <Bell />
              {hasUnreadNotifications && (
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-primary"
                />
              )}
            </Button>
            <Avatar>
              <AvatarFallback>NA</AvatarFallback>
            </Avatar>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Ringkasan hari ini
            </p>
            <h1 className="font-heading text-2xl font-semibold leading-tight tracking-tight">
              Selamat pagi,
              <br />
              {profile.name.split(" ")[0]}!
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Semoga harimu berjalan lancar.
            </p>
          </div>
          <span className="mb-1 grid size-14 shrink-0 place-items-center rounded-2xl bg-home-amber text-home-amber-foreground">
            <Clock3 className="size-7" />
          </span>
        </div>
      </header>
    );
  }

  if (screen === "history") {
    return (
      <header className="bg-gradient-to-b from-home-sky/40 via-home-mint/15 to-transparent px-5 pb-8 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Aktivitas · 2026
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Riwayat
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Kehadiran dan pengajuanmu, tersusun rapi.
            </p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-home-sky text-home-sky-foreground shadow-sm">
            <CalendarDays className="size-5" />
          </span>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Badge className="gap-1.5" variant="secondary">
            <CalendarDays />
            Desember 2026
          </Badge>
          <Badge variant="outline">20 hari hadir</Badge>
        </div>
      </header>
    );
  }

  if (screen === "permit") {
    return (
      <header className="bg-primary px-5 pb-6 pt-5 text-primary-foreground">
        <div className="flex items-center justify-between">
          <Badge className="gap-1.5" variant="secondary">
            <FilePlus />
            Work permit
          </Badge>
          <span className="grid size-10 place-items-center rounded-xl bg-primary-foreground/15">
            <CalendarDays className="size-5" />
          </span>
        </div>
        <div className="mt-5">
          <h1 className="font-heading text-2xl font-semibold leading-tight tracking-tight">
            Riwayat izin,
            <br />
            tetap terpantau.
          </h1>
          <p className="mt-2 max-w-xs text-sm text-primary-foreground/80">
            Pantau status pengajuan cuti, sakit, dan izin kerjamu.
          </p>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-gradient-to-b from-home-lilac/45 via-home-sky/20 to-transparent px-5 pb-8 pt-5 text-foreground">
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Akun personal
          </p>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Profil
          </h1>
        </div>
        <Badge variant="secondary">AF-0248</Badge>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <Avatar className="size-14">
          <AvatarFallback className="bg-home-lilac text-base text-home-lilac-foreground">
            NA
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-heading text-base font-medium">{profile.name}</p>
          <p className="text-sm text-muted-foreground">People Operations</p>
        </div>
      </div>
    </header>
  );
}

function AttendanceHero({
  attendance,
  onScan,
}: {
  attendance: AttendanceState;
  onScan: () => void;
}) {
  const attendanceStatus =
    attendance === "not-started"
      ? "Belum absen"
      : attendance === "checked-out"
        ? "Selesai"
        : "Hadir";
  const clockIn = attendance === "not-started" ? "--:--" : "08.42";
  const clockOut = attendance === "checked-out" ? "17.06" : "--:--";

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-destructive p-5 text-primary-foreground shadow-xl shadow-primary/20">
      <span
        aria-hidden="true"
        className="absolute -right-14 -top-14 size-48 rounded-full border-[24px] border-primary-foreground/10"
      />
      <span
        aria-hidden="true"
        className="absolute -right-5 top-12 size-20 rounded-full bg-home-amber/45 blur-2xl"
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground/80">
            <Clock3 className="size-4" />
            Presensi hari ini
          </div>
          <Badge variant="secondary">{attendanceStatus}</Badge>
        </div>
        <p className="mt-2 text-xs text-primary-foreground/75">
          Shift reguler · 08.00–17.00
        </p>
        <div className="mt-5 grid grid-cols-2 divide-x divide-primary-foreground/20 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 py-3">
          <div className="px-3">
            <p className="text-xs text-primary-foreground/75">Absen masuk</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
              {clockIn}
            </p>
          </div>
          <div className="px-3">
            <p className="text-xs text-primary-foreground/75">Absen pulang</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
              {clockOut}
            </p>
          </div>
        </div>
        <Button
          className="mt-4 min-h-11 w-full border-0 bg-primary-foreground text-primary shadow-sm hover:bg-primary-foreground/90"
          onClick={onScan}
          size="lg"
          variant="secondary"
        >
          <ScanLine data-icon="inline-start" />
          {attendance === "not-started"
            ? "Absen dengan QR"
            : attendance === "checked-in"
              ? "Absen pulang dengan QR"
              : "Lihat detail absensi"}
        </Button>
      </div>
    </section>
  );
}

function HomeScreen({
  attendance,
  onScan,
  onNavigate,
  onPermitType,
}: {
  attendance: AttendanceState;
  onScan: () => void;
  onNavigate: (screen: Screen) => void;
  onPermitType: (type: PermitType) => void;
}) {
  const permitCardStyles: Record<
    PermitType,
    { card: string; icon: string }
  > = {
    Izin: {
      card: "border-home-rose/70 bg-home-rose/75 text-home-rose-foreground hover:bg-home-rose hover:text-home-rose-foreground",
      icon: "text-home-rose-foreground",
    },
    Cuti: {
      card: "border-home-sky/70 bg-home-sky/75 text-home-sky-foreground hover:bg-home-sky hover:text-home-sky-foreground",
      icon: "text-home-sky-foreground",
    },
    Sakit: {
      card: "border-home-mint/70 bg-home-mint/75 text-home-mint-foreground hover:bg-home-mint hover:text-home-mint-foreground",
      icon: "text-home-mint-foreground",
    },
  };

  return (
    <div className="space-y-5 pb-5 pt-5">
      <AttendanceHero attendance={attendance} onScan={onScan} />

      <section className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-home-sky text-home-sky-foreground">
              <Activity className="size-5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Jam kerja minggu ini</p>
              <p className="mt-0.5 font-heading text-lg font-semibold tabular-nums">
                32 <span className="text-sm font-normal text-muted-foreground">/ 40 jam</span>
              </p>
            </div>
          </div>
          <Badge className="border-home-mint/60 bg-home-mint text-home-mint-foreground" variant="outline">
            80%
          </Badge>
        </div>
        <Progress
          aria-label="Progres jam kerja mingguan"
          className="mt-4"
          value={80}
        />
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>4 dari 5 hari kerja</span>
          <Button
            className="h-auto p-0 text-xs"
            onClick={() => onNavigate("history")}
            variant="link"
          >
            Lihat riwayat
            <ChevronRight data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-medium">Perlu mengajukan?</h2>
          <Button
            className="h-auto p-0 text-xs"
            onClick={() => onNavigate("permit")}
            variant="link"
          >
            Semua pengajuan
            <ChevronRight data-icon="inline-end" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {permitTypes.map(({ value, icon: Icon }) => (
            <Button
              className={`h-auto flex-col gap-2 border py-3 shadow-sm ${permitCardStyles[value].card}`}
              key={value}
              onClick={() => onPermitType(value)}
              variant="outline"
            >
              <span className={`grid size-9 place-items-center rounded-xl bg-background/75 ${permitCardStyles[value].icon}`}>
                <Icon className="size-4" />
              </span>
              {value}
            </Button>
          ))}
        </div>
      </section>

      <Card className="border-home-lilac/60 bg-gradient-to-r from-home-lilac/45 to-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Aktivitas terakhir</CardTitle>
          <Button
            aria-label="Lihat semua aktivitas"
            className="size-9"
            onClick={() => onNavigate("history")}
            size="icon"
            variant="ghost"
          >
            <ChevronRight />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-home-lilac text-home-lilac-foreground">
              <History className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">Cuti tahunan</p>
              <p className="text-xs text-muted-foreground">
                2–3 Des · Disetujui
              </p>
            </div>
            <Badge variant="secondary">Selesai</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationScreen({
  notifications,
  onBack,
  onMarkAllRead,
}: {
  notifications: AppNotification[];
  onBack: () => void;
  onMarkAllRead: () => void;
}) {
  const [filter, setFilter] = useState<NotificationFilter>("Semua");
  const unreadCount = notifications.filter(
    (notification) => notification.unread,
  ).length;
  const visibleNotifications =
    filter === "Belum dibaca"
      ? notifications.filter((notification) => notification.unread)
      : notifications;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <header className="flex items-center gap-3 px-5 pb-4 pt-4">
        <Button
          aria-label="Kembali ke beranda"
          className="size-11 shrink-0 hover:bg-transparent hover:text-primary"
          onClick={onBack}
          size="icon"
          variant="ghost"
        >
          <ArrowLeft className="size-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Pusat aktivitas
          </p>
          <h1 className="font-heading text-xl font-semibold tracking-tight">
            Notifikasi
          </h1>
        </div>
      </header>

      <div className="px-5 pb-6">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-destructive p-5 text-primary-foreground shadow-lg shadow-primary/15">
          <span
            aria-hidden="true"
            className="absolute -right-7 -top-10 size-32 rounded-full border-[18px] border-primary-foreground/10"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground/75">
                Ringkasan inbox
              </p>
              <p className="mt-2 font-heading text-3xl font-semibold tabular-nums">
                {unreadCount} baru
              </p>
              <p className="mt-1 max-w-[15rem] text-sm text-primary-foreground/80">
                Pembaruan kehadiran dan pengajuan kerjamu.
              </p>
            </div>
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-foreground/15">
              <Bell className="size-6" />
            </span>
          </div>
          {unreadCount > 0 && (
            <Button
              className="relative mt-4 min-h-10 border-0 bg-primary-foreground text-primary shadow-sm hover:bg-primary-foreground/90"
              onClick={onMarkAllRead}
              size="sm"
              variant="secondary"
            >
              <CircleCheck data-icon="inline-start" />
              Tandai semua dibaca
            </Button>
          )}
        </section>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-semibold">Aktivitas</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Semua pembaruan terbaru
            </p>
          </div>
          <Tabs
            onValueChange={(value) => setFilter(value as NotificationFilter)}
            value={filter}
          >
            <TabsList className="grid w-[170px] grid-cols-2">
              <TabsTrigger value="Semua">Semua</TabsTrigger>
              <TabsTrigger value="Belum dibaca">Baru</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {visibleNotifications.length > 0 ? (
          <div className="mt-4 space-y-6">
            {(["Hari ini", "Kemarin"] as const).map((group) => {
              const groupNotifications = visibleNotifications.filter(
                (notification) => notification.group === group,
              );

              if (groupNotifications.length === 0) {
                return null;
              }

              return (
                <section className="space-y-3" key={group}>
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {group}
                    </h3>
                    <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                      {groupNotifications.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {groupNotifications.map((notification) => {
                      const NotificationIcon = notification.icon;

                      return (
                        <Card
                          className={`gap-0 py-0 shadow-sm transition-shadow hover:shadow-md ${
                            notification.unread
                              ? "border-primary/30 bg-primary/5"
                              : ""
                          }`}
                          key={notification.id}
                        >
                          <CardContent className="flex items-start gap-3 px-4 py-4">
                            <span
                              className={`grid size-11 shrink-0 place-items-center rounded-xl ${notificationToneClasses[notification.tone]}`}
                            >
                              <NotificationIcon className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold leading-snug">
                                    {notification.title}
                                  </p>
                                  <p className="mt-1 text-[11px] text-muted-foreground">
                                    {notification.category} · {notification.time}
                                  </p>
                                </div>
                                {notification.unread && (
                                  <Badge className="shrink-0" variant="secondary">
                                    Baru
                                  </Badge>
                                )}
                              </div>
                              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {notification.description}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-3xl border border-dashed bg-card p-8 text-center shadow-sm">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-home-mint text-home-mint-foreground">
              <Bell className="size-5" />
            </span>
            <p className="mt-3 text-sm font-medium">Semua sudah terbaca</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Notifikasi baru akan muncul di sini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function HistoryScreen() {
  const [filter, setFilter] = useState<HistoryFilter>("Semua");
  const attendanceBars = [58, 82, 72, 96, 68, 88, 42];
  const filteredItems =
    filter === "Semua"
      ? historyItems
      : historyItems.filter((item) => item.kind === filter);

  return (
    <div className="space-y-4 pb-5 pt-5">
      <section className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Kehadiran bulan ini</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
              20 <span className="text-sm font-normal text-muted-foreground">hari</span>
            </p>
          </div>
          <Badge className="gap-1.5" variant="secondary">
            <CircleCheck />
            On track
          </Badge>
        </div>
        <div
          aria-label="Grafik kehadiran tujuh hari terakhir"
          className="mt-4 grid h-14 grid-cols-7 items-end gap-2"
          role="img"
        >
          {attendanceBars.map((height, index) => (
            <span
              className={`rounded-full transition-colors ${
                index === 4 ? "bg-primary" : "bg-primary/15"
              }`}
              key={index}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 text-center text-[10px] text-muted-foreground">
          {["S", "S", "R", "K", "J", "S", "M"].map((day, index) => (
            <span key={`${day}-${index}`}>{day}</span>
          ))}
        </div>
      </section>

      <Tabs
        className="gap-4"
        onValueChange={(value) => setFilter(value as HistoryFilter)}
        value={filter}
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="Semua">Semua</TabsTrigger>
          <TabsTrigger value="Absen">Absen</TabsTrigger>
          <TabsTrigger value="Pengajuan">Pengajuan</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="space-y-3 pt-1">
        {filteredItems.map((item) => (
          <Collapsible key={`${item.date}-${item.title}`}>
            <Card className="gap-0 py-0">
              <CollapsibleTrigger className="block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                <CardContent className="flex min-h-[72px] items-center gap-3 px-4 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    {item.kind === "Absen" ? (
                      <Clock3 className="size-5" />
                    ) : (
                      <FileText className="size-5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {item.date}
                    </span>
                  </span>
                  <Badge
                    variant={
                      item.status === "Terlambat" ? "destructive" : "secondary"
                    }
                  >
                    {item.status}
                  </Badge>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                </CardContent>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="px-4 pb-4">
                  <Separator />
                  <div className="mt-3 rounded-xl bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Detail aktivitas
                    </p>
                    <p className="mt-1 text-sm">{item.detail}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Kategori</span>
                      <span className="font-medium">{item.kind}</span>
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        ))}
      </div>
      <p className="pt-4 text-center text-xs text-muted-foreground">
        Menampilkan catatan terbaru
      </p>
    </div>
  );
}

function PermitScreen({
  permitType,
  onPermitType,
}: {
  permitType: PermitType;
  onPermitType: (type: PermitType) => void;
}) {
  const [requests, setRequests] = useState(initialPermitRequests);
  const [filter, setFilter] = useState<PermitHistoryFilter>("Semua");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [startDate, setStartDate] = useState("2026-12-07");
  const [endDate, setEndDate] = useState("2026-12-07");
  const [reason, setReason] = useState("");
  const SelectedPermitIcon =
    permitTypes.find((item) => item.value === permitType)?.icon ?? FilePlus;
  const visibleRequests =
    filter === "Semua"
      ? requests
      : requests.filter((request) => request.status === filter);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requestTitle = {
      Izin: "Izin keperluan pribadi",
      Cuti: "Cuti tahunan",
      Sakit: "Izin sakit",
    }[permitType];

    setRequests((current) => [
      {
        id: `permit-${Date.now()}`,
        type: permitType,
        title: reason.trim() || requestTitle,
        detail: `${startDate} — ${endDate}`,
        submittedAt: "Diajukan hari ini",
        status: "Menunggu",
      },
      ...current,
    ]);
    setSubmittedNotice(true);
    setReason("");
    setDrawerOpen(false);
  }

  return (
    <>
      <div className="space-y-5 pb-6 pt-5">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-foreground to-foreground/85 p-4 text-background shadow-lg shadow-primary/10">
          <span
            aria-hidden="true"
            className="absolute -right-8 -top-10 size-36 rounded-full border-[18px] border-background/5"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-background/65">Sisa cuti tahunan</p>
              <p className="mt-1 font-heading text-2xl font-semibold">
                8 <span className="text-sm font-normal text-background/65">hari</span>
              </p>
            </div>
            <Badge variant="secondary">Tahun 2026</Badge>
          </div>
          <div className="relative mt-4 grid grid-cols-3 divide-x divide-background/15 rounded-xl border border-background/10 bg-background/5 py-3 text-center">
            <div>
              <p className="font-heading text-lg font-semibold tabular-nums">
                {requests.length}
              </p>
              <p className="text-[11px] text-background/60">Total</p>
            </div>
            <div>
              <p className="font-heading text-lg font-semibold tabular-nums">
                {requests.filter((request) => request.status === "Menunggu").length}
              </p>
              <p className="text-[11px] text-background/60">Menunggu</p>
            </div>
            <div>
              <p className="font-heading text-lg font-semibold tabular-nums">
                {requests.filter((request) => request.status === "Disetujui").length}
              </p>
              <p className="text-[11px] text-background/60">Disetujui</p>
            </div>
          </div>
        </section>

        <Button
          className="min-h-12 w-full"
          onClick={() => {
            setSubmittedNotice(false);
            setDrawerOpen(true);
          }}
          size="lg"
        >
          <FilePlus data-icon="inline-start" />
          Buat work permit
        </Button>

        {submittedNotice && (
          <div className="flex items-center gap-2 rounded-xl border bg-primary/5 p-3 text-sm">
            <CircleCheck className="size-4 text-primary" />
            Pengajuan baru berhasil ditambahkan ke riwayat.
          </div>
        )}

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-semibold">
              Riwayat pengajuan
            </h2>
            <Badge variant="outline">{visibleRequests.length} pengajuan</Badge>
          </div>
          <Tabs
            onValueChange={(value) =>
              setFilter(value as PermitHistoryFilter)
            }
            value={filter}
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="Semua">Semua</TabsTrigger>
              <TabsTrigger value="Menunggu">Menunggu</TabsTrigger>
              <TabsTrigger value="Disetujui">Disetujui</TabsTrigger>
              <TabsTrigger value="Ditolak">Ditolak</TabsTrigger>
            </TabsList>
          </Tabs>

          {visibleRequests.length > 0 ? (
            <div className="space-y-3">
              {visibleRequests.map((request) => {
                const RequestIcon =
                  permitTypes.find((item) => item.value === request.type)?.icon ??
                  FilePlus;
                const statusVariant =
                  request.status === "Ditolak"
                    ? "destructive"
                    : request.status === "Disetujui"
                      ? "secondary"
                      : "outline";

                return (
                  <Collapsible key={request.id}>
                    <Card className="gap-0 py-0">
                      <CollapsibleTrigger className="block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                        <CardContent className="flex min-h-[72px] items-center gap-3 px-4 py-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                            <RequestIcon className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">
                              {request.title}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {request.type} · {request.detail}
                            </span>
                          </span>
                          <Badge variant={statusVariant}>{request.status}</Badge>
                          <ChevronDown
                            aria-hidden="true"
                            className="size-4 shrink-0 text-muted-foreground"
                          />
                        </CardContent>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="px-4 pb-4">
                          <Separator />
                          <div className="mt-3 space-y-3 rounded-xl bg-muted/50 p-4">
                            <div className="flex items-center justify-between gap-4 text-xs">
                              <span className="text-muted-foreground">
                                Diajukan
                              </span>
                              <span className="text-right font-medium">
                                {request.submittedAt}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 text-xs">
                              <span className="text-muted-foreground">
                                Jenis pengajuan
                              </span>
                              <span className="text-right font-medium">
                                {request.type}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 text-xs">
                              <span className="text-muted-foreground">
                                Status persetujuan
                              </span>
                              <span className="text-right font-medium">
                                {request.status === "Menunggu"
                                  ? "Sedang ditinjau atasan"
                                  : request.status === "Disetujui"
                                    ? "Disetujui oleh Rina Kusuma"
                                    : "Belum disetujui"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-6 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </span>
              <p className="mt-3 text-sm font-medium">Belum ada pengajuan</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Pengajuan dengan status ini akan muncul di sini.
              </p>
            </div>
          )}
        </section>
      </div>

      <Drawer
        onOpenChange={setDrawerOpen}
        open={drawerOpen}
        showSwipeHandle
      >
        <DrawerContent>
          <DrawerHeader>
            <span className="mx-auto mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
              <SelectedPermitIcon className="size-5" />
            </span>
            <DrawerTitle>Buat work permit</DrawerTitle>
            <DrawerDescription>
              Pilih jenis pengajuan, lalu lengkapi detailnya.
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5">
            <form
              className="space-y-4 pb-4"
              id="permit-form"
              onSubmit={handleSubmit}
            >
              <Tabs
                onValueChange={(value) => onPermitType(value as PermitType)}
                value={permitType}
              >
                <TabsList className="grid w-full grid-cols-3">
                  {permitTypes.map(({ value, icon: Icon }) => (
                    <TabsTrigger className="gap-1.5" key={value} value={value}>
                      <Icon className="size-4" />
                      {value}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-primary">
                  <SelectedPermitIcon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{permitType} kerja</p>
                  <p className="text-xs text-muted-foreground">
                    {permitTypes.find((item) => item.value === permitType)?.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-2 text-sm font-medium" htmlFor="start-date">
                  Mulai
                  <Input
                    id="start-date"
                    onChange={(event) => setStartDate(event.target.value)}
                    required
                    type="date"
                    value={startDate}
                  />
                </label>
                <label className="space-y-2 text-sm font-medium" htmlFor="end-date">
                  Sampai
                  <Input
                    id="end-date"
                    min={startDate}
                    onChange={(event) => setEndDate(event.target.value)}
                    required
                    type="date"
                    value={endDate}
                  />
                </label>
              </div>
              <label className="block space-y-2 text-sm font-medium" htmlFor="permit-reason">
                Alasan
                <Textarea
                  id="permit-reason"
                  onChange={(event) => setReason(event.target.value)}
                  placeholder={
                    permitType === "Sakit"
                      ? "Ceritakan kondisi yang perlu kami ketahui..."
                      : "Tuliskan alasan pengajuanmu..."
                  }
                  required
                  value={reason}
                />
              </label>
              {permitType === "Sakit" && (
                <label className="block space-y-2 text-sm font-medium" htmlFor="attachment">
                  Lampiran surat dokter
                  <Input accept=".jpg,.jpeg,.png,.pdf" id="attachment" type="file" />
                  <span className="block text-xs font-normal text-muted-foreground">
                    Opsional · JPG, PNG, atau PDF
                  </span>
                </label>
              )}
              <div className="flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" />
                Pengajuan akan dikirim ke atasan langsung untuk disetujui.
              </div>
            </form>
          </div>
          <DrawerFooter className="pb-[max(env(safe-area-inset-bottom),16px)]">
            <Button
              className="min-h-11 w-full"
              form="permit-form"
              size="lg"
              type="submit"
            >
              <FilePlus data-icon="inline-start" />
              Kirim pengajuan
            </Button>
            <Button onClick={() => setDrawerOpen(false)} variant="ghost">
              Batal
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

function ProfileInfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: KeylineIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function ProfileToggle({
  icon: Icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  icon: KeylineIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-16 items-center gap-3 px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function ProfileScreen({
  profile,
  onSaveProfile,
  onNavigate,
}: {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  onNavigate: (screen: Screen) => void;
}) {
  const [drawer, setDrawer] = useState<"edit" | "password" | "logout" | null>(
    null,
  );
  const [draft, setDraft] = useState(profile);
  const [pushReminders, setPushReminders] = useState(true);
  const [requestUpdates, setRequestUpdates] = useState(true);
  const [biometricLogin, setBiometricLogin] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState(false);

  function openEditDrawer() {
    setDraft(profile);
    setSavedNotice(false);
    setDrawer("edit");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSaveProfile(draft);
    setDrawer(null);
    setSavedNotice(true);
  }

  function handleDrawerChange(open: boolean) {
    if (!open) setDrawer(null);
  }

  return (
    <div className="space-y-5 pb-6 pt-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Kelola akun dan preferensi</p>
          <p className="mt-1 font-heading text-base font-medium">{profile.name}</p>
        </div>
        <Button className="min-h-10" onClick={openEditDrawer} variant="outline">
          <UserCog data-icon="inline-start" />
          Edit profil
        </Button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border bg-primary/5 p-3 text-sm">
          <CircleCheck className="size-4 text-primary" />
          Profil berhasil diperbarui.
        </div>
      )}

      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border bg-card p-3 shadow-sm">
          <p className="text-xs text-muted-foreground">Hadir</p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums">20</p>
          <p className="text-[11px] text-muted-foreground">hari bulan ini</p>
        </div>
        <div className="rounded-2xl border bg-card p-3 shadow-sm">
          <p className="text-xs text-muted-foreground">Tepat waktu</p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums">18</p>
          <p className="text-[11px] text-muted-foreground">dari 20 hari</p>
        </div>
        <div className="rounded-2xl border bg-card p-3 shadow-sm">
          <p className="text-xs text-muted-foreground">Sisa cuti</p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums">8</p>
          <p className="text-[11px] text-muted-foreground">hari kerja</p>
        </div>
      </section>

      <Button
        className="min-h-11 w-full justify-between"
        onClick={() => onNavigate("history")}
        variant="outline"
      >
        <span className="flex items-center gap-2">
          <Activity className="size-4 text-primary" />
          Lihat ringkasan kehadiran
        </span>
        <ChevronRight className="size-4" />
      </Button>

      <section className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Data karyawan
        </p>
        <Card>
          <CardContent className="space-y-4">
            <ProfileInfoRow icon={IdCard} label="ID karyawan" value="AF-0248" />
            <Separator />
            <ProfileInfoRow
              icon={Briefcase}
              label="Departemen"
              value="People Operations"
            />
            <Separator />
            <ProfileInfoRow
              icon={User}
              label="Atasan langsung"
              value="Rina Kusuma"
            />
            <Separator />
            <ProfileInfoRow
              icon={Building}
              label="Lokasi kerja"
              value="Afia Office · Jakarta Selatan"
            />
            <Separator />
            <ProfileInfoRow
              icon={CalendarDays}
              label="Jadwal kerja"
              value="Senin–Jumat · 08.00–17.00"
            />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Informasi kontak
        </p>
        <Card>
          <CardContent className="space-y-4">
            <ProfileInfoRow icon={Mail} label="Email kerja" value={profile.email} />
            <Separator />
            <ProfileInfoRow icon={Phone} label="Nomor telepon" value={profile.phone} />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Notifikasi
        </p>
        <Card className="gap-0 py-0">
          <ProfileToggle
            checked={pushReminders}
            description="Pengingat masuk dan pulang kerja"
            icon={Bell}
            onCheckedChange={setPushReminders}
            title="Pengingat absensi"
          />
          <Separator />
          <ProfileToggle
            checked={requestUpdates}
            description="Persetujuan izin, cuti, dan sakit"
            icon={FileText}
            onCheckedChange={setRequestUpdates}
            title="Update pengajuan"
          />
        </Card>
      </section>

      <section className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Keamanan akun
        </p>
        <Card className="gap-0 py-0">
          <ProfileToggle
            checked={biometricLogin}
            description="Gunakan biometrik perangkat saat masuk"
            icon={ShieldCheck}
            onCheckedChange={setBiometricLogin}
            title="Login biometrik"
          />
          <Separator />
          <button
            className="flex min-h-16 w-full items-center gap-3 px-4 text-left transition-colors hover:bg-muted/50"
            onClick={() => setDrawer("password")}
            type="button"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
              <Settings className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">Ubah kata sandi</span>
              <span className="block text-xs text-muted-foreground">
                Terakhir diperbarui 3 bulan lalu
              </span>
            </span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        </Card>
      </section>

      <section className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Bantuan & preferensi
        </p>
        <Card className="gap-0 py-0">
          {[
            { icon: Globe, label: "Bahasa", detail: "Bahasa Indonesia" },
            { icon: Info, label: "Pusat bantuan", detail: "FAQ dan hubungi HR" },
            { icon: ShieldCheck, label: "Privasi", detail: "Kebijakan dan data akun" },
          ].map(({ icon: Icon, label, detail }, index) => (
            <div key={label}>
              {index > 0 && <Separator />}
              <button
                className="flex min-h-16 w-full items-center gap-3 px-4 text-left transition-colors hover:bg-muted/50"
                type="button"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-xs text-muted-foreground">{detail}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            </div>
          ))}
        </Card>
      </section>

      {logoutNotice && (
        <p className="rounded-xl bg-muted p-3 text-center text-xs text-muted-foreground">
          Aksi keluar ditampilkan sebagai simulasi UI.
        </p>
      )}
      <Button
        className="min-h-11 w-full"
        onClick={() => setDrawer("logout")}
        variant="outline"
      >
        <LogOut data-icon="inline-start" />
        Keluar dari akun
      </Button>
      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        Afia · Versi 1.0.0
      </p>

      <Drawer open={drawer !== null} onOpenChange={handleDrawerChange} showSwipeHandle>
        <DrawerContent>
          {drawer === "edit" && (
            <>
              <DrawerHeader>
                <DrawerTitle>Edit profil</DrawerTitle>
                <DrawerDescription>
                  Perbarui informasi kontak yang dapat diubah di aplikasi.
                </DrawerDescription>
              </DrawerHeader>
              <form
                className="space-y-4 p-4 pt-5"
                id="edit-profile-form"
                onSubmit={saveProfile}
              >
                <label className="block space-y-2 text-sm font-medium" htmlFor="profile-name">
                  Nama lengkap
                  <Input
                    id="profile-name"
                    onChange={(event) =>
                      setDraft({ ...draft, name: event.target.value })
                    }
                    required
                    value={draft.name}
                  />
                </label>
                <label className="block space-y-2 text-sm font-medium" htmlFor="profile-email">
                  Email kerja
                  <Input
                    id="profile-email"
                    onChange={(event) =>
                      setDraft({ ...draft, email: event.target.value })
                    }
                    required
                    type="email"
                    value={draft.email}
                  />
                </label>
                <label className="block space-y-2 text-sm font-medium" htmlFor="profile-phone">
                  Nomor telepon
                  <Input
                    id="profile-phone"
                    onChange={(event) =>
                      setDraft({ ...draft, phone: event.target.value })
                    }
                    required
                    type="tel"
                    value={draft.phone}
                  />
                </label>
              </form>
              <DrawerFooter>
                <Button className="min-h-11" form="edit-profile-form" type="submit">
                  Simpan perubahan
                </Button>
                <Button onClick={() => setDrawer(null)} variant="ghost">
                  Batal
                </Button>
              </DrawerFooter>
            </>
          )}

          {drawer === "password" && (
            <>
              <DrawerHeader>
                <DrawerTitle>Ubah kata sandi</DrawerTitle>
                <DrawerDescription>
                  Gunakan minimal 8 karakter dan jangan gunakan kata sandi lama.
                </DrawerDescription>
              </DrawerHeader>
              <form
                className="space-y-4 p-4 pt-5"
                id="change-password-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setDrawer(null);
                }}
              >
                <label className="block space-y-2 text-sm font-medium" htmlFor="new-password">
                  Kata sandi baru
                  <Input id="new-password" minLength={8} required type="password" />
                </label>
                <label className="block space-y-2 text-sm font-medium" htmlFor="confirm-password">
                  Konfirmasi kata sandi
                  <Input id="confirm-password" minLength={8} required type="password" />
                </label>
              </form>
              <DrawerFooter>
                <Button className="min-h-11" form="change-password-form" type="submit">
                  Simpan kata sandi
                </Button>
                <Button onClick={() => setDrawer(null)} variant="ghost">
                  Batal
                </Button>
              </DrawerFooter>
            </>
          )}

          {drawer === "logout" && (
            <>
              <DrawerHeader>
                <DrawerTitle>Keluar dari akun?</DrawerTitle>
                <DrawerDescription>
                  Kamu perlu masuk kembali untuk melihat absensi dan pengajuan.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerFooter className="pb-[max(env(safe-area-inset-bottom),16px)]">
                <Button
                  className="min-h-11"
                  onClick={() => {
                    setLogoutNotice(true);
                    setDrawer(null);
                  }}
                  variant="destructive"
                >
                  Ya, keluar
                </Button>
                <Button onClick={() => setDrawer(null)} variant="ghost">
                  Tetap masuk
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function BottomNavigation({
  activeScreen,
  onNavigate,
  onScan,
}: {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onScan: () => void;
}) {
  const items: {
    screen: Screen;
    label: string;
    icon: KeylineIcon;
  }[] = [
    { screen: "home", label: "Beranda", icon: HomeIcon },
    { screen: "history", label: "Riwayat", icon: History },
    { screen: "permit", label: "Izin", icon: FilePlus },
    { screen: "profile", label: "Profil", icon: User },
  ];
  const renderItem = ({
    screen,
    label,
    icon: Icon,
  }: (typeof items)[number]) => {
    const isActive = activeScreen === screen;
    return (
      <Button
        aria-current={isActive ? "page" : undefined}
        className={`group/nav-item h-auto min-h-12 flex-col gap-1 py-1.5 hover:bg-transparent ${
          isActive
            ? "text-primary hover:text-primary"
            : "text-muted-foreground hover:text-muted-foreground"
        }`}
        key={screen}
        onClick={() => onNavigate(screen)}
        variant="ghost"
      >
        <Icon
          className={`size-6 transition-colors ${
            isActive ? "" : "group-hover/nav-item:text-primary"
          }`}
        />
        <span className="text-[11px]">{label}</span>
      </Button>
    );
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="relative grid min-h-[76px] shrink-0 grid-cols-5 rounded-t-3xl bg-background px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-8px_24px_-14px_rgba(0,0,0,0.2)]"
    >
      {items.slice(0, 2).map(renderItem)}
      <div className="relative z-10 flex justify-center">
        <Button
          aria-label="Buka pemindai QR untuk absensi"
          className="group/scan h-auto min-h-12 flex-col gap-1 py-0 text-primary hover:bg-transparent hover:text-primary"
          onClick={onScan}
          variant="ghost"
        >
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/20">
            <QrCode className="size-5 transition-colors group-hover/scan:text-foreground" />
          </span>
          <span className="text-[10px]">Scan</span>
        </Button>
      </div>
      {items.slice(2).map(renderItem)}
    </nav>
  );
}

export default function Home() {
  const [activeScreen, setActiveScreen] = useState<Screen>("home");
  const [permitType, setPermitType] = useState<PermitType>("Izin");
  const [profile, setProfile] = useState<UserProfile>({
    name: "Nadia Aulia",
    email: "nadia.aulia@afia.id",
    phone: "+62 812-3456-7890",
  });
  const [attendance, setAttendance] =
    useState<AttendanceState>("not-started");
  const [scanOpen, setScanOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const hasUnreadNotifications = notifications.some(
    (notification) => notification.unread,
  );

  function handleScan() {
    if (attendance === "checked-out") {
      setActiveScreen("history");
      return;
    }
    setScanOpen(true);
  }

  function handleConfirmScan() {
    setAttendance((current) =>
      current === "not-started" ? "checked-in" : "checked-out",
    );
    setScanOpen(false);
  }

  function goToPermit(type: PermitType) {
    setPermitType(type);
    setActiveScreen("permit");
  }

  function markAllNotificationsRead() {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false })),
    );
  }

  return (
    <div className="min-h-dvh bg-muted/60 md:grid md:place-items-center md:p-6">
      <main className="mx-auto flex h-dvh w-full max-w-[430px] min-h-0 flex-col overflow-hidden bg-background shadow-xl md:h-[min(860px,calc(100dvh-48px))] md:min-h-[min(860px,calc(100dvh-48px))] md:max-h-[860px] md:rounded-[28px] md:border md:border-border">
        {activeScreen === "notifications" ? (
          <NotificationScreen
            notifications={notifications}
            onBack={() => setActiveScreen("home")}
            onMarkAllRead={markAllNotificationsRead}
          />
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <AppHeader
                hasUnreadNotifications={hasUnreadNotifications}
                onOpenNotifications={() => setActiveScreen("notifications")}
                profile={profile}
                screen={activeScreen}
              />
              <div className="px-5">
                {activeScreen === "home" && (
                  <HomeScreen
                    attendance={attendance}
                    onNavigate={setActiveScreen}
                    onPermitType={goToPermit}
                    onScan={handleScan}
                  />
                )}
                {activeScreen === "history" && <HistoryScreen />}
                {activeScreen === "permit" && (
                  <PermitScreen
                    onPermitType={setPermitType}
                    permitType={permitType}
                  />
                )}
                {activeScreen === "profile" && (
                  <ProfileScreen
                    onNavigate={setActiveScreen}
                    onSaveProfile={setProfile}
                    profile={profile}
                  />
                )}
              </div>
            </div>

            <BottomNavigation
              activeScreen={activeScreen}
              onNavigate={setActiveScreen}
              onScan={handleScan}
            />
          </>
        )}

        <Drawer
          onOpenChange={setScanOpen}
          open={scanOpen}
          showSwipeHandle
        >
          <DrawerContent>
            <DrawerHeader>
              <span className="mx-auto mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <QrCode className="size-5" />
              </span>
              <DrawerTitle>
                {attendance === "not-started"
                  ? "Absen masuk"
                  : "Absen pulang"}
              </DrawerTitle>
              <DrawerDescription>
                Pindai kode QR di area kantor untuk mencatat kehadiran.
              </DrawerDescription>
            </DrawerHeader>
            <div className="space-y-4 overflow-y-auto p-4 pt-5">
              <MockQrCode />
              <div className="flex items-center gap-3 rounded-xl border bg-muted/50 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-primary">
                  <MapPin className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Kantor Jakarta</p>
                  <p className="text-xs text-muted-foreground">
                    Lokasi terverifikasi
                  </p>
                </div>
                <Badge variant="secondary">Aktif</Badge>
              </div>
            </div>
            <DrawerFooter className="pb-[max(env(safe-area-inset-bottom),16px)]">
              <Button
                className="min-h-11 w-full"
                onClick={handleConfirmScan}
                size="lg"
              >
                <QrCode data-icon="inline-start" />
                Simulasikan scan berhasil
              </Button>
              <Button
                className="min-h-11"
                onClick={() => setScanOpen(false)}
                variant="ghost"
              >
                Batal
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </main>
    </div>
  );
}

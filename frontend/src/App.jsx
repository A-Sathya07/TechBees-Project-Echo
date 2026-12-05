import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  FileText,
  FolderOpen,
  HardDrive,
  Home,
  Inbox,
  ListChecks,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import gripDots from "./assets/grip-dots.svg";
import knowledgeGripDots from "./assets/knowledge-grip-dots.svg";
import { apiBaseUrl, supabase } from "./supabase.js";

const INITIAL_ROWS = [
  { id: "row-one", items: ["notifications", "tasks"] },
  { id: "row-two", items: ["task-activity", "deadlines"] },
  { id: "row-three", items: ["forgotten", "knowledge"] },
  { id: "row-four", items: ["gmail"] },
  { id: "row-five", items: ["drive"] },
  { id: "row-six", items: ["messages", "team-calendar"] },
  { id: "row-seven", items: ["files"] },
];

const MODULES = [
  {
    id: "notifications",
    title: "Notifications",
    height: 380,
    defaultWidth: 36,
    weight: 420,
  },
  {
    id: "tasks",
    title: "Task board",
    height: 232,
    defaultWidth: 64,
    weight: 764,
  },
  {
    id: "task-activity",
    title: "Task activity",
    height: 248,
    defaultWidth: 64,
    weight: 764,
  },
  {
    id: "deadlines",
    title: "Upcoming deadlines",
    height: 380,
    defaultWidth: 36,
    weight: 420,
  },
  {
    id: "forgotten",
    title: "Forgotten knowledge",
    height: 198,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "knowledge",
    title: "Knowledge activity",
    height: 380,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "team-calendar",
    title: "Team calendar",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "messages",
    title: "Messages",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "files",
    title: "Team files",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "gmail",
    title: "Gmail",
    height: 400,
    defaultWidth: 100,
    weight: 1184,
  },
  {
    id: "drive",
    title: "Google Drive",
    height: 400,
    defaultWidth: 100,
    weight: 1184,
  },
];

const GMAIL_MESSAGES = [
  {
    id: "gmail-1",
    sender: "Mira Lee",
    initials: "ML",
    subject: "SSO setup checklist for the customer pilot",
    snippet:
      "The updated admin flow and rollout notes are ready for the pilot team.",
    time: "2 days ago",
    timestamp: "2026-12-03T10:10:00",
    date: "2026-12-03",
    relevance: 0.98,
  },
  {
    id: "gmail-2",
    sender: "Jon Bell",
    initials: "JB",
    subject: "Customer pilot: onboarding blockers",
    snippet:
      "Sharing the issues that came up in the latest customer walkthrough.",
    time: "Yesterday",
    timestamp: "2026-12-04T15:35:00",
    date: "2026-12-04",
    relevance: 0.93,
  },
  {
    id: "gmail-3",
    sender: "Ava Morgan",
    initials: "AM",
    subject: "Re: Q1 customer research",
    snippet:
      "I added the interview summaries and highlighted the launch findings.",
    time: "9:12 AM",
    timestamp: "2026-12-05T09:12:00",
    date: "2026-12-05",
    relevance: 0.82,
  },
  {
    id: "gmail-4",
    sender: "Product Weekly",
    initials: "PW",
    subject: "Your weekly product roundup",
    snippet: "This week’s product, design, and startup news in one email.",
    time: "8 min ago",
    timestamp: "2026-12-05T14:30:00",
    date: "2026-12-05",
    relevance: 0.28,
  },
];

const MODULE_ICONS = {
  notifications: Bell,
  tasks: ListChecks,
  "task-activity": Activity,
  deadlines: CalendarDays,
  forgotten: Sparkles,
  knowledge: BookOpen,
  "team-calendar": CalendarDays,
  messages: MessageCircle,
  files: FolderOpen,
  gmail: Mail,
  drive: HardDrive,
};

function ModuleIcon({ moduleId, size = 15 }) {
  const Icon = MODULE_ICONS[moduleId] || FileText;
  return <Icon aria-hidden="true" size={size} strokeWidth={1.8} />;
}

const DRIVE_FILES = [
  {
    id: "drive-1",
    name: "Product launch brief.docx",
    kind: "DOC",
    owner: "Mira Lee",
    detail: "Launch goals, owners, and final review notes",
    viewed: "3 min ago",
    timestamp: "2026-12-05T14:25:00",
    date: "2026-12-05",
    views: 18,
    relevance: 0.97,
  },
  {
    id: "drive-2",
    name: "Customer research synthesis.pdf",
    kind: "PDF",
    owner: "Ava Morgan",
    detail: "Interview themes and customer feedback",
    viewed: "1 hour ago",
    timestamp: "2026-12-05T13:30:00",
    date: "2026-12-05",
    views: 14,
    relevance: 0.94,
  },
  {
    id: "drive-3",
    name: "Pilot onboarding checklist.xlsx",
    kind: "XLS",
    owner: "Jon Bell",
    detail: "Customer setup steps and launch readiness",
    viewed: "Yesterday",
    timestamp: "2026-12-04T15:35:00",
    date: "2026-12-04",
    views: 11,
    relevance: 0.9,
  },
  {
    id: "drive-4",
    name: "Brand system.fig",
    kind: "FIG",
    owner: "Sam Patel",
    detail: "Current interface colors and component library",
    viewed: "2 days ago",
    timestamp: "2026-12-03T10:10:00",
    date: "2026-12-03",
    views: 5,
    relevance: 0.62,
  },
  {
    id: "drive-5",
    name: "Archive: old campaign.pdf",
    kind: "PDF",
    owner: "Mira Lee",
    detail: "Previous campaign references",
    viewed: "1 week ago",
    timestamp: "2026-11-28T09:00:00",
    date: "2026-11-28",
    views: 1,
    relevance: 0.18,
  },
];

const GOOGLE_SERVICE_SCOPES = {
  gmail: "https://www.googleapis.com/auth/gmail.metadata",
  drive: "https://www.googleapis.com/auth/drive.metadata.readonly",
};

function toLocalDateKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatRelativeDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

async function requestGoogleApi(url, accessToken, signal) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      payload.error?.message || `Google API request failed (${response.status}).`,
    );
  }
  return payload;
}

async function fetchRecentGmail(accessToken, signal) {
  const list = await requestGoogleApi(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10",
    accessToken,
    signal,
  );
  const listedMessages = list.messages || [];

  return Promise.all(
    listedMessages.map(async ({ id }) => {
      const detailsUrl = new URL(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}`,
      );
      detailsUrl.searchParams.set("format", "metadata");
      ["From", "Subject", "Date"].forEach((header) =>
        detailsUrl.searchParams.append("metadataHeaders", header),
      );
      const message = await requestGoogleApi(
        detailsUrl.toString(),
        accessToken,
        signal,
      );
      const headers = message.payload?.headers || [];
      const header = (name) =>
        headers.find((item) => item.name?.toLowerCase() === name.toLowerCase())
          ?.value || "";
      const rawSender = header("From") || "Unknown sender";
      const sender =
        rawSender.replace(/\s*<[^>]+>/, "").replace(/^['"]|['"]$/g, "") ||
        rawSender;
      const sentAt = new Date(Number(message.internalDate || Date.now()));
      const labelIds = message.labelIds || [];

      return {
        id: message.id,
        sender,
        initials:
          sender
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase() || "?",
        subject: header("Subject") || "(No subject)",
        snippet: message.snippet || "",
        time: formatRelativeDate(sentAt),
        timestamp: sentAt.toISOString(),
        date: toLocalDateKey(sentAt),
        direction: labelIds.includes("SENT") ? "Sent" : "Received",
        important:
          labelIds.includes("IMPORTANT") || labelIds.includes("STARRED"),
        webUrl: `https://mail.google.com/mail/u/0/#all/${encodeURIComponent(message.id)}`,
      };
    }),
  );
}

function driveFileKind(mimeType, name) {
  const googleTypes = {
    "application/vnd.google-apps.document": "DOC",
    "application/vnd.google-apps.spreadsheet": "SHEET",
    "application/vnd.google-apps.presentation": "SLIDES",
    "application/vnd.google-apps.drawing": "DRAW",
    "application/vnd.google-apps.folder": "FOLDER",
  };
  if (googleTypes[mimeType]) return googleTypes[mimeType];
  if (mimeType === "application/pdf") return "PDF";
  const extension = name.split(".").pop()?.toUpperCase();
  return extension && extension !== name && extension.length <= 5
    ? extension
    : "FILE";
}

async function fetchRecentDriveFiles(accessToken, signal) {
  const url = new URL("https://www.googleapis.com/drive/v3/files");
  url.searchParams.set("pageSize", "10");
  url.searchParams.set("orderBy", "viewedByMeTime desc,modifiedTime desc");
  url.searchParams.set("q", "trashed = false");
  url.searchParams.set(
    "fields",
    "files(id,name,mimeType,modifiedTime,viewedByMeTime,owners(displayName,emailAddress),webViewLink,description,starred)",
  );
  const response = await requestGoogleApi(url.toString(), accessToken, signal);

  return (response.files || [])
    .filter((file) => file.mimeType !== "application/vnd.google-apps.folder")
    .map((file) => {
      const viewedAt = file.viewedByMeTime || file.modifiedTime;
      return {
        id: file.id,
        name: file.name || "Untitled file",
        kind: driveFileKind(file.mimeType, file.name || ""),
        owner: file.owners?.[0]?.displayName || "Shared with you",
        detail: file.description || file.mimeType?.replace("application/vnd.google-apps.", "Google ") || "Google Drive file",
        viewed: formatRelativeDate(viewedAt),
        timestamp: viewedAt || file.modifiedTime || "",
        modifiedTimestamp: file.modifiedTime || viewedAt || "",
        date: toLocalDateKey(viewedAt || file.modifiedTime),
        usageLabel: file.viewedByMeTime
          ? `Viewed ${formatRelativeDate(file.viewedByMeTime)}`
          : `Modified ${formatRelativeDate(file.modifiedTime)}`,
        important: Boolean(file.starred),
        webViewLink: file.webViewLink,
      };
    });
}

const ACTIVITY = [
  {
    title: "Q1 customer research",
    detail: "Mira added four interview summaries",
    state: "Changed",
    date: "2026-12-05",
  },
  {
    title: "Enterprise launch decision",
    detail: "Phased access and rationale saved",
    state: "Outgoing",
    date: "2026-12-04",
  },
  {
    title: "SSO setup support thread",
    detail: "Linked to three earlier cases",
    state: "Incoming",
    date: "2026-12-05",
  },
];

const NAV_ITEMS = [
  { id: "Dashboard", icon: Home },
  { id: "Team", icon: Users },
  { id: "Team Files", icon: FolderOpen },
  { id: "Tasks", icon: ListChecks },
  { id: "Activity", icon: Activity },
];

const PAGE_MODULES = {
  Team: ["messages", "team-calendar", "gmail"],
  "Team Files": ["files", "drive"],
  Tasks: ["tasks", "deadlines"],
  Activity: ["notifications", "task-activity", "forgotten", "knowledge"],
};

const MODULE_PAGES = {
  messages: "Team",
  "team-calendar": "Team",
  gmail: "Team",
  files: "Team Files",
  drive: "Team Files",
  tasks: "Tasks",
  deadlines: "Tasks",
  notifications: "Activity",
  "task-activity": "Activity",
  forgotten: "Activity",
  knowledge: "Activity",
};

const PAGE_COPY = {
  Dashboard: [
    "Good morning",
    "Your team’s work, knowledge, and next steps in one place.",
  ],
  Team: ["Team", "Conversations, shared dates, and team email in one place."],
  "Team Files": [
    "Team files",
    "Find the files your team shares and uses most.",
  ],
  Tasks: ["Tasks", "Keep work, owners, and upcoming deadlines together."],
  Activity: ["Activity", "See what changed across your team and projects."],
};

function moduleDescription(id) {
  const descriptions = {
    notifications: "Mentions, updates, and activity for your team.",
    tasks: "A shared board for work across your team.",
    "task-activity": "Files uploaded by your team over the last year.",
    deadlines: "Important dates and upcoming milestones.",
    forgotten: "Useful answers found in older team knowledge.",
    knowledge: "Incoming, changed, and outgoing team knowledge.",
    "team-calendar": "A shared view of your team’s key dates.",
    messages: "Personal and group conversations in one place.",
    files: "Files recently added to your workspace.",
    gmail: "Recent email with relevance-first suggestions.",
    drive: "Recently viewed and frequently used files.",
  };
  return descriptions[id] || "A helpful view for your workspace.";
}

function arrangeModuleRows(sourceRows, sizes) {
  const seen = new Set();
  const moduleIds = sourceRows
    .flatMap((row) => row.items)
    .filter((id) => {
      if (seen.has(id) || !MODULES.some((module) => module.id === id))
        return false;
      seen.add(id);
      return true;
    });
  const arranged = [];
  let currentItems = [];
  let currentWidth = 0;
  moduleIds.forEach((id) => {
    const details = MODULES.find((module) => module.id === id);
    const width = sizes[id]?.width ?? details?.defaultWidth ?? 50;
    if (currentItems.length && currentWidth + width > 100) {
      arranged.push(currentItems);
      currentItems = [];
      currentWidth = 0;
    }
    currentItems.push(id);
    currentWidth += width;
  });
  if (currentItems.length) arranged.push(currentItems);
  return arranged.map((items, index) => ({ id: "layout-row-" + index, items }));
}

function getModuleWidth(id, sizes) {
  return (
    sizes[id]?.width ??
    MODULES.find((module) => module.id === id)?.defaultWidth ??
    50
  );
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

async function workspaceRequest(path, options = {}) {
  const token = sessionStorage.getItem("access_token");
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${apiBaseUrl}/api/workspace/${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "The workspace could not be updated.");
  return data;
}

function toDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function CalendarGrid({ compact = false, selectedDate, onSelect }) {
  const [offset, setOffset] = useState(0);
  const today = new Date();
  const firstOfMonth = new Date(
    today.getFullYear(),
    today.getMonth() + offset,
    1,
  );
  const monthLabel = firstOfMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const dayCount = new Date(
    firstOfMonth.getFullYear(),
    firstOfMonth.getMonth() + 1,
    0,
  ).getDate();
  const cells = Array(startOffset)
    .fill(null)
    .concat(Array.from({ length: dayCount }, (_, index) => index + 1));

  return (
    <div
      className={
        compact ? "calendar-grid calendar-grid--compact" : "calendar-grid"
      }
    >
      <div className="calendar-month">
        <button
          aria-label="Previous month"
          className="icon-button"
          onClick={() => setOffset(offset - 1)}
          type="button"
        >
          <ChevronLeft size={15} />
        </button>
        <strong>{monthLabel}</strong>
        <button
          aria-label="Next month"
          className="icon-button"
          onClick={() => setOffset(offset + 1)}
          type="button"
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="calendar-days calendar-days--labels">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
          <span key={day + index}>{day}</span>
        ))}
      </div>
      <div className="calendar-days">
        {cells.map((day, index) => {
          if (!day)
            return <span className="calendar-empty" key={"empty-" + index} />;
          const dateKey = [
            firstOfMonth.getFullYear(),
            String(firstOfMonth.getMonth() + 1).padStart(2, "0"),
            String(day).padStart(2, "0"),
          ].join("-");
          return (
            <button
              className={
                "calendar-day" +
                (selectedDate === dateKey ? " is-selected" : "")
              }
              key={dateKey}
              onClick={() => onSelect?.(dateKey)}
              type="button"
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Sidebar({
  expanded,
  pinned,
  setPinned,
  setHovered,
  activeNav,
  setActiveNav,
  userName,
}) {
  const chooseNav = (item) => {
    setActiveNav(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <aside className={"workspace-sidebar" + (expanded ? " is-expanded" : "")}>
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <button
            aria-label={
              pinned ? "Unpin navigation" : "Keep navigation expanded"
            }
            aria-pressed={pinned}
            className="sidebar-brand-trigger"
            onBlur={() => setHovered(false)}
            onClick={() => setPinned(!pinned)}
            onFocus={() => setHovered(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            title={
              pinned
                ? "Click to unpin navigation"
                : "Hover to expand · click to keep open"
            }
            type="button"
          >
            <span className="sidebar-logo">C</span>
          </button>
          <span aria-hidden={!expanded} className="sidebar-wordmark">
            CAMO
          </span>
        </div>
        <nav aria-label="Main navigation" className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                aria-current={activeNav === item.id ? "page" : undefined}
                className={
                  "sidebar-nav-item" +
                  (activeNav === item.id ? " is-active" : "")
                }
                key={item.id}
                onClick={() => chooseNav(item)}
                title={expanded ? undefined : item.id}
                type="button"
              >
                <span aria-hidden="true" className="nav-icon">
                  <Icon size={16} strokeWidth={1.8} />
                </span>
                <span className="nav-label">{item.id}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <button
        className="sidebar-profile"
        onClick={() => setPinned(true)}
        title={userName + " · Team workspace"}
        type="button"
      >
        <span className="sidebar-avatar">{initials}</span>
        <span className="sidebar-profile-copy">
          <strong>{userName}</strong>
          <small>Team workspace</small>
        </span>
      </button>
    </aside>
  );
}

function TopBar({
  openNotifications,
  setOpenNotifications,
  userName,
  onSignOut,
  notifications,
  onMarkRead,
  onOpenActivity,
}) {
  const unreadCount = notifications.filter((item) => !item.read_at).length;
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <header className="workspace-topbar">
      <div className="topbar-brand">
        <span className="topbar-logo">C</span>
        <strong>CAMO</strong>
      </div>
      <div className="topbar-actions">
        <div className="topbar-notification-anchor">
          <button
            aria-expanded={openNotifications}
            className="topbar-notifications"
            onClick={(event) => {
              event.stopPropagation();
              setOpenNotifications(!openNotifications);
            }}
            type="button"
          >
            <Bell aria-hidden="true" size={14} />
            <span>Notifications</span>
            {unreadCount > 0 && <b>{unreadCount > 99 ? "99+" : unreadCount}</b>}
          </button>
          {openNotifications && (
            <div
              className="topbar-notification-popover"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="popover-heading">
                <strong>Notifications</strong>
                <span>{unreadCount} unread</span>
              </div>
              {notifications.slice(0, 5).map((item) => (
                <button
                  className={"popover-notification" + (item.read_at ? " is-read" : "")}
                  key={item.id}
                  onClick={() => onMarkRead(item.id)}
                  type="button"
                >
                  <span className="unread-dot" />
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </div>
                  <time>{formatRelativeDate(item.created_at)}</time>
                </button>
              ))}
              {!notifications.length && <p className="popover-empty">You’re all caught up.</p>}
              <button className="text-button" onClick={onOpenActivity} type="button">
                View all notifications
              </button>
            </div>
          )}
        </div>
        <span aria-label={userName} className="topbar-avatar" title={userName}>
          {initials}
        </span>
        <div className="topbar-user">
          <strong>{userName}</strong>
          <small>Team workspace</small>
        </div>
        <button className="topbar-signout" onClick={onSignOut} type="button">
          Sign out
        </button>
      </div>
    </header>
  );
}

function WidgetFrame({
  id,
  details,
  size,
  zoom,
  popover,
  setPopover,
  setSize,
  setZoom,
  onOpenPage,
  pageLabel,
  onRemove,
  onDragStart,
  onDragEnd,
  onDrop,
  children,
}) {
  const currentPopover = popover?.id === id ? popover.type : null;
  const width = size.width ?? details.defaultWidth ?? 50;
  const height = size.height ?? details.height;
  const widthBasis = "calc(" + width + "% - " + 16 * (1 - width / 100) + "px)";
  const [resizeOrigin, setResizeOrigin] = useState(null);
  const beginResize = (event, horizontalFactor, verticalFactor) => {
    event.preventDefault();
    event.stopPropagation();
    const row = event.currentTarget.closest(".module-row");
    const rowRect = row?.getBoundingClientRect();
    const scale =
      row && row.offsetWidth
        ? (rowRect?.width || row.offsetWidth) / row.offsetWidth
        : 1;
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizeOrigin({
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width,
      height,
      rowWidth: rowRect?.width || 1200,
      scale,
      horizontalFactor,
      verticalFactor,
    });
  };
  const resizeMove = (event) => {
    if (!resizeOrigin || resizeOrigin.pointerId !== event.pointerId) return;
    event.preventDefault();
    const nextWidth = Math.max(
      20,
      Math.min(
        100,
        resizeOrigin.width +
          (((event.clientX - resizeOrigin.x) * resizeOrigin.horizontalFactor) /
            resizeOrigin.rowWidth) *
            100,
      ),
    );
    const nextHeight = Math.max(
      180,
      Math.min(
        860,
        resizeOrigin.height +
          ((event.clientY - resizeOrigin.y) * resizeOrigin.verticalFactor) /
            resizeOrigin.scale,
      ),
    );
    setSize(id, {
      width: Math.round(nextWidth),
      height: Math.round(nextHeight / 2) * 2,
    });
  };
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const bounds = event.currentTarget.getBoundingClientRect();
    onDrop(id, event.clientX > bounds.left + bounds.width / 2);
  };
  return (
    <section
      className={
        "widget-card widget-card--" + id + (resizeOrigin ? " is-resizing" : "")
      }
      data-module={id}
      id={id}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      style={{ flex: "0 0 " + widthBasis, height: height + "px" }}
    >
      <header className="widget-header">
        <button
          aria-label={"Drag " + details.title}
          className="widget-grip"
          draggable="true"
          onDragEnd={onDragEnd}
          onDragStart={(event) => onDragStart(event, id)}
          title="Drag to move"
          type="button"
        >
          <img alt="" src={id === "knowledge" ? knowledgeGripDots : gripDots} />
        </button>
        <span className="widget-badge">
          <ModuleIcon moduleId={id} size={16} />
        </span>
        {onOpenPage ? (
          <button
            className="widget-title-link"
            onClick={onOpenPage}
            title={"Open " + pageLabel + " page"}
            type="button"
          >
            <span>{details.title}</span>
            <span aria-hidden="true" className="widget-open-page-icon">
              ↗
            </span>
          </button>
        ) : (
          <h2>{details.title}</h2>
        )}
        <div className="widget-header-actions">
          <button
            aria-expanded={currentPopover === "size"}
            className="widget-size-button"
            onClick={(event) => {
              event.stopPropagation();
              setPopover(
                currentPopover === "size" ? null : { id, type: "size" },
              );
            }}
            type="button"
          >
            Customize <ChevronDown size={11} />
          </button>
          <button
            aria-label={"More options for " + details.title}
            aria-expanded={currentPopover === "menu"}
            className="widget-more-button"
            onClick={(event) => {
              event.stopPropagation();
              setPopover(
                currentPopover === "menu" ? null : { id, type: "menu" },
              );
            }}
            type="button"
          >
            <Ellipsis size={18} />
          </button>
        </div>
      </header>
      <div
        className="widget-content"
        style={{ transform: "scale(" + zoom / 100 + ")" }}
      >
        {children}
      </div>
      {currentPopover === "size" && (
        <div
          className="widget-popover size-popover"
          onClick={(event) => event.stopPropagation()}
        >
          <small>Module size and zoom</small>
          <label className="size-control">
            <span>
              Width <strong>{width}%</strong>
            </span>
            <input
              aria-label={"Width of " + details.title}
              max="100"
              min="20"
              onChange={(event) =>
                setSize(id, { width: Number(event.target.value) })
              }
              type="range"
              value={width}
            />
          </label>
          <label className="size-control">
            <span>
              Height <strong>{height}px</strong>
            </span>
            <input
              aria-label={"Height of " + details.title}
              max="860"
              min="180"
              onChange={(event) =>
                setSize(id, { height: Number(event.target.value) })
              }
              step="2"
              type="range"
              value={height}
            />
          </label>
          <label className="size-control">
            <span>
              Zoom <strong>{zoom}%</strong>
            </span>
            <input
              aria-label={"Zoom of " + details.title}
              max="100"
              min="10"
              onChange={(event) => setZoom(id, Number(event.target.value))}
              type="range"
              value={zoom}
            />
          </label>
        </div>
      )}
      {currentPopover === "menu" && (
        <div
          className="widget-popover action-popover"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            className="danger-action"
            onClick={() => onRemove(id)}
            type="button"
          >
            <Trash2 size={14} /> Remove module
          </button>
        </div>
      )}
      {[
        ["top-left", -1, -1],
        ["top-right", 1, -1],
        ["bottom-left", -1, 1],
        ["bottom-right", 1, 1],
      ].map(([corner, horizontalFactor, verticalFactor]) => (
        <button
          aria-label={
            "Drag to resize " +
            details.title +
            " from " +
            corner.replace("-", " ")
          }
          className={"widget-resize-handle widget-resize-handle--" + corner}
          key={corner}
          onPointerCancel={() => setResizeOrigin(null)}
          onPointerDown={(event) =>
            beginResize(event, horizontalFactor, verticalFactor)
          }
          onPointerMove={resizeMove}
          onPointerUp={() => setResizeOrigin(null)}
          title="Drag to resize"
          type="button"
        />
      ))}
    </section>
  );
}

function NotificationsContent({ notifications, selectedDate, onMarkRead }) {
  const items = notifications.filter(
    (item) => !selectedDate || toLocalDateKey(item.created_at) === selectedDate,
  );
  return (
    <div
      className="notification-list"
      style={{
        gridTemplateRows: "repeat(" + Math.max(items.length, 1) + ", 1fr)",
      }}
    >
      {items.length ? (
        items.map((item) => (
          <button
            className={"notification-item" + (item.read_at ? " is-read" : "")}
            key={item.id}
            onClick={() => onMarkRead(item.id)}
            type="button"
          >
            <span className="unread-dot" />
            <div className="notification-copy">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
            <time>{formatRelativeDate(item.created_at)}</time>
          </button>
        ))
      ) : (
        <p className="filter-empty">
          {notifications.length ? "No notifications on this date." : "No notifications yet."}
        </p>
      )}
    </div>
  );
}

const TASK_COLUMNS = [
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "done", label: "Done" },
];

function TaskBoardContent({
  tasks,
  members,
  currentUserId,
  isAdmin,
  onStatusChange,
  onAddTask,
  selectedDate,
}) {
  return (
    <div className="task-board-content">
      <div className="module-inline-toolbar">
        <span>{tasks.length} shared tasks</span>
        {isAdmin && (
          <button className="button button--outline module-add-button" onClick={onAddTask} type="button">
            <Plus size={12} /> Add task
          </button>
        )}
      </div>
      <div className="task-columns">
        {TASK_COLUMNS.map((column) => {
          const visibleTasks = tasks.filter((task) => {
            return task.status === column.id &&
              (!selectedDate || toLocalDateKey(task.due_at) === selectedDate);
          });
          return (
            <section className="task-column" key={column.id}>
              <header>
                <strong>{column.label}</strong>
                <span>{visibleTasks.length}</span>
              </header>
              <div className="task-column-cards">
                {visibleTasks.length ? (
                  visibleTasks.map((task) => {
                    const canChange = isAdmin || String(task.assignee_id) === String(currentUserId);
                    return (
                      <article
                        className={"task-card" + (task.status === "done" ? " is-complete" : "")}
                        key={task.id}
                      >
                        <div className="task-title-area">
                          <strong>{task.title}</strong>
                          <small>{members.find((member) => String(member.id) === String(task.assignee_id))?.full_name || "Unassigned"}</small>
                        </div>
                        {canChange ? (
                          <select
                            aria-label={`Status for ${task.title}`}
                            className="task-status-select"
                            onChange={(event) => onStatusChange(task.id, event.target.value)}
                            value={task.status}
                          >
                            {TASK_COLUMNS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                          </select>
                        ) : (
                          <span className="task-status-readonly">{column.label}</span>
                        )}
                        <time>{task.due_at ? new Date(task.due_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No date"}</time>
                      </article>
                    );
                  })
                ) : (
                  <p className="filter-empty">No tasks in this column.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}


function TaskActivityContent({ uploads, loading, error, onSelectDay }) {
  const { days, monthMarkers, totalFiles, activeDays } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekdayOffset = (today.getDay() + 6) % 7;
    const firstDay = new Date(today);
    firstDay.setDate(today.getDate() - (51 * 7 + weekdayOffset));

    const filesByDate = new Map();
    uploads.forEach((file) => {
      const dateKey = toLocalDateKey(file.uploadedAt);
      if (!dateKey) return;
      const files = filesByDate.get(dateKey) || [];
      files.push(file);
      filesByDate.set(dateKey, files);
    });

    const days = Array.from({ length: 52 * 7 }, (_, index) => {
      const date = new Date(firstDay);
      date.setDate(firstDay.getDate() + index);
      const dateKey = toLocalDateKey(date);
      const files = filesByDate.get(dateKey) || [];
      const isFuture = date > today;
      const count = isFuture ? 0 : files.length;
      const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
      return { date, dateKey, files, count, level, isFuture };
    });

    const monthMarkers = [];
    days.forEach((day, index) => {
      if (day.date.getDate() === 1) {
        monthMarkers.push({
          week: Math.floor(index / 7),
          label: day.date.toLocaleDateString(undefined, { month: "short" }),
        });
      }
    });

    return {
      days,
      monthMarkers,
      totalFiles: days.reduce((total, day) => total + day.count, 0),
      activeDays: days.filter((day) => day.count > 0).length,
    };
  }, [uploads]);

  const dateLabel = (date) =>
    date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const getUploadLabel = (count) =>
    `${count} file${count === 1 ? "" : "s"} uploaded`;

  return (
    <div className="task-activity-content">
      <div className="activity-summary">
        <div>
          <strong>{loading ? "Loading uploads…" : `${totalFiles} files`}</strong>
          <span>uploaded · {activeDays} active days</span>
        </div>
        <span className="activity-source">
          <Upload size={11} /> File uploads
        </span>
      </div>
      <div aria-hidden="true" className="heatmap-months">
        {monthMarkers.map((month) => (
          <span key={month.week + month.label} style={{ gridColumnStart: month.week + 1 }}>
            {month.label}
          </span>
        ))}
      </div>
      <div className="heatmap-area">
        <div aria-hidden="true" className="weekday-labels">
          <span>M</span>
          <span />
          <span>W</span>
          <span />
          <span>F</span>
          <span />
          <span />
        </div>
        <div
          aria-label="Files uploaded each day over the last 52 weeks"
          className="heatmap-grid"
        >
          {days.map((day) => {
            if (day.isFuture) {
              return <span aria-hidden="true" className="heat-cell heat-cell--future" key={day.dateKey} />;
            }
            const tooltip = `${dateLabel(day.date)} · ${getUploadLabel(day.count)}`;
            return (
              <button
                aria-label={tooltip}
                className={"heat-cell heat-cell--" + day.level}
                data-tooltip={tooltip}
                key={day.dateKey}
                onClick={() => onSelectDay(day)}
                title={tooltip}
                type="button"
              />
            );
          })}
        </div>
      </div>
      <div className="heatmap-footer">
        <span className={error ? "activity-error" : undefined}>
          {error || "Click a day to view uploaded files"}
        </span>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <i className={"heat-cell heat-cell--" + level} key={level} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function DeadlinesContent({ deadlines, selectedDate, isAdmin, onAddDeadline }) {
  const items = deadlines.filter(
    (item) => !selectedDate || toLocalDateKey(item.due_at) === selectedDate,
  );
  return (
    <div className="deadline-content">
      <div className="module-inline-toolbar">
        <span>{items.length} upcoming deadline{items.length === 1 ? "" : "s"}</span>
        {isAdmin && (
          <button className="button button--outline module-add-button" onClick={onAddDeadline} type="button">
            <Plus size={12} /> Add deadline
          </button>
        )}
      </div>
      <div className="deadline-list" style={{ gridTemplateRows: `repeat(${Math.max(items.length, 1)}, minmax(58px, auto))` }}>
      {items.length ? (
        items.map((item) => (
          <article className="deadline-item" key={item.id}>
            <div className="deadline-date">
              <small>{new Date(item.due_at).toLocaleDateString(undefined, { month: "short" }).toUpperCase()}</small>
              <strong>{new Date(item.due_at).toLocaleDateString(undefined, { day: "2-digit" })}</strong>
            </div>
            <div className="deadline-copy">
              <strong>{item.title}</strong>
              <small>{item.description || "Team deadline"}</small>
            </div>
            <span className="deadline-pill">{new Date(item.due_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
          </article>
        ))
      ) : (
        <p className="filter-empty">No deadlines yet.</p>
      )}
      </div>
    </div>
  );
}

function ForgottenContent() {
  return (
    <div className="forgotten-insight">
      <span className="insight-eyebrow">CAMO found a useful connection</span>
      <strong>A similar SSO issue was solved last March</strong>
      <p>
        The Platform team reduced setup questions with an admin checklist.
        <br />
        It may help with this week’s customer escalation.
      </p>
      <div className="insight-sources">
        <span>Platform notes · Mar 14</span>
        <span>3 related cases</span>
      </div>
    </div>
  );
}

function KnowledgeContent({ selectedDate }) {
  const items = ACTIVITY.filter(
    (item) => !selectedDate || item.date === selectedDate,
  );
  return (
    <div
      className="knowledge-list"
      style={{
        gridTemplateRows: "repeat(" + Math.max(items.length, 1) + ", 1fr)",
      }}
    >
      {items.length ? (
        items.map((item) => {
          const Icon =
            item.state === "Incoming"
              ? Inbox
              : item.state === "Outgoing"
                ? Upload
                : FileText;
          return (
            <article className="knowledge-item" key={item.title}>
              <span className="knowledge-badge">
                <Icon aria-hidden="true" size={14} />
              </span>
              <div className="knowledge-copy">
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </div>
              <span className="knowledge-state">{item.state}</span>
            </article>
          );
        })
      ) : (
        <p className="filter-empty">No knowledge activity on this date.</p>
      )}
    </div>
  );
}

function CalendarModuleContent({ selectedDate, setSelectedDate }) {
  const events = [
    { date: "2026-12-05", title: "Product design review", time: "2:00 PM" },
    { date: "2026-12-05", title: "Weekly team sync", time: "4:30 PM" },
  ].filter((event) => !selectedDate || event.date === selectedDate);
  return (
    <div className="calendar-module-body">
      <CalendarGrid
        compact
        selectedDate={selectedDate}
        onSelect={setSelectedDate}
      />
      {events.length ? (
        events.map((event) => (
          <div className="calendar-module-note" key={event.title}>
            <span className="event-dot" /> {event.title}
            <time>{event.time}</time>
          </div>
        ))
      ) : (
        <p className="filter-empty">No events on this date.</p>
      )}
    </div>
  );
}

function MessagesContent({
  conversations,
  activeConversationId,
  messages,
  currentUserId,
  loading,
  onSelectConversation,
  onCreateConversation,
  onSendMessage,
}) {
  const [draft, setDraft] = useState("");
  const activeConversation = conversations.find((item) => String(item.id) === String(activeConversationId));
  const submit = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft("");
  };
  return (
    <div className="messages-content">
      <div className="messages-toolbar">
        <span>{conversations.length ? `${conversations.length} conversations` : "Your team inbox"}</span>
        <button className="button button--outline module-add-button" onClick={onCreateConversation} type="button">
          <Plus size={12} /> New message
        </button>
      </div>
      <div className="messages-shell">
        <aside aria-label="Conversations" className="conversation-list">
          {conversations.map((conversation) => (
            <button
              className={"conversation-item" + (String(conversation.id) === String(activeConversationId) ? " is-active" : "")}
              key={conversation.id}
              onClick={() => onSelectConversation(conversation.id)}
              type="button"
            >
              <span className="message-avatar"><MessageCircle size={14} /></span>
              <span className="conversation-copy">
                <strong>{conversation.display_name}</strong>
                <small>{conversation.last_message?.body || (conversation.type === "group" ? "Group conversation" : "Direct message")}</small>
              </span>
            </button>
          ))}
          {!conversations.length && <p className="filter-empty">Start a conversation with your team.</p>}
        </aside>
        <section aria-label={activeConversation?.display_name || "Messages"} className="conversation-pane">
          {activeConversation ? (
            <>
              <div className="conversation-heading">
                <strong>{activeConversation.display_name}</strong>
                <small>{activeConversation.type === "group" ? "Group message" : "Personal message"}</small>
              </div>
              <div className="conversation-messages">
                {loading ? <p className="filter-empty">Loading messages…</p> : messages.map((message) => (
                  <article className={String(message.sender_id) === String(currentUserId) ? "chat-message is-mine" : "chat-message"} key={message.id}>
                    <small>{message.sender_name} · {formatRelativeDate(message.created_at)}</small>
                    <p>{message.body}</p>
                  </article>
                ))}
                {!loading && !messages.length && <p className="filter-empty">No messages yet. Say hello.</p>}
              </div>
              <form className="message-composer" onSubmit={submit}>
                <input aria-label="Write a message" onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" value={draft} />
                <button aria-label="Send message" className="button button--primary" disabled={!draft.trim()} type="submit"><MessageCircle size={14} /></button>
              </form>
            </>
          ) : (
            <div className="messages-empty"><MessageCircle size={20} /><span>Select a conversation or start a new message.</span></div>
          )}
        </section>
      </div>
    </div>
  );
}

function TeamMembersPanel({ members, isAdmin, teamCode, organizationName, onRemove, onJoin }) {
  const [joinCode, setJoinCode] = useState("");
  const join = (event) => {
    event.preventDefault();
    if (!joinCode.trim()) return;
    onJoin(joinCode.trim());
    setJoinCode("");
  };
  return (
    <section className="team-members-panel">
      <header className="team-members-heading">
        <div>
          <small>YOUR ORGANIZATION</small>
          <h2>{organizationName || "Team workspace"}</h2>
        </div>
        <span>{members.length} member{members.length === 1 ? "" : "s"}</span>
      </header>
      {isAdmin && teamCode && (
        <div className="team-code-card">
          <div><small>INVITE TEAMMATES WITH THIS CODE</small><strong>{teamCode}</strong></div>
          <button className="button button--outline" onClick={() => navigator.clipboard?.writeText(teamCode)} type="button">Copy code</button>
        </div>
      )}
      <div className="team-member-list">
        {members.map((member) => (
          <article className="team-member-row" key={member.id}>
            <span className="team-member-avatar">{(member.full_name || "T").split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
            <div><strong>{member.full_name || "Teammate"}</strong><small>{isAdmin ? member.email : (member.role === "admin" ? "Organization admin" : "Team member")}</small></div>
            {member.role === "admin" && <span className="team-role-pill">Admin</span>}
            {isAdmin && member.role !== "admin" && <button aria-label={`Remove ${member.full_name}`} className="icon-button team-remove-button" onClick={() => onRemove(member)} title="Remove from organization" type="button"><Trash2 size={15} /></button>}
          </article>
        ))}
        {!members.length && <p className="filter-empty">No teammates have joined yet.</p>}
      </div>
      {(!isAdmin || members.length === 1) && (
        <form className="join-team-form" onSubmit={join}>
          <input aria-label="Team invite code" onChange={(event) => setJoinCode(event.target.value)} placeholder="Have a team code?" value={joinCode} />
          <button className="button button--outline" disabled={!joinCode.trim()} type="submit">Join team</button>
        </form>
      )}
    </section>
  );
}

function GmailContent({
  selectedDate,
  onConnect,
  messages: liveMessages,
  hasGoogleToken,
  connected,
  loading,
  error,
}) {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("relevance");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const sourceMessages = hasGoogleToken ? liveMessages : GMAIL_MESSAGES;
  const messages = sourceMessages.filter(
    (message) => !selectedDate || message.date === selectedDate,
  )
    .filter(
      (message) =>
        !normalizedQuery ||
        [message.sender, message.subject, message.snippet]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalizedQuery),
    )
    .sort((first, second) =>
      sortMode === "relevance"
        ? connected
          ? Number(second.important) - Number(first.important) ||
            new Date(second.timestamp) - new Date(first.timestamp)
          : second.relevance - first.relevance
        : new Date(second.timestamp) - new Date(first.timestamp),
    );

  return (
    <div className="gmail-content">
      <div className="gmail-toolbar">
        <div className="gmail-inbox-label">
          <span className="gmail-mark">
            <Mail aria-hidden="true" size={14} />
          </span>
          <span className="gmail-inbox-copy">
            <strong>Inbox</strong>
            <small>
              {loading
                ? "Connecting…"
                : connected
                  ? "Connected"
                  : hasGoogleToken
                    ? "Needs attention"
                    : "Preview data"}
            </small>
          </span>
        </div>
        <button
          className="button button--outline gmail-connect-button"
          onClick={onConnect}
          type="button"
        >
          {connected ? "Reconnect Gmail" : "Connect Gmail"}
        </button>
      </div>
      <div className="gmail-controls">
        <label className="gmail-search">
          <Search size={13} />
          <input
            aria-label="Search Gmail"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mail"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear Gmail search"
              className="gmail-clear-search"
              onClick={() => setQuery("")}
              type="button"
            >
              <X size={12} />
            </button>
          )}
        </label>
        <button
          aria-label={
            sortMode === "relevance"
              ? connected
                ? "Sort by newest"
                : "Sort by relevance"
              : connected
                ? "Sort by important mail"
                : "Sort by relevance"
          }
          className={
            "gmail-sort-button" +
            (sortMode === "relevance" ? " is-relevance" : "")
          }
          disabled={loading}
          onClick={() =>
            setSortMode((current) =>
              current === "relevance" ? "recent" : "relevance",
            )
          }
          type="button"
        >
          <Sparkles size={12} />
          {sortMode === "relevance"
            ? connected
              ? "Important first"
              : "Relevant first"
            : "Newest first"}
        </button>
      </div>
      <div className="gmail-ranking-note">
        <Sparkles size={12} />
        <span>
          {connected
            ? sortMode === "relevance"
              ? "Starred and important messages are prioritized"
              : "Showing newest messages first"
            : hasGoogleToken
              ? "Loading messages from your Google account"
              : sortMode === "relevance"
                ? "Relevant mail is prioritized over recency"
                : "Showing newest messages first"}
        </span>
        <small>{connected ? "Live" : hasGoogleToken ? "Loading" : "Preview"}</small>
      </div>
      {error && (
        <p className="integration-message integration-message--error" role="alert">
          {error}
        </p>
      )}
      <div className="gmail-message-list">
        {loading && !messages.length ? (
          <p className="integration-message">Loading recent mail…</p>
        ) : messages.length ? (
          messages.map((message) => (
            <article className="gmail-message" key={message.id}>
              <span className="gmail-sender-avatar">{message.initials}</span>
              <div className="gmail-message-copy">
                <div className="gmail-sender-line">
                  <strong>{message.sender}</strong>
                  <time>{message.time}</time>
                </div>
                <strong className="gmail-subject">
                  {message.webUrl ? (
                    <a href={message.webUrl} rel="noreferrer" target="_blank">
                      {message.subject}
                    </a>
                  ) : (
                    message.subject
                  )}
                </strong>
                <p>{message.snippet}</p>
              </div>
              {connected && message.direction && (
                <span className="gmail-direction-tag">{message.direction}</span>
              )}
              {sortMode === "relevance" &&
                (connected ? message.important : message.relevance >= 0.9) && (
                  <span className="gmail-relevance-tag">
                    {connected ? "Important" : "Relevant"}
                  </span>
              )}
            </article>
          ))
        ) : error ? null : !hasGoogleToken ? (
          <p className="filter-empty">No mail matches this filter.</p>
        ) : (
          <p className="filter-empty">No recent mail found.</p>
        )}
      </div>
    </div>
  );
}

function DriveContent({
  selectedDate,
  onConnect,
  files: liveFiles,
  hasGoogleToken,
  connected,
  loading,
  error,
}) {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("relevance");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const sourceFiles = hasGoogleToken ? liveFiles : DRIVE_FILES;
  const files = sourceFiles.filter(
    (file) => !selectedDate || file.date === selectedDate,
  )
    .filter(
      (file) =>
        !normalizedQuery ||
        [file.name, file.owner, file.detail, file.kind]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalizedQuery),
    )
    .sort((first, second) =>
      sortMode === "relevance"
        ? connected
          ? new Date(second.timestamp) - new Date(first.timestamp)
          : second.relevance - first.relevance
        : connected
          ? new Date(second.modifiedTimestamp) -
            new Date(first.modifiedTimestamp)
        : new Date(second.timestamp) - new Date(first.timestamp),
    );

  return (
    <div className="drive-content">
      <div className="drive-toolbar">
        <div className="drive-inbox-label">
          <span className="drive-mark">
            <HardDrive size={14} />
          </span>
          <span className="drive-inbox-copy">
            <strong>Shared with your team</strong>
            <small>
              {loading
                ? "Connecting…"
                : connected
                  ? "Connected"
                  : hasGoogleToken
                    ? "Needs attention"
                    : "Preview data"}
            </small>
          </span>
        </div>
        <button
          className="button button--outline drive-connect-button"
          onClick={onConnect}
          type="button"
        >
          {connected ? "Reconnect Drive" : "Connect Drive"}
        </button>
      </div>
      <div className="drive-controls">
        <label className="drive-search">
          <Search size={13} />
          <input
            aria-label="Search Google Drive"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search files"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear Drive search"
              className="gmail-clear-search"
              onClick={() => setQuery("")}
              type="button"
            >
              <X size={12} />
            </button>
          )}
        </label>
        <button
          aria-label={
            sortMode === "relevance"
              ? connected
                ? "Sort by recently modified"
                : "Sort by relevance"
              : connected
                ? "Sort by recently viewed"
                : "Sort by relevance"
          }
          className={
            "gmail-sort-button" +
            (sortMode === "relevance" ? " is-relevance" : "")
          }
          disabled={loading}
          onClick={() =>
            setSortMode((current) =>
              current === "relevance" ? "recent" : "relevance",
            )
          }
          type="button"
        >
          <Sparkles size={12} />
          {sortMode === "relevance"
            ? connected
              ? "Recently viewed"
              : "Recommended"
            : connected
              ? "Recently modified"
              : "Recently viewed"}
        </button>
      </div>
      <div className="gmail-ranking-note">
        <Sparkles size={12} />
        <span>
          {connected
            ? sortMode === "relevance"
              ? "Recently viewed files are prioritized"
              : "Recently modified files are shown first"
            : hasGoogleToken
              ? "Loading files from your Google Drive"
              : sortMode === "relevance"
                ? "Frequently used, relevant files are prioritized"
                : "Showing recently viewed files first"}
        </span>
        <small>{connected ? "Live" : hasGoogleToken ? "Loading" : "Preview"}</small>
      </div>
      {error && (
        <p className="integration-message integration-message--error" role="alert">
          {error}
        </p>
      )}
      <div className="drive-file-list">
        {loading && !files.length ? (
          <p className="integration-message">Loading recent Drive files…</p>
        ) : files.length ? (
          files.map((file) => (
            <article className="drive-file" key={file.id}>
              <span
                className={
                  "drive-file-kind drive-file-kind--" + file.kind.toLowerCase()
                }
              >
                <FileText aria-hidden="true" size={15} />
              </span>
              <div className="drive-file-copy">
                <div className="drive-file-title">
                  <strong>
                    {file.webViewLink ? (
                      <a href={file.webViewLink} rel="noreferrer" target="_blank">
                        {file.name}
                      </a>
                    ) : (
                      file.name
                    )}
                  </strong>
                  <time>{file.viewed}</time>
                </div>
                <p>{file.detail}</p>
                <small>
                  {file.owner} · {file.usageLabel || `Viewed ${file.views} times`}
                </small>
              </div>
              {sortMode === "relevance" &&
                (connected ? file.important : file.relevance >= 0.9) && (
                <span className="gmail-relevance-tag">Relevant</span>
                )}
            </article>
          ))
        ) : error ? null : !hasGoogleToken ? (
          <p className="filter-empty">No files match this filter.</p>
        ) : (
          <p className="filter-empty">No recent Drive files found.</p>
        )}
      </div>
    </div>
  );
}

function FilesContent({ uploadedFiles }) {
  const files = uploadedFiles.length
    ? uploadedFiles
    : [
        { name: "Product discovery notes.pdf", sizeLabel: "2.4 MB" },
        { name: "Launch checklist.docx", sizeLabel: "184 KB" },
        { name: "Brand system.fig", sizeLabel: "1.1 MB" },
      ];
  return (
    <div className="file-list">
      {files.map((file) => (
        <article key={file.name}>
          <span className="file-icon">
            <FileText size={16} />
          </span>
          <div>
            <strong>{file.name}</strong>
            <small>{file.sizeLabel || "Ready to upload"}</small>
          </div>
          <button
            aria-label={"More options for " + file.name}
            className="icon-button"
            type="button"
          >
            <Ellipsis size={16} />
          </button>
        </article>
      ))}
    </div>
  );
}

function Modal({ title, eyebrow, onClose, children, wide = false }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        aria-modal="true"
        className={"dialog" + (wide ? " dialog--wide" : "")}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="dialog-header">
          <div>
            {eyebrow && <small>{eyebrow}</small>}
            <h2>{title}</h2>
          </div>
          <button
            aria-label="Close"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

function LoginPage({ onLogin, onGoogleLogin, onSignUp }) {
  const [mode, setMode] = useState("signin");
  const [workspaceMode, setWorkspaceMode] = useState("create");
  const [fullName, setFullName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [teamCode, setTeamCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (mode === "signup") {
      if (password !== confirmPassword) {
        setError("The passwords do not match.");
        return;
      }
      if (workspaceMode === "create" && !organizationName.trim()) {
        setError("Enter a name for your organization.");
        return;
      }
      if (workspaceMode === "join" && !teamCode.trim()) {
        setError("Enter the team code your admin shared.");
        return;
      }
      let result;
      try {
        result = await onSignUp({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          organizationName: organizationName.trim(),
          teamCode: teamCode.trim(),
        });
      } catch (signupError) {
        setError(signupError.message || "Could not create your account. Please try again.");
        return;
      }
      if (result?.error) {
        setError(result.error);
        return;
      }
      setMode("signin");
      setPassword("");
      setConfirmPassword("");
      setNotice(result?.message || "Your account is ready. Sign in to continue.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Enter your work email and password to continue.");
      return;
    }

    onLogin(email.trim(), password);
  };
  const continueWithGoogle = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const loginError = await onGoogleLogin();
      if (loginError) {
        setError(loginError);
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not start Google sign-in. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <section aria-label="CAMO sign in" className="login-shell">
        <div className="login-intro">
          <div className="login-brand">
            <span className="login-logo">C</span>
            <strong>CAMO</strong>
          </div>
          <div className="login-intro-copy">
            <span>YOUR TEAM’S SHARED MEMORY</span>
            <h1>Good work should never get lost.</h1>
            <p>
              Keep decisions, conversations, and files connected in one calm
              workspace.
            </p>
          </div>
          <div className="login-intro-foot">
            <span className="login-status-dot" /> Your workspace, in context
          </div>
        </div>
        <div className="login-form-panel">
          <div className="login-form-heading">
            <span>{mode === "signin" ? "WELCOME BACK" : "GET STARTED"}</span>
            <h2>{mode === "signin" ? "Sign in to CAMO" : "Create your account"}</h2>
            <p>{mode === "signin" ? "Open your team dashboard and pick up where you left off." : "Create an organization or join your team with an invite code."}</p>
          </div>
          <form className="login-form" onSubmit={submit}>
            {mode === "signup" && (
              <>
                <label>
                  Your name
                  <input autoComplete="name" onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" required value={fullName} />
                </label>
                <div className="workspace-choice" role="group" aria-label="Organization setup">
                  <button className={workspaceMode === "create" ? "is-selected" : ""} onClick={() => setWorkspaceMode("create")} type="button">Create organization</button>
                  <button className={workspaceMode === "join" ? "is-selected" : ""} onClick={() => setWorkspaceMode("join")} type="button">Join with code</button>
                </div>
                {workspaceMode === "create" ? (
                  <label>
                    Organization name
                    <input autoComplete="organization" onChange={(event) => setOrganizationName(event.target.value)} placeholder="Acme Studio" required value={organizationName} />
                  </label>
                ) : (
                  <label>
                    Team invite code
                    <input autoComplete="off" onChange={(event) => setTeamCode(event.target.value.toUpperCase())} placeholder="Enter the code from your admin" required value={teamCode} />
                  </label>
                )}
              </>
            )}
            <label>
              Work email
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              Password
              <input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === "signin" ? "Enter your password" : "Create a password"}
                required
                type="password"
                value={password}
              />
            </label>
            {mode === "signup" && (
              <label>
                Confirm password
                <input autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm your password" required type="password" value={confirmPassword} />
              </label>
            )}
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}
            {notice && <p className="login-notice" role="status">{notice}</p>}
            <button
              className="button button--primary login-submit"
              type="submit"
            >
              {mode === "signin" ? "Sign in" : "Create account"} <span aria-hidden="true">→</span>
            </button>
          </form>
          {mode === "signin" && (
            <>
              <div className="login-divider"><span>or</span></div>
              <button className="login-google-button" disabled={googleLoading} onClick={continueWithGoogle} type="button">
                <svg aria-hidden="true" height="18" viewBox="0 0 48 48" width="18">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.16 7.14-17.56Z" />
                  <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.83 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                </svg>
                {googleLoading ? "Connecting to Google…" : "Continue with Google"}
              </button>
            </>
          )}
          <p className="login-account-switch">
            {mode === "signin" ? "New to CAMO? " : "Already have an account? "}
            <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setNotice(""); }} type="button">
              {mode === "signin" ? "Create account" : "Sign in"}
            </button>
          </p>
          <p className="login-prototype-note">
            Organization creators become admins. Teammates join with the invite code.
          </p>
        </div>
      </section>
    </main>
  );
}

function TaskFormModal({ members, onClose, onSubmit }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        assignee_id: assigneeId,
        due_at: dueAt ? new Date(`${dueAt}T23:59:00`).toISOString() : null,
      });
    } catch (submitError) {
      setError(submitError.message || "Could not assign this task.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal eyebrow="Tasks" onClose={onClose} title="Assign a task">
      <form className="workspace-form" onSubmit={submit}>
        <label>Task title<input maxLength={200} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" required value={title} /></label>
        <label>Details<textarea onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context" rows={3} value={description} /></label>
        <label>Assign to<select onChange={(event) => setAssigneeId(event.target.value)} required value={assigneeId}><option value="">Choose a teammate</option>{members.map((member) => <option key={member.id} value={member.id}>{member.full_name}{member.role === "admin" ? " · Admin" : ""}</option>)}</select></label>
        <label>Due date<input onChange={(event) => setDueAt(event.target.value)} type="date" value={dueAt} /></label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <footer className="dialog-footer"><button className="button button--quiet" onClick={onClose} type="button">Cancel</button><button className="button button--primary" disabled={saving || !members.length} type="submit">{saving ? "Assigning…" : "Assign task"}</button></footer>
      </form>
    </Modal>
  );
}

function DeadlineFormModal({ onClose, onSubmit }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        due_at: new Date(`${dueAt}T23:59:00`).toISOString(),
      });
    } catch (submitError) {
      setError(submitError.message || "Could not add this deadline.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal eyebrow="Team dates" onClose={onClose} title="Add a deadline">
      <form className="workspace-form" onSubmit={submit}>
        <label>Deadline title<input maxLength={200} onChange={(event) => setTitle(event.target.value)} placeholder="What is due?" required value={title} /></label>
        <label>Details<textarea onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context" rows={3} value={description} /></label>
        <label>Due date<input onChange={(event) => setDueAt(event.target.value)} required type="date" value={dueAt} /></label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <footer className="dialog-footer"><button className="button button--quiet" onClick={onClose} type="button">Cancel</button><button className="button button--primary" disabled={saving} type="submit">{saving ? "Adding…" : "Add deadline"}</button></footer>
      </form>
    </Modal>
  );
}

function ConversationFormModal({ members, currentUserId, onClose, onSubmit }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const teammates = members.filter((member) => String(member.id) !== String(currentUserId));
  const toggle = (memberId) => setSelectedIds((current) => current.includes(memberId)
    ? current.filter((id) => id !== memberId)
    : [...current, memberId]);
  const submit = async (event) => {
    event.preventDefault();
    if (!selectedIds.length) {
      setError("Choose at least one teammate.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit({
        member_ids: selectedIds,
        type: selectedIds.length > 1 ? "group" : "direct",
        title: title.trim(),
      });
    } catch (submitError) {
      setError(submitError.message || "Could not start this conversation.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal eyebrow="Team messages" onClose={onClose} title="New conversation" wide>
      <form className="workspace-form" onSubmit={submit}>
        <p className="dialog-description">Choose one teammate for a personal message or several for a group message.</p>
        {selectedIds.length > 1 && <label>Group name<input onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Launch team" value={title} /></label>}
        <div className="conversation-member-choices">
          {teammates.map((member) => (
            <label className="conversation-member-choice" key={member.id}>
              <input checked={selectedIds.includes(member.id)} onChange={() => toggle(member.id)} type="checkbox" />
              <span className="team-member-avatar">{(member.full_name || "T").split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
              <span><strong>{member.full_name || "Teammate"}</strong><small>{member.email || (member.role === "admin" ? "Organization admin" : "Team member")}</small></span>
            </label>
          ))}
          {!teammates.length && <p className="filter-empty">Invite a teammate before starting a conversation.</p>}
        </div>
        {error && <p className="login-error" role="alert">{error}</p>}
        <footer className="dialog-footer"><button className="button button--quiet" onClick={onClose} type="button">Cancel</button><button className="button button--primary" disabled={saving || !teammates.length} type="submit">{saving ? "Starting…" : "Start conversation"}</button></footer>
      </form>
    </Modal>
  );
}

function App() {
  const [logoHovered, setLogoHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const expanded = logoHovered || pinned;
  const railWidth = expanded ? 232 : 88;
  const [windowWidth, setWindowWidth] = useState(
    typeof window === "undefined" ? 1440 : window.innerWidth,
  );
  const [activeNav, setActiveNav] = useState("Dashboard");

  const [authenticated, setAuthenticated] = useState(
    !!sessionStorage.getItem("user_id"),
  );
  const [currentUserId, setCurrentUserId] = useState(sessionStorage.getItem("user_id") || "");
  const [userRole, setUserRole] = useState("member");
  const [organizationName, setOrganizationName] = useState("Team workspace");
  const [teamCode, setTeamCode] = useState("");
  const [teamMembers, setTeamMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [conversationMessages, setConversationMessages] = useState([]);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [workspaceReload, setWorkspaceReload] = useState(0);
  const [layoutLoadedFor, setLayoutLoadedFor] = useState("");
  const [userName, setUserName] = useState("Ava Morgan");
  const [googleAccessToken, setGoogleAccessToken] = useState("");
  const [gmailMessages, setGmailMessages] = useState([]);
  const [driveFiles, setDriveFiles] = useState([]);
  const [gmailReady, setGmailReady] = useState(false);
  const [driveReady, setDriveReady] = useState(false);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [driveLoading, setDriveLoading] = useState(false);
  const [gmailError, setGmailError] = useState("");
  const [driveError, setDriveError] = useState("");
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [sizes, setSizes] = useState({});
  const [zooms, setZooms] = useState({});
  const [widgetPopover, setWidgetPopover] = useState(null);
  const [draggedWidget, setDraggedWidget] = useState(null);
  const [modal, setModal] = useState(null);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [searchText, setSearchText] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
<<<<<<< HEAD
=======
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiSources, setAiSources] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [completedTasks, setCompletedTasks] = useState({ sso: true });
>>>>>>> b3cd5e40c339322c341e88bf0b64ad69fc4c411e
  const [stagedFiles, setStagedFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadActivity, setUploadActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [activityReload, setActivityReload] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  useEffect(() => {
    if (!supabase) return undefined;

    const applySession = (session) => {
      const authUser = session?.user;
      if (!authUser) return;

      if (session.provider_token) setGoogleAccessToken(session.provider_token);
      setCurrentUserId(authUser.id);
      sessionStorage.setItem("user_id", authUser.id);
      sessionStorage.setItem("access_token", session.access_token);
      setUserName(
        authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          authUser.email?.split("@")[0] ||
          "Ava Morgan",
      );
      setAuthenticated(true);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      applySession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => applySession(session),
    );

    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!authenticated || !currentUserId) return undefined;
    let active = true;
    const paths = ["bootstrap", "tasks", "deadlines", "notifications", "conversations"];
    Promise.allSettled(paths.map((path) => workspaceRequest(path))).then((results) => {
      if (!active) return;
      const [bootstrapResult, tasksResult, deadlinesResult, notificationsResult, conversationsResult] = results;
      if (bootstrapResult.status === "fulfilled") {
        const data = bootstrapResult.value;
        setUserName(data.user?.name || "Teammate");
        setUserRole(data.user?.role || "member");
        setOrganizationName(data.organization?.name || "Team workspace");
        setTeamCode(data.organization?.team_code || "");
        setTeamMembers(data.members || []);
      }
      if (tasksResult.status === "fulfilled") setTasks(tasksResult.value.tasks || []);
      if (deadlinesResult.status === "fulfilled") setDeadlines(deadlinesResult.value.deadlines || []);
      if (notificationsResult.status === "fulfilled") setNotifications(notificationsResult.value.notifications || []);
      if (conversationsResult.status === "fulfilled") {
        const items = conversationsResult.value.conversations || [];
        setConversations(items);
        setActiveConversationId((current) =>
          items.some((item) => String(item.id) === String(current))
            ? current
            : items[0]?.id || "",
        );
      }
      const failed = results.find((result) => result.status === "rejected");
      if (failed) setToast(failed.reason?.message || "Could not load team workspace data.");
    });
    return () => { active = false; };
  }, [authenticated, currentUserId, workspaceReload]);
  useEffect(() => {
    if (!authenticated || !currentUserId) return undefined;
    let active = true;
    setLayoutLoadedFor("");
    workspaceRequest("preferences")
      .then(({ layout }) => {
        if (!active) return;
        if (Array.isArray(layout?.rows)) setRows(layout.rows);
        else setRows(INITIAL_ROWS);
        setSizes(layout?.sizes && typeof layout.sizes === "object" ? layout.sizes : {});
        setZooms(layout?.zooms && typeof layout.zooms === "object" ? layout.zooms : {});
        setLayoutLoadedFor(currentUserId);
      })
      .catch((error) => {
        if (active) setToast(error.message || "Could not load your saved layout.");
      });
    return () => { active = false; };
  }, [authenticated, currentUserId]);
  useEffect(() => {
    if (!authenticated || !currentUserId || layoutLoadedFor !== currentUserId) return undefined;
    const timer = window.setTimeout(() => {
      workspaceRequest("preferences", {
        method: "PUT",
        body: JSON.stringify({ layout: { rows, sizes, zooms } }),
      }).catch((error) => setToast(error.message || "Could not save your layout."));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [authenticated, currentUserId, layoutLoadedFor, rows, sizes, zooms]);
  useEffect(() => {
    if (!authenticated || !currentUserId || !activeConversationId) {
      setConversationMessages([]);
      return undefined;
    }
    let active = true;
    const loadMessages = async (initial = false) => {
      if (initial) setConversationLoading(true);
      try {
        const data = await workspaceRequest(`conversations/${activeConversationId}/messages`);
        if (active) setConversationMessages(data.messages || []);
      } catch (error) {
        if (active) setToast(error.message || "Could not load messages.");
      } finally {
        if (active && initial) setConversationLoading(false);
      }
    };
    void loadMessages(true);
    const timer = window.setInterval(() => void loadMessages(), 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [authenticated, currentUserId, activeConversationId]);
  useEffect(() => {
    if (!authenticated || !currentUserId) return undefined;
    const refreshNotifications = () => {
      workspaceRequest("notifications")
        .then((data) => setNotifications(data.notifications || []))
        .catch(() => {});
    };
    const timer = window.setInterval(refreshNotifications, 20000);
    return () => window.clearInterval(timer);
  }, [authenticated, currentUserId]);
  useEffect(() => {
    if (!authenticated) return undefined;
    const accessToken = sessionStorage.getItem("access_token");
    if (!accessToken) {
      setUploadActivity([]);
      setActivityError("Sign in again to load your upload history.");
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    setActivityLoading(true);
    setActivityError("");

    fetch(`${apiBaseUrl}/api/documents/activity`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || "Could not load upload activity.");
        }
        return data.uploads || [];
      })
      .then((uploads) => {
        if (!active) return;
        setUploadActivity(
          uploads.map((upload) => ({
            id: upload.id,
            name: upload.title,
            uploadedAt: upload.source_date,
            sourceUrl: upload.source_url,
          })),
        );
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setActivityError(error.message || "Could not load upload activity.");
        }
      })
      .finally(() => {
        if (active) setActivityLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [authenticated, activityReload]);
  useEffect(() => {
    if (!googleAccessToken) return undefined;

    const controller = new AbortController();
    let active = true;
    setGmailLoading(true);
    setDriveLoading(true);
    setGmailReady(false);
    setDriveReady(false);
    setGmailError("");
    setDriveError("");
    setGmailMessages([]);
    setDriveFiles([]);

    fetchRecentGmail(googleAccessToken, controller.signal)
      .then((messages) => {
        if (!active) return;
        setGmailMessages(messages);
        setGmailReady(true);
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setGmailError(error.message || "Could not load Gmail.");
        }
      })
      .finally(() => {
        if (active) setGmailLoading(false);
      });

    fetchRecentDriveFiles(googleAccessToken, controller.signal)
      .then((files) => {
        if (!active) return;
        setDriveFiles(files);
        setDriveReady(true);
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setDriveError(error.message || "Could not load Google Drive.");
        }
      })
      .finally(() => {
        if (active) setDriveLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [googleAccessToken]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const compactViewport = windowWidth < 1120;
  const availableWidth = Math.min(
    1200,
    Math.max(320, windowWidth - railWidth - 56),
  );
  const contentScale = compactViewport ? 1 : availableWidth / 1200;
  const viewportStyle = compactViewport
    ? { width: "calc(100vw - var(--rail-width) - 56px)", height: "auto" }
    : { width: availableWidth + "px", height: 1382 * contentScale + "px" };
  const innerStyle = compactViewport
    ? { width: "100%" }
    : { width: "1200px", transform: "scale(" + contentScale + ")" };
  const isAdded = (id) => rows.some((row) => row.items.includes(id));
  const closeTransient = () => {
    setWidgetPopover(null);
    setDateOpen(false);
    setAiOpen(false);
    setOpenNotifications(false);
  };

  const setModuleSize = (id, updates) => {
    const details = MODULES.find((module) => module.id === id);
    setSizes((current) => ({
      ...current,
      [id]: {
        width: current[id]?.width ?? details?.defaultWidth ?? 50,
        height: current[id]?.height ?? details?.height ?? 280,
        ...updates,
      },
    }));
  };
  const setModuleZoom = (id, zoom) => {
    setZooms((current) => ({ ...current, [id]: zoom }));
  };
  const addModule = (id) => {
    if (isAdded(id)) return;
    const details = MODULES.find((module) => module.id === id);
    const defaultSize = {
      width: details?.defaultWidth ?? 50,
      height: details?.height ?? 280,
    };
    setRows((current) => {
      const next = current.map((row) => ({ ...row, items: [...row.items] }));
      let target = next.find(
        (row) =>
          row.items.reduce(
            (total, item) => total + getModuleWidth(item, sizes),
            0,
          ) +
            defaultSize.width <=
          100,
      );
      if (!target) {
        target = { id: "row-extra-" + Date.now(), items: [] };
        next.push(target);
      }
      target.items.push(id);
      return next;
    });
    setSizes((current) => ({ ...current, [id]: defaultSize }));
    setZooms((current) => ({ ...current, [id]: 100 }));
    setToast("Module added to your workspace");
  };
  const removeModule = (id) => {
    const details = MODULES.find((item) => item.id === id);
    setRows((current) =>
      current.map((row) => ({
        ...row,
        items: row.items.filter((item) => item !== id),
      })),
    );
    setModal(null);
    setWidgetPopover(null);
    setToast((details?.title || "Module") + " removed");
  };
  const moveModule = (targetRowId, targetId = null, after = false) => {
    const dragId = draggedWidget;
    if (!dragId || dragId === targetId) return;
    setRows((current) => {
      const next = current.map((row) => ({
        ...row,
        items: row.items.filter((id) => id !== dragId),
      }));
      let row = next.find((entry) => entry.id === targetRowId);
      if (!row) {
        row = { id: targetRowId || "row-extra-" + Date.now(), items: [] };
        next.push(row);
      }
      const index = targetId ? row.items.indexOf(targetId) : -1;
      row.items.splice(
        index < 0 ? row.items.length : index + (after ? 1 : 0),
        0,
        dragId,
      );
      return arrangeModuleRows(next, sizes);
    });
    setDraggedWidget(null);
  };

  const handleUploadSelection = (files) => {
    const fileArray = Array.from(files);
    const newFiles = fileArray.map((file) => ({
      file,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
    }));
    setStagedFiles((current) => current.concat(newFiles));
  };

    const submitUpload = async () => {
    if (!stagedFiles.length) return;

    const formData = new FormData();
    stagedFiles.forEach(({ file }) => formData.append("files", file));

    const userId = sessionStorage.getItem('user_id');
    formData.append('user_id', userId);
    const accessToken = sessionStorage.getItem("access_token");

    try {
      const response = await fetch(`${apiBaseUrl}/api/documents/upload`, {
        method: 'POST',
        body: formData, 
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : {},
      });

      const data = await response.json();

      if (!response.ok) {
        setToast(data.error || 'Upload failed'); 
        return;
      }

      setUploadedFiles((current) =>
        current.concat(
          stagedFiles.map(({ name, sizeLabel }) => ({ name, sizeLabel })),
        ),
      );
      const newUploads = (data.documents || []).map((document, index) => ({
        id: document.document_id || `upload-${Date.now()}-${index}`,
        name: document.filename,
        uploadedAt: document.source_date || new Date().toISOString(),
        sourceUrl: document.source_url || "",
      }));
      setUploadActivity((current) => [...newUploads, ...current]);
      setActivityReload((current) => current + 1);
      setToast('File uploaded successfully');
      setStagedFiles([]);
      setModal(null); 

    } catch (error) {
      console.error("Upload error:", error);
      setToast('Network error.');
    }
  };
    const submitSearch = async (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    
    if (!searchText.trim()) return; // Don't search if empty

    setAiOpen(true);
    setDateOpen(false);
    setAiLoading(true);
    setAiAnswer(""); // Clear previous answer
    setAiSources([]);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          question: searchText,
          user_id: sessionStorage.getItem("user_id") // Pass the user_id
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAiAnswer(data.error || "Failed to get an answer from the AI.");
        return;
      }

      // Set the answer and sources from the backend
      setAiAnswer(data.answer);
      setAiSources(data.sources || []);

    } catch (error) {
      console.error("Chat error:", error);
      setAiAnswer("Network error. Is the Flask backend running?");
    } finally {
      setAiLoading(false);
    }
  };
  const markNotificationRead = async (notificationId) => {
    const previousReadAt = notifications.find((item) => item.id === notificationId)?.read_at || null;
    setNotifications((current) => current.map((item) => item.id === notificationId
      ? { ...item, read_at: item.read_at || new Date().toISOString() }
      : item));
    try {
      await workspaceRequest(`notifications/${notificationId}/read`, { method: "POST" });
    } catch (error) {
      setNotifications((current) => current.map((item) => item.id === notificationId
        ? { ...item, read_at: previousReadAt }
        : item));
      setToast(error.message || "Could not update this notification.");
    }
  };
  const changeTaskStatus = async (taskId, status) => {
    try {
      const data = await workspaceRequest(`tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTasks((current) => current.map((task) => task.id === taskId ? data.task : task));
      setWorkspaceReload((current) => current + 1);
    } catch (error) {
      setToast(error.message || "Could not update this task.");
    }
  };
  const createTask = async (task) => {
    try {
      await workspaceRequest("tasks", { method: "POST", body: JSON.stringify(task) });
      setModal(null);
      setWorkspaceReload((current) => current + 1);
      setToast("Task assigned to your teammate");
    } catch (error) {
      setToast(error.message || "Could not create the task.");
      throw error;
    }
  };
  const createDeadline = async (deadline) => {
    try {
      await workspaceRequest("deadlines", { method: "POST", body: JSON.stringify(deadline) });
      setModal(null);
      setWorkspaceReload((current) => current + 1);
      setToast("Deadline added for your team");
    } catch (error) {
      setToast(error.message || "Could not add the deadline.");
      throw error;
    }
  };
  const removeTeamMember = async (member) => {
    try {
      await workspaceRequest(`team/members/${member.id}`, { method: "DELETE" });
      setModal(null);
      setWorkspaceReload((current) => current + 1);
      setToast(`${member.full_name || "Teammate"} removed from the organization`);
    } catch (error) {
      setToast(error.message || "Could not remove this teammate.");
    }
  };
  const joinTeam = async (code) => {
    try {
      const result = await workspaceRequest("team/join", {
        method: "POST",
        body: JSON.stringify({ team_code: code }),
      });
      setUserRole("member");
      setWorkspaceReload((current) => current + 1);
      setToast(`You joined ${result.organization || "the team"}`);
    } catch (error) {
      setToast(error.message || "Could not join that team.");
    }
  };
  const createConversation = async (conversation) => {
    try {
      const result = await workspaceRequest("conversations", {
        method: "POST",
        body: JSON.stringify(conversation),
      });
      setActiveConversationId(result.conversation.id);
      setModal(null);
      setWorkspaceReload((current) => current + 1);
    } catch (error) {
      setToast(error.message || "Could not start the conversation.");
      throw error;
    }
  };
  const sendTeamMessage = async (body) => {
    if (!activeConversationId) return;
    try {
      const data = await workspaceRequest(`conversations/${activeConversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setConversationMessages((current) => [...current, data.message]);
      setWorkspaceReload((current) => current + 1);
    } catch (error) {
      setToast(error.message || "Could not send your message.");
    }
  };
  const getDetails = (id) =>
    MODULES.find((item) => item.id === id) || {
      id,
      title: "Workspace module",
      height: 280,
      weight: 592,
    };
  const layoutNeedsFix = rows.some(
    (row) =>
      row.items.reduce((total, id) => total + getModuleWidth(id, sizes), 0) >
      100,
  );
  const pageModuleIds = PAGE_MODULES[activeNav];
  const visibleRows = pageModuleIds
    ? rows
        .map((row) => ({
          ...row,
          items: row.items.filter((id) => pageModuleIds.includes(id)),
        }))
        .filter((row) => row.items.length)
    : rows;
  const pageCopy = PAGE_COPY[activeNav] || PAGE_COPY.Dashboard;
  const firstName = userName.split(/\s+/)[0] || "there";
  const pageTitle =
    activeNav === "Dashboard" ? pageCopy[0] + ", " + firstName : pageCopy[0];
  const handleSignUp = async ({ fullName, email, password, organizationName: newOrganizationName, teamCode: inviteCode }) => {
    if (!supabase) return { error: "Account creation is unavailable because this build has no Supabase connection." };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          organization_name: inviteCode ? undefined : newOrganizationName,
          team_code: inviteCode || undefined,
        },
      },
    });
    if (error) return { error: error.message };
    if (data.session) await supabase.auth.signOut();
    sessionStorage.removeItem("user_id");
    sessionStorage.removeItem("access_token");
    setCurrentUserId("");
    setAuthenticated(false);
    return { message: "Account created. Check your email if verification is required, then sign in." };
  };
  const handleLogin = async (email, password) => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Login failed");
        return;
      }

      sessionStorage.setItem("user_id", data.user.id);
      sessionStorage.setItem("access_token", data.access_token);

      setCurrentUserId(data.user.id);
      setUserName(email.split("@")[0]);
      setAuthenticated(true);
    } catch (error) {
      console.log("Auth error:", error);
      alert("Network error.");
    }
  };
  const handleGoogleLogin = async (service = "") => {
    if (!supabase) {
      return "Google sign-in is unavailable because this build has no Supabase connection.";
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        ...(service && GOOGLE_SERVICE_SCOPES[service]
          ? {
              scopes: GOOGLE_SERVICE_SCOPES[service],
              queryParams: {
                prompt: "consent",
                include_granted_scopes: "true",
              },
            }
          : {}),
      },
    });

    return error?.message || "";
  };
  const handleGoogleConnect = async (service) => {
    try {
      const error = await handleGoogleLogin(service);
      if (error) setToast(error);
    } catch (error) {
      setToast(error.message || "Could not connect this Google service.");
    }
  };
  const handleSignOut = () => {
    if (supabase) void supabase.auth.signOut();
    sessionStorage.removeItem("user_id");
    sessionStorage.removeItem("access_token");
    setCurrentUserId("");
    setLayoutLoadedFor("");
    setGoogleAccessToken("");
    setGmailMessages([]);
    setDriveFiles([]);
    setUploadActivity([]);
    setTeamMembers([]);
    setTeamCode("");
    setTasks([]);
    setDeadlines([]);
    setNotifications([]);
    setConversations([]);
    setConversationMessages([]);
    setActiveConversationId("");
    setUserRole("member");
    setGmailReady(false);
    setDriveReady(false);
    setAuthenticated(false);
    setActiveNav("Dashboard");
  };
  const fixModuleLayout = () => {
    setRows((current) => arrangeModuleRows(current, sizes));
    setWidgetPopover(null);
    setToast("Modules arranged without overlap");
  };
  const renderWidgetBody = (id) => {
    if (id === "notifications")
      return (
        <NotificationsContent
          notifications={notifications}
          selectedDate={selectedDate}
          onMarkRead={markNotificationRead}
        />
      );
    if (id === "tasks")
      return (
        <TaskBoardContent
          tasks={tasks}
          members={teamMembers}
          currentUserId={currentUserId}
          isAdmin={userRole === "admin"}
          onStatusChange={changeTaskStatus}
          onAddTask={() => setModal({ type: "new-task" })}
          selectedDate={selectedDate}
        />
      );
    if (id === "task-activity")
      return (
        <TaskActivityContent
          uploads={uploadActivity}
          loading={activityLoading}
          error={activityError}
          onSelectDay={(day) => setModal({ type: "upload-activity", day })}
        />
      );
    if (id === "deadlines")
      return (
        <DeadlinesContent
          deadlines={deadlines}
          selectedDate={selectedDate}
          isAdmin={userRole === "admin"}
          onAddDeadline={() => setModal({ type: "new-deadline" })}
        />
      );
    if (id === "forgotten") return <ForgottenContent />;
    if (id === "knowledge")
      return <KnowledgeContent selectedDate={selectedDate} />;
    if (id === "team-calendar")
      return (
        <CalendarModuleContent
          selectedDate={selectedDate}
          setSelectedDate={(date) => {
            setSelectedDate(date);
            setDateOpen(false);
          }}
        />
      );
    if (id === "messages")
      return (
        <MessagesContent
          conversations={conversations}
          activeConversationId={activeConversationId}
          messages={conversationMessages}
          currentUserId={currentUserId}
          loading={conversationLoading}
          onSelectConversation={setActiveConversationId}
          onCreateConversation={() => setModal({ type: "new-conversation" })}
          onSendMessage={sendTeamMessage}
        />
      );
    if (id === "files") return <FilesContent uploadedFiles={uploadedFiles} />;
    if (id === "gmail")
      return (
        <GmailContent
          onConnect={() => handleGoogleConnect("gmail")}
          selectedDate={selectedDate}
          messages={gmailMessages}
          hasGoogleToken={Boolean(googleAccessToken)}
          connected={gmailReady}
          loading={gmailLoading}
          error={gmailError}
        />
      );
    if (id === "drive")
      return (
        <DriveContent
          onConnect={() => handleGoogleConnect("drive")}
          selectedDate={selectedDate}
          files={driveFiles}
          hasGoogleToken={Boolean(googleAccessToken)}
          connected={driveReady}
          loading={driveLoading}
          error={driveError}
        />
      );
    return (
      <div className="empty-module">
        <Inbox size={20} />
        <span>Your team’s latest activity will appear here.</span>
      </div>
    );
  };
  const rowDrop = (event, rowId) => {
    event.preventDefault();
    const target = event.target.closest("[data-module]");
    if (!target) return moveModule(rowId);
    const bounds = target.getBoundingClientRect();
    moveModule(
      rowId,
      target.getAttribute("data-module"),
      event.clientX > bounds.left + bounds.width / 2,
    );
  };
  const fileDrop = (event) => {
    event.preventDefault();
    handleUploadSelection(event.dataTransfer.files);
  };

  if (!authenticated)
    return (
      <LoginPage onLogin={handleLogin} onGoogleLogin={handleGoogleLogin} onSignUp={handleSignUp} />
    );

  return (
    <div
      className="echo-app"
      onClick={closeTransient}
      style={{ "--rail-width": railWidth + "px" }}
    >
      <Sidebar
        activeNav={activeNav}
        expanded={expanded}
        pinned={pinned}
        setActiveNav={setActiveNav}
        setHovered={setLogoHovered}
        setPinned={setPinned}
        userName={userName}
      />
      <TopBar
        onSignOut={handleSignOut}
        openNotifications={openNotifications}
        setOpenNotifications={setOpenNotifications}
        userName={userName}
        notifications={notifications}
        onMarkRead={markNotificationRead}
        onOpenActivity={() => { setActiveNav("Activity"); setOpenNotifications(false); }}
      />
      <main className="workspace-main">
        <div
          className="dashboard-viewport"
          id="dashboard-top"
          style={viewportStyle}
        >
          <div className="dashboard-inner" style={innerStyle}>
            <header className="dashboard-heading">
              <div className="welcome-copy">
                <h1>{pageTitle}</h1>
                <p>{pageCopy[1]}</p>
              </div>
              <div className="heading-actions">
                <span className="sample-date">
                  {new Date().toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <button
                  className="button button--outline"
                  onClick={(event) => {
                    event.stopPropagation();
                    setStagedFiles([]);
                    setModal({ type: "upload" });
                  }}
                  type="button"
                >
                  <Upload size={14} /> Upload
                </button>
                <button
                  className="button button--primary"
                  onClick={(event) => {
                    event.stopPropagation();
                    setModal({ type: "add" });
                  }}
                  type="button"
                >
                  <Plus size={15} /> Add module
                </button>
              </div>
            </header>

            {activeNav === "Team" && (
              <TeamMembersPanel
                members={teamMembers}
                isAdmin={userRole === "admin"}
                teamCode={teamCode}
                organizationName={organizationName}
                onRemove={(member) => setModal({ type: "remove-member", member })}
                onJoin={joinTeam}
              />
            )}

            <section className="search-section">
              <form className="search-row" onSubmit={submitSearch}>
                <label className="search-field">
                  <input
                    aria-label="Ask CAMO"
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Ask CAMO about a decision, project, or conversation…"
                    value={searchText}
                  />
                  <button
                    aria-label="Search"
                    className="search-submit"
                    type="submit"
                  >
                    <Search size={17} />
                  </button>
                </label>
                <div className="date-filter-anchor">
                  <button
                    aria-expanded={dateOpen}
                    className="button button--outline date-filter"
                    onClick={(event) => {
                      event.stopPropagation();
                      setDateOpen(!dateOpen);
                      setAiOpen(false);
                    }}
                    type="button"
                  >
                    {selectedDate
                      ? new Date(selectedDate + "T12:00:00").toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" },
                        )
                      : "All dates"}
                    <ChevronDown size={12} />
                  </button>
                  {dateOpen && (
                    <div
                      className="date-popover"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="popover-heading">
                        <strong>Filter by date</strong>
                        <button
                          className="text-button"
                          onClick={() => setSelectedDate("")}
                          type="button"
                        >
                          Clear
                        </button>
                      </div>
                      <CalendarGrid
                        selectedDate={selectedDate}
                        onSelect={(date) => {
                          setSelectedDate(date);
                          setDateOpen(false);
                        }}
                      />
                      <div className="date-shortcuts">
                        <button
                          onClick={() => {
                            setSelectedDate(toDateKey(new Date()));
                            setDateOpen(false);
                          }}
                          type="button"
                        >
                          Today
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <button
                  className="button button--primary ask-ai-button"
                  onClick={submitSearch}
                  type="button"
                >
                  <Sparkles size={14} /> Ask AI
                </button>
              </form>
                            {aiOpen && (
                <aside
                  className="ai-answer"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="ai-answer-heading">
                    <span className="ai-sparkle">
                      <Sparkles size={15} />
                    </span>
                    <div>
                      <strong>CAMO AI</strong>
                      <small>Workspace memory</small>
                    </div>
                    <button
                      aria-label="Close answer"
                      className="icon-button"
                      onClick={() => setAiOpen(false)}
                      type="button"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Show Loading State */}
                  {aiLoading ? (
                    <p style={{ color: "#666", fontStyle: "italic" }}>
                      Searching organizational memory...
                    </p>
                  ) : (
                    <>
                      {/* Show the dynamic answer from Adaption */}
                      <p style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                        {aiAnswer}
                      </p>

                      {/* Show the dynamic sources from Supabase */}
                      {aiSources.length > 0 && (
                        <div
                          className="ai-sources"
                          style={{
                            marginTop: "16px",
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >
                          {aiSources.map((source, index) => (
                            <span
                              key={index}
                              style={{
                                backgroundColor: "#f0f0f0",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                fontSize: "12px",
                              }}
                            >
                              📄 {source.source} (Page {source.page})
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </aside>
              )}
            </section>

            <div className="customize-hint">
              <span aria-hidden="true">⠿</span>
              <p>
                Drag to rearrange. Resize from a corner or adjust width, height,
                and zoom.
              </p>
              <div className="layout-repair-tools">
                <span
                  className={
                    "layout-status" + (layoutNeedsFix ? " is-overflowing" : "")
                  }
                  role="status"
                >
                  {layoutNeedsFix
                    ? "Auto-flow will prevent overlap"
                    : "No overlaps detected"}
                </span>
                <button
                  className="fix-layout-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    fixModuleLayout();
                  }}
                  type="button"
                >
                  <Check size={12} /> Fix layout
                </button>
              </div>
            </div>
            <section
              aria-label="Customizable workspace modules"
              className="module-board"
            >
              {visibleRows.map((row) => (
                <div
                  aria-label="Module row"
                  className={
                    "module-row" +
                    (row.items.length === 0 ? " module-row--empty" : "")
                  }
                  key={row.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => rowDrop(event, row.id)}
                >
                  {row.items.map((id) => (
                    <WidgetFrame
                      details={getDetails(id)}
                      id={id}
                      key={id}
                      onOpenPage={
                        MODULE_PAGES[id]
                          ? () => {
                              setActiveNav(MODULE_PAGES[id]);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          : undefined
                      }
                      pageLabel={MODULE_PAGES[id]}
                      onDragEnd={() => setDraggedWidget(null)}
                      onDragStart={(event, moduleId) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", moduleId);
                        setDraggedWidget(moduleId);
                      }}
                      onDrop={(targetId, after) =>
                        moveModule(row.id, targetId, after)
                      }
                      onRemove={(moduleId) =>
                        setModal({ type: "remove", id: moduleId })
                      }
                      popover={widgetPopover}
                      setPopover={setWidgetPopover}
                      setSize={setModuleSize}
                      setZoom={setModuleZoom}
                      size={
                        sizes[id] || {
                          width: getDetails(id).defaultWidth ?? 50,
                          height: getDetails(id).height,
                        }
                      }
                      zoom={zooms[id] ?? 100}
                    >
                      {renderWidgetBody(id)}
                    </WidgetFrame>
                  ))}
                  {row.items.length === 0 && (
                    <span className="empty-row-hint">Drop a module here</span>
                  )}
                </div>
              ))}
            </section>
          </div>
        </div>
      </main>

      {modal?.type === "new-task" && userRole === "admin" && (
        <TaskFormModal
          members={teamMembers}
          onClose={() => setModal(null)}
          onSubmit={createTask}
        />
      )}
      {modal?.type === "new-deadline" && userRole === "admin" && (
        <DeadlineFormModal
          onClose={() => setModal(null)}
          onSubmit={createDeadline}
        />
      )}
      {modal?.type === "new-conversation" && (
        <ConversationFormModal
          members={teamMembers}
          currentUserId={currentUserId}
          onClose={() => setModal(null)}
          onSubmit={createConversation}
        />
      )}
      {modal?.type === "remove-member" && userRole === "admin" && (
        <Modal
          eyebrow="Organization members"
          onClose={() => setModal(null)}
          title={`Remove ${modal.member.full_name || "this teammate"}?`}
        >
          <p className="dialog-description">
            They will lose access to this organization’s team conversations and tasks.
          </p>
          <footer className="dialog-footer">
            <button className="button button--quiet" onClick={() => setModal(null)} type="button">Cancel</button>
            <button className="button button--danger" onClick={() => removeTeamMember(modal.member)} type="button"><Trash2 size={14} /> Remove member</button>
          </footer>
        </Modal>
      )}

      {modal?.type === "upload-activity" && (
        <Modal
          eyebrow="Task activity"
          onClose={() => setModal(null)}
          title={modal.day.date.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          wide
        >
          <p className="dialog-description">
            {modal.day.files.length} file{modal.day.files.length === 1 ? "" : "s"} uploaded on this day.
          </p>
          {modal.day.files.length ? (
            <div className="activity-upload-list">
              {modal.day.files.map((file) => (
                <article className="activity-upload-item" key={file.id}>
                  <span className="activity-upload-icon">
                    <FileText size={15} />
                  </span>
                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {file.uploadedAt
                        ? new Date(file.uploadedAt).toLocaleTimeString(
                            undefined,
                            { hour: "numeric", minute: "2-digit" },
                          )
                        : "Uploaded"}
                    </small>
                  </div>
                  {file.sourceUrl && (
                    <a
                      className="activity-file-link"
                      href={file.sourceUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Open
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="filter-empty activity-no-uploads">
              No files were uploaded on this day.
            </p>
          )}
        </Modal>
      )}

      {modal?.type === "upload" && (
        <Modal
          eyebrow="Workspace files"
          onClose={() => setModal(null)}
          title="Upload files"
          wide
        >
          <p className="dialog-description">
            Add documents, images, and other files to your team workspace.
          </p>
          <label
            className="upload-dropzone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={fileDrop}
          >
            <input
              aria-label="Choose files"
              accept=".pdf,application/pdf"
              multiple
              onChange={(event) => handleUploadSelection(event.target.files)}
              type="file"
            />
            <span className="upload-icon">
              <Upload size={20} />
            </span>
            <strong>
              Drop files here or <u>browse</u>
            </strong>
            <small>PDF files only</small>
          </label>
          {stagedFiles.length > 0 && (
            <div className="staged-files">
              {stagedFiles.map((file, index) => (
                <div className="staged-file" key={file.name + index}>
                  <span className="file-icon">
                    <FileText size={16} />
                  </span>
                  <div>
                    <strong>{file.name}</strong>
                    <small>{file.sizeLabel}</small>
                  </div>
                  <button
                    aria-label={"Remove " + file.name}
                    className="icon-button"
                    onClick={() =>
                      setStagedFiles((current) =>
                        current.filter((_, fileIndex) => fileIndex !== index),
                      )
                    }
                    type="button"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <footer className="dialog-footer">
            <button
              className="button button--quiet"
              onClick={() => setModal(null)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="button button--primary"
              onClick={submitUpload}
              type="button"
            >
              Upload{" "}
              {stagedFiles.length
                ? stagedFiles.length +
                  " file" +
                  (stagedFiles.length === 1 ? "" : "s")
                : "files"}
            </button>
          </footer>
        </Modal>
      )}

      {modal?.type === "add" && (
        <Modal
          eyebrow="Make it yours"
          onClose={() => setModal(null)}
          title="Add a module"
          wide
        >
          <p className="dialog-description">
            Choose the information your team wants close at hand.
          </p>
          <div className="module-library">
            {MODULES.map((module) => {
              const added = isAdded(module.id);
              return (
                <article className="module-library-card" key={module.id}>
                  <span className="widget-badge">
                    <ModuleIcon moduleId={module.id} size={15} />
                  </span>
                  <div>
                    <strong>{module.title}</strong>
                    <small>{moduleDescription(module.id)}</small>
                  </div>
                  <button
                    className={
                      added ? "button button--quiet" : "button button--outline"
                    }
                    disabled={added}
                    onClick={() => addModule(module.id)}
                    type="button"
                  >
                    {added ? (
                      "Added"
                    ) : (
                      <>
                        <Plus size={14} /> Add
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
          <footer className="dialog-footer">
            <button
              className="button button--primary"
              onClick={() => setModal(null)}
              type="button"
            >
              Done
            </button>
          </footer>
        </Modal>
      )}

      {modal?.type === "remove" && (
        <Modal
          eyebrow="Customize workspace"
          onClose={() => setModal(null)}
          title="Remove this module?"
        >
          <p className="dialog-description">
            The module will be removed from this workspace. You can add it again
            at any time.
          </p>
          <footer className="dialog-footer">
            <button
              className="button button--quiet"
              onClick={() => setModal(null)}
              type="button"
            >
              Keep module
            </button>
            <button
              className="button button--danger"
              onClick={() => removeModule(modal.id)}
              type="button"
            >
              <Trash2 size={14} /> Remove
            </button>
          </footer>
        </Modal>
      )}
      {toast && (
        <div className="toast-message" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

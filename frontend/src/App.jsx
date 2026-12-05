import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  FileText,
  Inbox,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import gripDots from "./assets/grip-dots.svg";
import knowledgeGripDots from "./assets/knowledge-grip-dots.svg";
import githubConnected from "./assets/github-connected.svg";

const INITIAL_ROWS = [
  { id: "row-one", items: ["notifications", "tasks"] },
  { id: "row-two", items: ["github", "deadlines"] },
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
    badge: "N",
    height: 380,
    defaultWidth: 36,
    weight: 420,
  },
  {
    id: "tasks",
    title: "Task board",
    badge: "T",
    height: 232,
    defaultWidth: 64,
    weight: 764,
  },
  {
    id: "github",
    title: "GitHub activity",
    badge: "GH",
    height: 248,
    defaultWidth: 64,
    weight: 764,
  },
  {
    id: "deadlines",
    title: "Upcoming deadlines",
    badge: "D",
    height: 380,
    defaultWidth: 36,
    weight: 420,
  },
  {
    id: "forgotten",
    title: "Forgotten knowledge",
    badge: "AI",
    height: 198,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "knowledge",
    title: "Knowledge activity",
    badge: "K",
    height: 380,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "team-calendar",
    title: "Team calendar",
    badge: "C",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "messages",
    title: "Messages",
    badge: "M",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "files",
    title: "Team files",
    badge: "F",
    height: 320,
    defaultWidth: 50,
    weight: 592,
  },
  {
    id: "gmail",
    title: "Gmail",
    badge: "G",
    height: 400,
    defaultWidth: 100,
    weight: 1184,
  },
  {
    id: "drive",
    title: "Google Drive",
    badge: "GD",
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

const TASKS = [
  {
    id: "feedback",
    column: "To do",
    title: "Review launch feedback",
    owner: "Ava",
    due: "Dec 8",
    activityDate: "2026-12-04",
  },
  {
    id: "checklist",
    column: "To do",
    title: "Prepare pilot checklist",
    owner: "Mira",
    due: "Dec 9",
    activityDate: "2026-12-05",
  },
  {
    id: "journey",
    column: "In progress",
    title: "Map customer journey",
    owner: "Jon",
    due: "Today",
    activityDate: "2026-12-05",
  },
  {
    id: "release",
    column: "In progress",
    title: "Draft release notes",
    owner: "Sam",
    due: "Dec 12",
    activityDate: "2026-12-03",
  },
  {
    id: "sso",
    column: "Done",
    title: "Confirm SSO access",
    owner: "Sam",
    due: "Done",
    activityDate: "2026-12-05",
  },
];

const NOTIFICATIONS = [
  {
    title: "Mira added customer interview notes",
    detail: "4 notes saved to Product Discovery",
    time: "12m",
    date: "2026-12-05",
  },
  {
    title: "Jon mentioned you in #launch",
    detail: "“Can you review the phased rollout?”",
    time: "1h",
    date: "2026-12-05",
  },
  {
    title: "Security review updated",
    detail: "SSO checks are ready for the pilot",
    time: "3h",
    date: "2026-12-04",
  },
];

const DEADLINES = [
  {
    day: "06",
    date: "2026-12-06",
    title: "Security review",
    detail: "Product launch",
    time: "Tomorrow",
  },
  {
    day: "09",
    date: "2026-12-09",
    title: "Customer pilot starts",
    detail: "Enterprise rollout",
    time: "4 days",
  },
  {
    day: "12",
    date: "2026-12-12",
    title: "Q1 roadmap sign-off",
    detail: "Planning",
    time: "Next week",
  },
];

const ACTIVITY = [
  {
    badge: "DOC",
    title: "Q1 customer research",
    detail: "Mira added four interview summaries",
    state: "Changed",
    date: "2026-12-05",
  },
  {
    badge: "DEC",
    title: "Enterprise launch decision",
    detail: "Phased access and rationale saved",
    state: "Outgoing",
    date: "2026-12-04",
  },
  {
    badge: "MSG",
    title: "SSO setup support thread",
    detail: "Linked to three earlier cases",
    state: "Incoming",
    date: "2026-12-05",
  },
];

const NAV_ITEMS = [
  { id: "Dashboard", letter: "D" },
  { id: "Team", letter: "M" },
  { id: "Team Files", letter: "F" },
  { id: "Tasks", letter: "T" },
  { id: "Activity", letter: "A" },
];

const PAGE_MODULES = {
  Team: ["messages", "team-calendar", "gmail"],
  "Team Files": ["files", "drive"],
  Tasks: ["tasks", "deadlines"],
  Activity: ["notifications", "github", "forgotten", "knowledge"],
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
  github: "Activity",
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
    github: "Daily contribution activity over the last year.",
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
          {NAV_ITEMS.map((item) => (
            <button
              aria-current={activeNav === item.id ? "page" : undefined}
              className={
                "sidebar-nav-item" + (activeNav === item.id ? " is-active" : "")
              }
              key={item.id}
              onClick={() => chooseNav(item)}
              title={expanded ? undefined : item.id}
              type="button"
            >
              <span aria-hidden="true" className="nav-letter">
                {item.letter}
              </span>
              <span className="nav-label">{item.id}</span>
            </button>
          ))}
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
}) {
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
            <Bell size={14} />
            <span>Notifications</span>
            <b>3</b>
          </button>
          {openNotifications && (
            <div
              className="topbar-notification-popover"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="popover-heading">
                <strong>Notifications</strong>
                <span>3 new</span>
              </div>
              {NOTIFICATIONS.map((item) => (
                <div className="popover-notification" key={item.title}>
                  <span className="unread-dot" />
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </div>
                  <time>{item.time}</time>
                </div>
              ))}
              <button className="text-button" type="button">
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
        <span className="widget-badge">{details.badge}</span>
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

function NotificationsContent({ selectedDate }) {
  const items = NOTIFICATIONS.filter(
    (item) => !selectedDate || item.date === selectedDate,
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
          <article className="notification-item" key={item.title}>
            <span className="unread-dot" />
            <div className="notification-copy">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
            <time>{item.time}</time>
          </article>
        ))
      ) : (
        <p className="filter-empty">No notifications on this date.</p>
      )}
    </div>
  );
}

function TaskBoardContent({ completed, onToggle, selectedDate }) {
  return (
    <div className="task-columns">
      {["To do", "In progress", "Done"].map((column) => {
        const visibleTasks = TASKS.filter(
          (task) =>
            task.column === column &&
            (!selectedDate || task.activityDate === selectedDate),
        );
        return (
          <section className="task-column" key={column}>
            <header>
              <strong>{column}</strong>
              <span>{visibleTasks.length}</span>
            </header>
            <div className="task-column-cards">
              {visibleTasks.length ? (
                visibleTasks.map((task) => {
                  const isDone = completed[task.id] ?? task.column === "Done";
                  return (
                    <article
                      className={"task-card" + (isDone ? " is-complete" : "")}
                      key={task.id}
                    >
                      <button
                        aria-label={
                          (isDone ? "Mark incomplete: " : "Complete: ") +
                          task.title
                        }
                        aria-pressed={isDone}
                        className="task-check"
                        onClick={() => onToggle(task.id)}
                        type="button"
                      >
                        {isDone && <Check size={10} />}
                      </button>
                      <div className="task-title-area">
                        <strong>{task.title}</strong>
                        <small>{task.owner}</small>
                      </div>
                      <time>{task.due}</time>
                    </article>
                  );
                })
              ) : (
                <p className="filter-empty">No tasks for this date.</p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function GitHubContent() {
  const cells = useMemo(
    () =>
      Array.from({ length: 52 * 7 }, (_, index) => {
        const week = Math.floor(index / 7);
        const day = index % 7;
        const seed = (week * 17 + day * 11 + week * day * 3) % 23;
        return seed < 4 ? 0 : seed < 9 ? 1 : seed < 14 ? 2 : seed < 19 ? 3 : 4;
      }),
    [],
  );
  return (
    <div className="github-content">
      <div className="activity-summary">
        <div>
          <strong>192 active days</strong>
          <span>in the last 52 weeks</span>
        </div>
        <span className="github-connected">
          <img alt="" src={githubConnected} /> GitHub connected
        </span>
      </div>
      <div className="heatmap-months">
        {["Jan", "Apr", "Jul", "Oct"].map((month) => (
          <span key={month}>{month}</span>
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
          aria-label="GitHub contributions over the last 52 weeks"
          className="heatmap-grid"
        >
          {cells.map((level, index) => (
            <span
              className={"heat-cell heat-cell--" + level}
              key={index}
              title={"Contribution level " + level}
            />
          ))}
        </div>
      </div>
      <div className="heatmap-footer">
        <span>Daily work contributions · sample data</span>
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

function DeadlinesContent({ selectedDate }) {
  const items = DEADLINES.filter(
    (item) => !selectedDate || item.date === selectedDate,
  );
  return (
    <div
      className="deadline-list"
      style={{
        gridTemplateRows: "repeat(" + Math.max(items.length, 1) + ", 1fr)",
      }}
    >
      {items.length ? (
        items.map((item) => (
          <article className="deadline-item" key={item.title}>
            <div className="deadline-date">
              <small>DEC</small>
              <strong>{item.day}</strong>
            </div>
            <div className="deadline-copy">
              <strong>{item.title}</strong>
              <small>{item.detail}</small>
            </div>
            <span className="deadline-pill">{item.time}</span>
          </article>
        ))
      ) : (
        <p className="filter-empty">No deadlines on this date.</p>
      )}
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
        items.map((item) => (
          <article className="knowledge-item" key={item.title}>
            <span className="knowledge-badge">{item.badge}</span>
            <div className="knowledge-copy">
              <strong>{item.title}</strong>
              <small>{item.detail}</small>
            </div>
            <span className="knowledge-state">{item.state}</span>
          </article>
        ))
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

function MessagesContent() {
  return (
    <div className="message-list">
      <article>
        <span className="message-avatar">ML</span>
        <div>
          <strong>
            Mira Lee <small>Design team</small>
          </strong>
          <p>Can we review the new onboarding flow?</p>
        </div>
        <time>12m</time>
      </article>
      <article>
        <span className="message-avatar">JL</span>
        <div>
          <strong>
            Jon Lee <small>#launch</small>
          </strong>
          <p>Added the latest rollout notes.</p>
        </div>
        <time>1h</time>
      </article>
      <article>
        <span className="message-avatar message-avatar--group">
          <MessageCircle size={14} />
        </span>
        <div>
          <strong>
            Product launch <small>Group message</small>
          </strong>
          <p>Sam: Checklist is ready for review.</p>
        </div>
        <time>3h</time>
      </article>
    </div>
  );
}

function GmailContent({ selectedDate, onConnect }) {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("relevance");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const messages = GMAIL_MESSAGES.filter(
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
        ? second.relevance - first.relevance
        : new Date(second.timestamp) - new Date(first.timestamp),
    );

  return (
    <div className="gmail-content">
      <div className="gmail-toolbar">
        <div className="gmail-inbox-label">
          <span className="gmail-mark">G</span>
          <span className="gmail-inbox-copy">
            <strong>Inbox</strong>
            <small>Sample data</small>
          </span>
        </div>
        <button
          className="button button--outline gmail-connect-button"
          onClick={onConnect}
          type="button"
        >
          Connect Gmail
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
            sortMode === "relevance" ? "Sort by newest" : "Sort by relevance"
          }
          className={
            "gmail-sort-button" +
            (sortMode === "relevance" ? " is-relevance" : "")
          }
          onClick={() =>
            setSortMode((current) =>
              current === "relevance" ? "recent" : "relevance",
            )
          }
          type="button"
        >
          <Sparkles size={12} />
          {sortMode === "relevance" ? "Relevant first" : "Newest first"}
        </button>
      </div>
      <div className="gmail-ranking-note">
        <Sparkles size={12} />
        <span>
          {sortMode === "relevance"
            ? "Relevant mail is prioritized over recency"
            : "Showing newest messages first"}
        </span>
        <small>Preview</small>
      </div>
      <div className="gmail-message-list">
        {messages.length ? (
          messages.map((message) => (
            <article className="gmail-message" key={message.id}>
              <span className="gmail-sender-avatar">{message.initials}</span>
              <div className="gmail-message-copy">
                <div className="gmail-sender-line">
                  <strong>{message.sender}</strong>
                  <time>{message.time}</time>
                </div>
                <strong className="gmail-subject">{message.subject}</strong>
                <p>{message.snippet}</p>
              </div>
              {sortMode === "relevance" && message.relevance >= 0.9 && (
                <span className="gmail-relevance-tag">Relevant</span>
              )}
            </article>
          ))
        ) : (
          <p className="filter-empty">No mail matches this filter.</p>
        )}
      </div>
    </div>
  );
}

function DriveContent({ selectedDate, onConnect }) {
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("relevance");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const files = DRIVE_FILES.filter(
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
        ? second.relevance - first.relevance
        : new Date(second.timestamp) - new Date(first.timestamp),
    );

  return (
    <div className="drive-content">
      <div className="drive-toolbar">
        <div className="drive-inbox-label">
          <span className="drive-mark">
            <FileText size={14} />
          </span>
          <span className="drive-inbox-copy">
            <strong>Shared with your team</strong>
            <small>Sample data</small>
          </span>
        </div>
        <button
          className="button button--outline drive-connect-button"
          onClick={onConnect}
          type="button"
        >
          Connect Drive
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
              ? "Sort by recently viewed"
              : "Sort by relevance"
          }
          className={
            "gmail-sort-button" +
            (sortMode === "relevance" ? " is-relevance" : "")
          }
          onClick={() =>
            setSortMode((current) =>
              current === "relevance" ? "recent" : "relevance",
            )
          }
          type="button"
        >
          <Sparkles size={12} />
          {sortMode === "relevance" ? "Recommended" : "Recently viewed"}
        </button>
      </div>
      <div className="gmail-ranking-note">
        <Sparkles size={12} />
        <span>
          {sortMode === "relevance"
            ? "Frequently used, relevant files are prioritized"
            : "Showing recently viewed files first"}
        </span>
        <small>Preview</small>
      </div>
      <div className="drive-file-list">
        {files.length ? (
          files.map((file) => (
            <article className="drive-file" key={file.id}>
              <span
                className={
                  "drive-file-kind drive-file-kind--" + file.kind.toLowerCase()
                }
              >
                {file.kind}
              </span>
              <div className="drive-file-copy">
                <div className="drive-file-title">
                  <strong>{file.name}</strong>
                  <time>{file.viewed}</time>
                </div>
                <p>{file.detail}</p>
                <small>
                  {file.owner} · Viewed {file.views} times
                </small>
              </div>
              {sortMode === "relevance" && file.relevance >= 0.9 && (
                <span className="gmail-relevance-tag">Relevant</span>
              )}
            </article>
          ))
        ) : (
          <p className="filter-empty">No files match this filter.</p>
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

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your work email and password to continue.");
      return;
    }

    onLogin(email.trim(), password);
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
            <span>WELCOME BACK</span>
            <h2>Sign in to CAMO</h2>
            <p>Open your team dashboard and pick up where you left off.</p>
          </div>
          <form className="login-form" onSubmit={submit}>
            <label>
              Work email
              <input
                autoComplete="username"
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
                placeholder="Enter your password"
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button--primary login-submit"
              type="submit"
            >
              Sign in <span aria-hidden="true">→</span>
            </button>
          </form>
          <div className="login-divider">
            <span>or</span>
          </div>
          <button
            className="login-demo-button"
            onClick={() => onLogin("Ava Morgan")}
            type="button"
          >
            Enter demo workspace
          </button>
          <p className="login-prototype-note">
            Prototype sign-in · no account is connected
          </p>
        </div>
      </section>
    </main>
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
  const [userName, setUserName] = useState("Ava Morgan");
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
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiSources, setAiSources] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [completedTasks, setCompletedTasks] = useState({ sso: true });
  const [stagedFiles, setStagedFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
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
    
    // 1. Add the file
    formData.append('files', stagedFiles[0].file); 
    
    // 2. Add the user_id directly into the form data
    const userId = sessionStorage.getItem('user_id');
    formData.append('user_id', userId);

    try {
      const response = await fetch('http://localhost:5000/api/documents/upload', {
        method: 'POST',
        body: formData, 
        // DO NOT INCLUDE A 'headers' OBJECT HERE. FormData sets it automatically.
      });

      const data = await response.json();

      if (!response.ok) {
        setToast(data.error || 'Upload failed'); 
        return;
      }

      setUploadedFiles((current) => current.concat({ name: stagedFiles[0].name, sizeLabel: stagedFiles[0].sizeLabel }));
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
  const toggleTask = (taskId) => {
    setCompletedTasks((current) => ({
      ...current,
      [taskId]: !(current[taskId] ?? taskId === "sso"),
    }));
  };
  const getDetails = (id) =>
    MODULES.find((item) => item.id === id) || {
      id,
      title: "Workspace module",
      badge: "W",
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
  const handleLogin = async (email, password) => {
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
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

      setUserName(email.split("@")[0]);
      setAuthenticated(true);
    } catch (error) {
      console.log("Auth error:", error);
      alert("Network error.");
    }
  };
  const handleSignOut = () => {
    sessionStorage.removeItem("user_id");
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
      return <NotificationsContent selectedDate={selectedDate} />;
    if (id === "tasks")
      return (
        <TaskBoardContent
          completed={completedTasks}
          onToggle={toggleTask}
          selectedDate={selectedDate}
        />
      );
    if (id === "github") return <GitHubContent />;
    if (id === "deadlines")
      return <DeadlinesContent selectedDate={selectedDate} />;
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
    if (id === "messages") return <MessagesContent />;
    if (id === "files") return <FilesContent uploadedFiles={uploadedFiles} />;
    if (id === "gmail")
      return (
        <GmailContent
          onConnect={() => setModal({ type: "gmail-connect" })}
          selectedDate={selectedDate}
        />
      );
    if (id === "drive")
      return (
        <DriveContent
          onConnect={() => setModal({ type: "drive-connect" })}
          selectedDate={selectedDate}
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

  if (!authenticated) return <LoginPage onLogin={handleLogin} />;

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
                <span className="sample-date">Friday, December 5</span>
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
            <small>PDF, documents, images, and more</small>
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

      {modal?.type === "gmail-connect" && (
        <Modal
          eyebrow="Gmail integration"
          onClose={() => setModal(null)}
          title="Connect your Gmail"
        >
          <p className="dialog-description">
            This dashboard is showing sample mail. Live inbox sync needs Google
            sign-in, Gmail API access, and the workspace connection settings.
          </p>
          <div className="gmail-setup-note">
            <Sparkles size={15} />
            <span>
              After connection, the inbox can rank relevant mail ahead of newest
              mail.
            </span>
          </div>
          <footer className="dialog-footer">
            <button
              className="button button--primary"
              onClick={() => setModal(null)}
              type="button"
            >
              Got it
            </button>
          </footer>
        </Modal>
      )}

      {modal?.type === "drive-connect" && (
        <Modal
          eyebrow="Google Drive integration"
          onClose={() => setModal(null)}
          title="Connect your Drive"
        >
          <p className="dialog-description">
            This dashboard is showing sample files. Live Drive sync needs Google
            sign-in, Google Drive API access, and the workspace connection
            settings.
          </p>
          <div className="gmail-setup-note">
            <Sparkles size={15} />
            <span>
              After connection, file search can prioritize relevant documents
              and files your team uses often.
            </span>
          </div>
          <footer className="dialog-footer">
            <button
              className="button button--primary"
              onClick={() => setModal(null)}
              type="button"
            >
              Got it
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
                  <span className="widget-badge">{module.badge}</span>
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

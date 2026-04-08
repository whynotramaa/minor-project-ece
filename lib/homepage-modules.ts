import type { AppRole } from "@/lib/roles";

export type HomepageModule = {
  id: string;
  title: string;
  description: string;
  expected: string;
  roles: ReadonlyArray<AppRole>;
};

const MODULES: ReadonlyArray<HomepageModule> = [
  {
    id: "complaints",
    title: "Complaints",
    description: "Raise issue, track status, and route to assigned staff.",
    expected: "Smart ticket system with assignment and SLA tracking.",
    roles: ["student", "staffs", "warden", "admin"],
  },
  {
    id: "room-allocation",
    title: "Room Allocation",
    description: "Assign or reassign rooms and monitor bed occupancy.",
    expected: "Live occupancy matrix with vacancy insights.",
    roles: ["warden", "admin"],
  },
  {
    id: "visitors",
    title: "Visitors",
    description: "Register guests and run approval flow with logs.",
    expected: "Visitor pass workflow with approval history.",
    roles: ["staffs", "warden", "admin"],
  },
  {
    id: "attendance",
    title: "Attendance",
    description: "Track in-out activity and highlight late entries.",
    expected: "Daily attendance and exception dashboard.",
    roles: ["staffs", "warden", "admin"],
  },
  {
    id: "fees",
    title: "Fees",
    description: "See pending dues, payment history, and alerts.",
    expected: "Resident billing ledger and automated reminders.",
    roles: ["student", "warden", "admin"],
  },
  {
    id: "notices",
    title: "Notices",
    description: "Broadcast updates and publish urgent announcements.",
    expected: "Notice board with targeting and scheduling.",
    roles: ["student", "warden", "admin"],
  },
  {
    id: "laundry",
    title: "Laundry",
    description: "Book service slots and track laundry status.",
    expected: "Slot booking with pickup-drop lifecycle.",
    roles: ["warden", "admin"],
  },
  {
    id: "mess-menu",
    title: "Mess Menu",
    description: "Review daily menu and collect resident feedback.",
    expected: "Weekly menu planner with feedback analytics.",
    roles: ["student", "warden", "admin"],
  },
  {
    id: "inventory",
    title: "Inventory",
    description: "Manage beds, tables, and damage reports.",
    expected: "Asset registry with maintenance lifecycle.",
    roles: ["warden", "admin"],
  },
  {
    id: "leave-pass",
    title: "Leave Pass",
    description: "Apply leave, approve requests, and maintain gate logs.",
    expected: "Digital leave workflow with gate validation.",
    roles: ["student", "warden", "admin"],
  },
  {
    id: "staff-panel",
    title: "Staff Panel",
    description: "Assign tasks and monitor staff workload.",
    expected: "Staff task board with accountability view.",
    roles: ["staffs", "warden", "admin"],
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Track occupancy, complaint trends, and fee performance.",
    expected: "Operational insights dashboard and trend reports.",
    roles: ["warden", "admin"],
  },
];

const WORKFLOW_PRIORITY_BY_ROLE: Record<AppRole, string[]> = {
  student: ["complaints", "leave-pass", "fees", "mess-menu"],
  staffs: ["complaints", "visitors", "attendance", "staff-panel"],
  warden: ["complaints", "room-allocation", "leave-pass", "fees"],
  admin: ["complaints", "room-allocation", "staff-panel", "analytics"],
};

const HOMEPAGE_BOARD_ORDER: ReadonlyArray<string> = [
  "complaints",
  "room-allocation",
  "visitors",
  "attendance",
  "fees",
  "notices",
  "laundry",
  "mess-menu",
  "inventory",
  "leave-pass",
  "staff-panel",
  "analytics",
];

export function getHomepageModulesForRole(role: AppRole): HomepageModule[] {
  return MODULES.filter((moduleItem) => moduleItem.roles.includes(role));
}

export function getWorkflowModulesForRole(role: AppRole): HomepageModule[] {
  const allowed = getHomepageModulesForRole(role);
  const priority = WORKFLOW_PRIORITY_BY_ROLE[role];

  const prioritized = priority
    .map((id) => allowed.find((moduleItem) => moduleItem.id === id))
    .filter((moduleItem): moduleItem is HomepageModule => Boolean(moduleItem));

  if (prioritized.length >= 4) {
    return prioritized.slice(0, 4);
  }

  return allowed.slice(0, 4);
}

export function getHomepageModuleById(moduleId: string): HomepageModule | null {
  return MODULES.find((moduleItem) => moduleItem.id === moduleId) ?? null;
}

export function getHomepageBoardModules(): HomepageModule[] {
  return HOMEPAGE_BOARD_ORDER
    .map((moduleId) => getHomepageModuleById(moduleId))
    .filter((moduleItem): moduleItem is HomepageModule => Boolean(moduleItem));
}

export function getHomepageBoardRows(cardsPerRow = 4, rowCount = 3): HomepageModule[][] {
  const modules = getHomepageBoardModules().slice(0, cardsPerRow * rowCount);
  const rows: HomepageModule[][] = [];

  for (let index = 0; index < modules.length; index += cardsPerRow) {
    rows.push(modules.slice(index, index + cardsPerRow));
  }

  return rows;
}

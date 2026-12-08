import { FC } from "react";
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Search,
  Settings,
  Users,
  LogOut,
} from "lucide-react";
import { clsx } from "clsx";

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "working", label: "Working Panel", icon: Wrench },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "search", label: "Search", icon: Search },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "users", label: "Users", icon: Users },
];

export const Sidebar: FC<SidebarProps> = ({ activeView, onViewChange }) => {
  return (
    <aside className="sidebar">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={clsx("nav-btn", isActive && "active")}
            onClick={() => onViewChange(item.id)}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
      {/* Logout button - always at bottom */}
      <button
        type="button"
        className="nav-btn"
        onClick={() => {
          // Trigger logout via window event
          window.dispatchEvent(new CustomEvent("dharam-kaanta-logout"));
        }}
      >
        <LogOut className="w-5 h-5 flex-shrink-0" />
        <span>Logout</span>
      </button>
    </aside>
  );
};

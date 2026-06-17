import {
  HammerIcon,
  LightbulbIcon,
  PauseIcon,
  RocketIcon,
  type LucideIcon,
} from "lucide-react";

import type { ProjectStatus } from "@/lib/types";

type BadgeVariant = "default" | "secondary" | "outline" | "ghost";

type StatusMeta = {
  label: string;
  variant: BadgeVariant;
  icon: LucideIcon;
};

export const STATUS_META: Record<ProjectStatus, StatusMeta> = {
  idea: { label: "Ideia", variant: "outline", icon: LightbulbIcon },
  building: { label: "Construindo", variant: "default", icon: HammerIcon },
  shipped: { label: "No ar", variant: "secondary", icon: RocketIcon },
  paused: { label: "Pausado", variant: "ghost", icon: PauseIcon },
};

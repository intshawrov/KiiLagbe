import {
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  Lamp,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sofa,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  electronics: Cpu,
  furniture: Sofa,
  vehicles: Car,
  books: BookOpen,
  fashion: Shirt,
  "home-appliances": WashingMachine,
  "sports-fitness": Dumbbell,
  "mobile-phones": Smartphone,
  computers: Cpu,
};

export function categoryIcon(nameOrSlug?: string): LucideIcon {
  if (!nameOrSlug) return LayoutGrid;
  const key = nameOrSlug.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (MAP[key]) return MAP[key];
  if (key.includes("lamp") || key.includes("light")) return Lamp;
  return LayoutGrid;
}

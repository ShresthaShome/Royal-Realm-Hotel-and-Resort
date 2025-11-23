import * as Icons from "lucide-react";
import { LucideIcon } from "lucide-react";

export function getAmenityIcon(iconName: string): LucideIcon {
  const Icon = (Icons as unknown as Record<string, LucideIcon>)[iconName];

  return Icon || Icons.HelpCircle;
}

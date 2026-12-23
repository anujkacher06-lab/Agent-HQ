import {
  BarChart3,
  Code2,
  FileText,
  Mail,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Search,
  FileText,
  Share2,
  Sparkles,
  BarChart3,
  ShoppingBag,
  Code2,
  Mail,
};

export function RoomIcon({
  name,
  className = 'h-3.5 w-3.5',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon className={className} style={style} />;
}

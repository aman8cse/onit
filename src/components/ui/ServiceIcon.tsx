import React from 'react';
import {
  Camera,
  Droplets,
  Flame,
  Hammer,
  LockKeyhole,
  Truck,
  Waves,
  Wind,
  Wrench,
  Zap,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Zap,
  Droplets,
  Hammer,
  Waves,
  Flame,
  Wind,
  Camera,
  LockKeyhole,
  Truck,
  Wrench,
};

export function ServiceIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Wrench;
  return <Icon className={className} />;
}

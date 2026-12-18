import { cn, getAvatarGradient, getInitials } from '../../utils/cn';

interface AvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-14 w-14 text-lg',
};

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const gradient = getAvatarGradient(name);
  const initials = getInitials(name);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shrink-0 select-none ring-2 ring-white/80 dark:ring-slate-900/80 shadow-xs',
        gradient,
        sizeMap[size],
        className
      )}
    >
      {initials}
    </div>
  );
}

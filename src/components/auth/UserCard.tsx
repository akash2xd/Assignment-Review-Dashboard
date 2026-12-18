import { motion } from 'framer-motion';
import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import type { User } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

interface UserCardProps {
  user: User;
  onSelect: (userId: string) => void;
  index?: number;
}

export function UserCard({ user, onSelect, index = 0 }: UserCardProps) {
  const isAdmin = user.role === 'admin';

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(user.id)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      className="group w-full text-left rounded-2xl border border-subtle bg-surface p-4 shadow-card hover:shadow-card-hover hover:border-indigo-400/50 dark:hover:border-indigo-400/40 transition-all duration-200 cursor-pointer flex items-center gap-3.5"
    >
      <Avatar name={user.name} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm text-primary truncate">
            {user.name}
          </span>
          <Badge variant={isAdmin ? 'brand' : 'neutral'} className="text-[11px] py-0">
            {isAdmin ? (
              <>
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Professor
              </>
            ) : (
              <>
                <GraduationCap className="h-3 w-3" aria-hidden="true" />
                Student
              </>
            )}
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-muted truncate">
          {user.title ?? user.department}
        </p>
      </div>
      <ArrowRight
        className="h-4 w-4 text-muted group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0"
        aria-hidden="true"
      />
    </motion.button>
  );
}

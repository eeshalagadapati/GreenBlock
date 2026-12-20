import type { EcoUser } from "@shared/types/leaderboard";

interface UserAvatarProps {
  user: Pick<
    EcoUser,
    "username" | "initials" | "avatarGradient" | "profileImage" | "isCurrentUser"
  >;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  ringClassName?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-10 w-10 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg sm:h-20 sm:w-20 sm:text-xl",
  xl: "h-20 w-20 text-xl sm:h-24 sm:w-24 sm:text-2xl",
};

export function UserAvatar({
  user,
  size = "md",
  ringClassName = "ring-2 ring-white/80",
}: UserAvatarProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (user.profileImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.profileImage}
        alt={user.username}
        className={`${sizeClass} shrink-0 rounded-full object-cover shadow-md ${ringClassName}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${user.avatarGradient} font-bold tracking-tight text-white shadow-md ${sizeClass} ${ringClassName}`}
    >
      <span className="drop-shadow-xs">{user.initials}</span>
      <span
        className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-black/15 via-transparent to-white/25"
        aria-hidden="true"
      />
    </div>
  );
}

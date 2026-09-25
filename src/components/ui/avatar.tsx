import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, getInitials } from "@/lib/utils";

export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold uppercase",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-7 text-xs",
        md: "size-9 text-sm",
        lg: "size-11 text-base",
        xl: "size-14 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-green-100 text-green-700",
  "bg-orange-100 text-orange-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
  "bg-amber-100 text-amber-700",
  "bg-indigo-100 text-indigo-700",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export interface AvatarProps extends VariantProps<typeof avatarVariants> {
  src?: string;
  name?: string;
  fallback?: string;
  className?: string;
  alt?: string;
}

function Avatar({ src, name, fallback, size, className, alt }: AvatarProps) {
  const [imgError, setImgError] = React.useState(false);
  const initials = name ? getInitials(name) : (fallback ?? "?");
  const colorClass = name ? getAvatarColor(name) : "bg-muted text-muted-foreground";

  return (
    <div className={cn(avatarVariants({ size }), !src || imgError ? colorClass : "", className)}>
      {src && !imgError ? (
        <img
          src={src}
          alt={alt ?? name ?? "avatar"}
          className="size-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

export interface AvatarStackProps {
  avatars: AvatarProps[];
  max?: number;
  size?: AvatarProps["size"];
  className?: string;
}

function AvatarStack({ avatars, max = 4, size = "sm", className }: AvatarStackProps) {
  const visible = avatars.slice(0, max);
  const rest = avatars.length - max;
  return (
    <div className={cn("flex -space-x-2 rtl:space-x-reverse", className)}>
      {visible.map((av, i) => (
        <div key={i} className="ring-2 ring-background rounded-full">
          <Avatar {...av} size={size} />
        </div>
      ))}
      {rest > 0 && (
        <div className={cn(avatarVariants({ size }), "ring-2 ring-background bg-muted text-muted-foreground")}>
          +{rest}
        </div>
      )}
    </div>
  );
}

export { Avatar, AvatarStack };

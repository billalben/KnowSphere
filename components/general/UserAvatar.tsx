import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format/initials";

interface UserAvatarProps {
  name: string;
  image: string | null;
  size?: "sm" | "default" | "lg";
}

export function UserAvatar({ name, image, size = "sm" }: UserAvatarProps) {
  return (
    <Avatar size={size}>
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}

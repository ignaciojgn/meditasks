import { UserRound } from "lucide-react";
import { useAvatarUrl } from "../lib/avatars.js";

export default function Avatar({ user, size = "size-10", className = "" }) {
  const url = useAvatarUrl(user?.photoPath);
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-sky-100 text-brand ${size} ${className}`}>
      {url
        ? <img src={url} alt="" className="size-full object-cover" />
        : <UserRound className="size-3/5" strokeWidth={2.5} />}
    </span>
  );
}
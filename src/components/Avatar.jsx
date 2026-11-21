import { UserRound } from "lucide-react";

export default function Avatar({ user, size = "size-10", className = "" }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-sky-100 text-brand ${size} ${className}`}>
      {user?.photo
        ? <img src={user.photo} alt="" className="size-full object-cover" />
        : <UserRound className="size-3/5" strokeWidth={2.5} />}
    </span>
  );
}
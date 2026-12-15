import { CircleUserRound } from "lucide-react";
export function AccountLink({ email }) {
  const title = "Profile";
  return (
    <a
      className="accountLink"
      href="#Profile"
      aria-label={title}
      title={email ?? title}
    >
      <CircleUserRound size={18} aria-hidden="true" />
      <span>
        <strong>{title}</strong>

      </span>
    </a>
  );
}

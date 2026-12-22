import { ArrowDown, ArrowRight, ArrowUp, ChevronsUp } from "lucide-react";

export default function PriorityBadge({ priority }) {
  const PriorityIcon =
    priority === "Critical"
      ? ChevronsUp
      : priority === "High"
        ? ArrowUp
        : priority === "Medium"
          ? ArrowRight
          : ArrowDown;

  return (
    <span className={`priority-badge priority-${priority.toLowerCase()}`}>
      <PriorityIcon className="priority-icon" size={13} strokeWidth={2} aria-hidden="true" />
      {priority}
    </span>
  );
}

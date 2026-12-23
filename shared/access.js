// Service methods still check record ownership and scope each response.
const staff = ["admin", "editor", "finance"];
const roles = ["donor", "investor", ...staff];
const access = new Map();
for (const [allowed, paths] of [
  [
    roles,
    [
      "history",
      "profile",
      "preferences",
      "request",
      "place",
      "transition",
      "portal",
    ],
  ],
  [staff, ["dashboard"]],
  [["admin", "investor"], ["document"]],
  [["admin", "editor"], ["campaign"]],
  [
    ["admin", "finance"],
    ["allocation", "reconcile", "refund"],
  ],
  [["admin"], ["review", "lead-status", "access", "offer", "inventory"]],
])
  for (const path of paths) access.set(path, allowed);

export function allowed(user, path) {
  return !!user && !user.suspended && !!access.get(path)?.includes(user.role);
}

export type TeamRole = "owner" | "admin" | "editor" | "viewer";

export type TeamMemberStatus = "active" | "invited";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: TeamMemberStatus;
  avatarInitials: string;
  joinedAt: string;
}

import type { TeamMember } from "@/types";

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "member-1",
    name: "Abdullah Azam",
    email: "crazydou.pk@gmail.com",
    role: "owner",
    status: "active",
    avatarInitials: "AA",
    joinedAt: "2026-01-14T09:00:00Z",
  },
  {
    id: "member-2",
    name: "Sara Khan",
    email: "sara.khan@crazydou.com",
    role: "admin",
    status: "active",
    avatarInitials: "SK",
    joinedAt: "2026-02-20T09:00:00Z",
  },
  {
    id: "member-3",
    name: "Ahmed Raza",
    email: "ahmed.raza@crazydou.com",
    role: "editor",
    status: "active",
    avatarInitials: "AR",
    joinedAt: "2026-04-02T09:00:00Z",
  },
  {
    id: "member-4",
    name: "Mei Lin",
    email: "mei.lin@crazydou.com",
    role: "editor",
    status: "invited",
    avatarInitials: "ML",
    joinedAt: "2026-09-08T09:00:00Z",
  },
  {
    id: "member-5",
    name: "Client Reviewer",
    email: "reviewer@partner.com",
    role: "viewer",
    status: "active",
    avatarInitials: "CR",
    joinedAt: "2026-06-11T09:00:00Z",
  },
];

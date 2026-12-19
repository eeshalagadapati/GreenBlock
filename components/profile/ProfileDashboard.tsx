"use client";

import { useState } from "react";
import {
  COMMUNITY_CARDS,
  ENVIRONMENTAL_STATS,
  INITIAL_ACTIVITIES,
  INITIAL_BADGES,
  INITIAL_USER_PROFILE,
} from "@/data/profile-data";
import type { UserProfile } from "@/types/profile";
import { Achievements } from "@/components/profile/Achievements";
import { ActivityHistory } from "@/components/profile/ActivityHistory";
import { CommunityCorner } from "@/components/profile/CommunityCorner";
import { DashboardHeader } from "@/components/profile/DashboardHeader";
import { EnvironmentalImpact } from "@/components/profile/EnvironmentalImpact";
import { ProfileOverview } from "@/components/profile/ProfileOverview";
import { XPProgress } from "@/components/profile/XPProgress";

export function ProfileDashboard() {
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...updated,
    }));
  };

  return (
    <div className="space-y-6 rounded-3xl bg-[#F0FDF4]/85 p-4 text-[#14291D] sm:p-6">
      <DashboardHeader
        profile={profile}
        onEditProfileClick={() => setIsEditing(true)}
      />

      <ProfileOverview
        profile={profile}
        isEditing={isEditing}
        onOpenEdit={() => setIsEditing(true)}
        onCloseEdit={() => setIsEditing(false)}
        onSaveProfile={handleSaveProfile}
      />

      <EnvironmentalImpact stats={ENVIRONMENTAL_STATS} />

      <XPProgress xp={profile.xp} />

      <Achievements badges={INITIAL_BADGES} />

      <ActivityHistory activities={INITIAL_ACTIVITIES} />

      <CommunityCorner cards={COMMUNITY_CARDS} />
    </div>
  );
}

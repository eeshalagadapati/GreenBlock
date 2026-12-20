"use client";

import { useEffect, useRef, useState } from "react";
import {
  COMMUNITY_CARDS,
  INITIAL_BADGES,
  INITIAL_USER_PROFILE,
} from "@/data/profile-data";
import { createClient } from "@/utils/supabase/client";
import { Achievements } from "@/components/profile/Achievements";
import { CommunityCorner } from "@/components/profile/CommunityCorner";
import { XPProgress } from "@/components/profile/XPProgress";
import { SettingsModule } from "@/components/settings/SettingsModule";

interface FollowUser {
  id: string;
  full_name: string;
  username: string;
  avatar_url: string | null;
}

interface ReportFeedItem {
  id: string;
  user_id: string;
  issue_category: string;
  description: string;
  image_urls: string[];
  village: string;
  town: string;
  created_at: string;
  author_name: string;
  author_avatar: string | null;
  likes_count: number;
  liked?: boolean;
  comments?: { id: string; author_name: string; content: string }[];
}

export function ProfileDashboard() {
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState(INITIAL_USER_PROFILE.fullName);
  const [handle, setHandle] = useState("maya_patel");
  const [mobile, setMobile] = useState("+91 98765 43210");
  const [bio, setBio] = useState(INITIAL_USER_PROFILE.bio);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [followersList, setFollowersList] = useState<FollowUser[]>([]);
  const [followingList, setFollowingList] = useState<FollowUser[]>([]);
  const [reportFeed, setReportFeed] = useState<ReportFeedItem[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [followModal, setFollowModal] = useState<"followers" | "following" | null>(null);

  // Posts state
  const [posts, setPosts] = useState<
    {
      id: string;
      user_id: string;
      content: string;
      image_url: string | null;
      likes_count: number;
      created_at: string;
      liked?: boolean;
      comments?: { id: string; author_name: string; content: string }[];
    }[]
  >([]);
  const [postText, setPostText] = useState("");
  const [postImageFile, setPostImageFile] = useState<File | null>(null);
  const [postImagePreview, setPostImagePreview] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const postImageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      setUserId(data.user.id);

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      if (prof) {
        if (prof.full_name) setFullName(prof.full_name);
        if (prof.username) setHandle(prof.username);
        if (prof.mobile) setMobile(prof.mobile);
        if (prof.bio) setBio(prof.bio);
        if (prof.avatar_url) setAvatarUrl(prof.avatar_url);
        if (prof.cover_url) setCoverUrl(prof.cover_url);
      }

      const { data: postRows } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (postRows) {
        setPosts(postRows);
      }

      // Fetch following & followers
      const { data: followsData } = await supabase
        .from("user_follows")
        .select("follower_id, following_id");

      const followingIds = (followsData ?? [])
        .filter((f) => f.follower_id === data.user!.id)
        .map((f) => f.following_id);
      const followerIds = (followsData ?? [])
        .filter((f) => f.following_id === data.user!.id)
        .map((f) => f.follower_id);

      const { data: allProfiles } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url");

      const profileMap = new Map<string, FollowUser>();
      for (const p of (allProfiles ?? []) as FollowUser[]) {
        profileMap.set(p.id, p);
      }

      setFollowingList(
        followingIds
          .map((id) => profileMap.get(id))
          .filter((u): u is FollowUser => Boolean(u))
      );
      setFollowersList(
        followerIds
          .map((id) => profileMap.get(id))
          .filter((u): u is FollowUser => Boolean(u))
      );

      // Fetch following-based reports feed (own + followed users)
      const feedUserIds = [data.user.id, ...followingIds];
      const { data: reportRows } = await supabase
        .from("reports")
        .select(
          "id, user_id, issue_category, description, image_urls, village, town, created_at"
        )
        .in("user_id", feedUserIds)
        .order("created_at", { ascending: false });

      if (reportRows) {
        setReportFeed(
          reportRows.map((r) => {
            const author = profileMap.get(r.user_id);
            return {
              ...r,
              author_name: author?.full_name || fullName,
              author_avatar: author?.avatar_url || null,
              likes_count: 0,
            };
          })
        );
      }
    });
  }, []);

  const uploadImage = async (file: File, folder: string): Promise<string | null> => {
    if (!userId) return URL.createObjectURL(file);
    const supabase = createClient();
    const path = `${userId}/${folder}-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("report-images").upload(path, file);
    if (error) return URL.createObjectURL(file);
    const { data } = supabase.storage.from("report-images").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, "avatar");
    setAvatarUrl(url);
    if (userId && url) {
      const supabase = createClient();
      await supabase.from("profiles").upsert({ id: userId, avatar_url: url });
    }
    e.target.value = "";
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, "cover");
    setCoverUrl(url);
    if (userId && url) {
      const supabase = createClient();
      await supabase.from("profiles").upsert({ id: userId, cover_url: url });
    }
    e.target.value = "";
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userId) {
      const supabase = createClient();
      await supabase.from("profiles").upsert({
        id: userId,
        full_name: fullName,
        username: handle,
        mobile,
        bio,
        updated_at: new Date().toISOString(),
      });
    }
    setIsEditing(false);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim() && !postImageFile) return;
    setIsPosting(true);

    try {
      let imageUrl: string | null = null;
      if (postImageFile) {
        imageUrl = await uploadImage(postImageFile, "post");
      }

      if (userId) {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("posts")
          .insert({
            user_id: userId,
            content: postText.trim(),
            image_url: imageUrl,
          })
          .select("*")
          .single();

        if (!error && data) {
          setPosts((prev) => [data, ...prev]);
        }
      } else {
        setPosts((prev) => [
          {
            id: `local-${Date.now()}`,
            user_id: "local",
            content: postText.trim(),
            image_url: imageUrl,
            likes_count: 0,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setPostText("");
      setPostImageFile(null);
      setPostImagePreview(null);
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              liked: !p.liked,
              likes_count: p.liked ? Math.max(0, p.likes_count - 1) : p.likes_count + 1,
            }
          : p
      )
    );
  };

  const handleAddComment = (postId: string) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...(p.comments ?? []),
                { id: `c-${Date.now()}`, author_name: fullName, content: text },
              ],
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleDeletePost = async (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (userId) {
      const supabase = createClient();
      await supabase.from("posts").delete().eq("id", postId);
    }
  };

  const initials = fullName
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 text-[var(--gb-ink)]">
      {/* X-Style Profile Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-card)] shadow-sm">
        {/* Top-Right Settings Gear */}
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          aria-label="Open Settings"
          title="Settings"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#172B3A]/80 text-white backdrop-blur-md transition hover:bg-[#172B3A]"
        >
          ⚙️
        </button>

        {/* Cover / Banner Image */}
        <div className="group relative h-44 w-full bg-gradient-to-r from-[#172B3A] via-[#252B2A] to-[#A8B99A] sm:h-52">
          {coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt="Profile cover"
              className="h-full w-full object-cover"
            />
          )}
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
            className="hidden"
          />
          <div className="absolute bottom-3 right-3 flex gap-2 opacity-90 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="rounded-full bg-[#172B3A]/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-[#172B3A]"
            >
              📷 {coverUrl ? "Change Cover" : "Add Cover"}
            </button>
            {coverUrl && (
              <button
                type="button"
                onClick={() => setCoverUrl(null)}
                className="rounded-full bg-rose-600/90 px-3 py-1.5 text-[11px] font-semibold text-white"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Avatar Overlapping Bottom-Left + Edit Button */}
        <div className="px-5 pb-6 sm:px-7">
          <div className="relative -mt-14 flex items-end justify-between">
            <div className="relative">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--gb-card)] bg-[#172B3A] text-2xl font-bold text-[#D2ED72] shadow-md">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Change profile picture"
                className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--gb-card)] bg-[#172B3A] text-xs text-white shadow"
              >
                📷
              </button>
            </div>

            <div className="flex gap-2">
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  className="rounded-full border border-[var(--gb-border)] px-3 py-1.5 text-xs font-semibold text-rose-600"
                >
                  Remove Photo
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="rounded-full border border-[var(--gb-border)] bg-[var(--gb-surface)] px-4 py-1.5 text-xs font-bold hover:bg-[#D2ED72]/40"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Left-Aligned Profile Info */}
          <div className="mt-3 space-y-1.5 text-left">
            <h2 className="text-xl font-extrabold tracking-tight">{fullName}</h2>
            <p className="text-xs font-medium text-[var(--gb-muted)]">
              @{handle} • 📱 {mobile}
            </p>
            <p className="max-w-2xl pt-1 text-sm">{bio}</p>

            <div className="flex gap-5 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setFollowModal("followers")}
                className="hover:underline"
              >
                <strong className="font-extrabold">
                  {followersList.length}
                </strong>{" "}
                <span className="text-[var(--gb-muted)]">Followers</span>
              </button>
              <button
                type="button"
                onClick={() => setFollowModal("following")}
                className="hover:underline"
              >
                <strong className="font-extrabold">
                  {followingList.length}
                </strong>{" "}
                <span className="text-[var(--gb-muted)]">Following</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Following-Based Reported Issues Feed */}
      {reportFeed.length > 0 && (
        <section className="space-y-3 rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-card)] p-5 shadow-sm">
          <h3 className="text-base font-extrabold">
            Neighbourhood Issue Feed
          </h3>
          <div className="space-y-4">
            {reportFeed.map((rep) => (
              <article
                key={rep.id}
                className="space-y-2.5 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#172B3A] text-xs font-bold text-[#D2ED72]">
                      {rep.author_avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={rep.author_avatar}
                          alt={rep.author_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        rep.author_name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <span className="text-xs font-bold">{rep.author_name}</span>
                  </div>
                  <span className="text-[10px] text-[var(--gb-muted)]">
                    {new Date(rep.created_at).toLocaleDateString()}
                  </span>
                </div>

                {rep.image_urls?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={rep.image_urls[0]}
                    alt={rep.issue_category}
                    className="aspect-video w-full rounded-xl object-cover"
                  />
                )}

                <p className="text-xs font-semibold text-[var(--gb-ink)]">
                  📍 {[rep.village, rep.town].filter(Boolean).join(" · ") || "Local Area"}
                </p>

                <p className="line-clamp-1 text-xs text-[var(--gb-muted)]">
                  🗑️ {rep.issue_category} – {rep.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Create Post & Activity Feed */}
      <section className="space-y-4 rounded-3xl border border-[var(--gb-border)] bg-[var(--gb-card)] p-5 shadow-sm">
        <h3 className="text-base font-extrabold">Community Posts</h3>
        <form onSubmit={handleCreatePost} className="space-y-3">
          <textarea
            rows={3}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Share a cleanup, waste segregation tip, or neighbourhood win..."
            className="w-full rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-3.5 text-sm focus:outline-none"
          />
          {postImagePreview && (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={postImagePreview}
                alt="Post preview"
                className="max-h-48 rounded-2xl object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setPostImageFile(null);
                  setPostImagePreview(null);
                }}
                className="absolute right-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Remove
              </button>
            </div>
          )}
          <div className="flex items-center justify-between">
            <input
              ref={postImageInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setPostImageFile(f);
                  setPostImagePreview(URL.createObjectURL(f));
                }
                e.target.value = "";
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => postImageInputRef.current?.click()}
              className="rounded-full border border-[var(--gb-border)] px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--gb-surface)]"
            >
              🖼️ Add Image
            </button>
            <button
              type="submit"
              disabled={isPosting || (!postText.trim() && !postImageFile)}
              className="rounded-full bg-[#172B3A] px-5 py-2 text-xs font-bold text-[#D2ED72] disabled:opacity-40"
            >
              {isPosting ? "Posting..." : "Create Post"}
            </button>
          </div>
        </form>

        {posts.length === 0 ? (
          <div className="rounded-2xl bg-[var(--gb-surface)] p-6 text-center text-xs text-[var(--gb-muted)]">
            No posts yet. Share your first sustainability update above!
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {posts.map((post) => (
              <article
                key={post.id}
                className="space-y-2.5 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#172B3A] text-xs font-bold text-[#D2ED72]">
                      {initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold">
                        {fullName}{" "}
                        <span className="font-normal text-[var(--gb-muted)]">
                          @{handle}
                        </span>
                      </p>
                      <p className="text-[10px] text-[var(--gb-muted)]">
                        {new Date(post.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>

                <p className="text-sm">{post.content}</p>
                {post.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.image_url}
                    alt="Post attachment"
                    className="max-h-72 w-full rounded-2xl object-cover"
                  />
                )}

                <div className="flex items-center gap-4 pt-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => handleLike(post.id)}
                    className="hover:text-rose-600"
                  >
                    {post.liked ? "❤️" : "🤍"} {post.likes_count}
                  </button>
                  <span>💬 {(post.comments ?? []).length}</span>
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInputs[post.id] || ""}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({
                        ...prev,
                        [post.id]: e.target.value,
                      }))
                    }
                    placeholder="Write a comment..."
                    className="flex-1 rounded-full border border-[var(--gb-border)] bg-[var(--gb-card)] px-3 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(post.id)}
                    className="rounded-full bg-[#172B3A] px-3 py-1 text-[11px] font-bold text-white"
                  >
                    Reply
                  </button>
                </div>
                {(post.comments ?? []).map((c) => (
                  <p key={c.id} className="pl-2 text-xs text-[var(--gb-muted)]">
                    <strong className="text-[var(--gb-ink)]">
                      {c.author_name}:
                    </strong>{" "}
                    {c.content}
                  </p>
                ))}
              </article>
            ))}
          </div>
        )}
      </section>

      <XPProgress xp={INITIAL_USER_PROFILE.xp} />
      <Achievements badges={INITIAL_BADGES} />
      <CommunityCorner cards={COMMUNITY_CARDS} />

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md space-y-3 rounded-3xl bg-[var(--gb-card)] p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold">Edit Profile</h3>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="Username"
              className="w-full rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Mobile Number"
              className="w-full rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="About / Bio"
              className="w-full rounded-xl border border-[var(--gb-border)] bg-[var(--gb-surface)] p-3 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-full border border-[var(--gb-border)] px-4 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#172B3A] px-5 py-1.5 text-xs font-bold text-[#D2ED72]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Followers / Following Modal */}
      {followModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-3 rounded-3xl bg-[var(--gb-card)] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold capitalize">
                {followModal}
              </h3>
              <button
                type="button"
                onClick={() => setFollowModal(null)}
                className="text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2">
              {(followModal === "followers" ? followersList : followingList)
                .length === 0 ? (
                <p className="text-xs text-[var(--gb-muted)]">
                  No {followModal} yet.
                </p>
              ) : (
                (followModal === "followers"
                  ? followersList
                  : followingList
                ).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-xl bg-[var(--gb-surface)] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold">
                      {u.full_name} (@{u.username})
                    </span>
                    {followModal === "following" && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!userId) return;
                          const supabase = createClient();
                          await supabase
                            .from("user_follows")
                            .delete()
                            .eq("follower_id", userId)
                            .eq("following_id", u.id);
                          setFollowingList((prev) =>
                            prev.filter((item) => item.id !== u.id)
                          );
                          setReportFeed((prev) =>
                            prev.filter((r) => r.user_id !== u.id)
                          );
                        }}
                        className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700"
                      >
                        Unfollow
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal from Profile Top-Right */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[var(--gb-surface)] p-6 shadow-2xl">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-full bg-[var(--gb-card)] px-3 py-1 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>
            <SettingsModule />
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

interface ProfileSummaryProps {
  avatarUrl: string;
  username: string;
  summaryText: string;
}

/**
 * One-row profile summary: avatar | username | summary text
 * Separated by a subtle divider below.
 */
export function ProfileSummary({ avatarUrl, username, summaryText }: ProfileSummaryProps) {
  return (
    <div className="flex items-start gap-3 border-b py-4" style={{ borderColor: "var(--border)" }}>
      {/* Avatar */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatarUrl}
        alt={`${username} avatar`}
        width={40}
        height={40}
        className="shrink-0 rounded-full ring-1 ring-zinc-700"
      />

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm leading-tight font-medium" style={{ color: "var(--text-primary)" }}>
          {username}
        </p>
        <p className="mt-0.5 text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>
          {summaryText}
        </p>
      </div>
    </div>
  );
}

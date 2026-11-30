"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function LandingPageCTA({
  guestLabel,
  className,
}) {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <span className={className}>
        Loading...
      </span>
    );
  }

  const isAuthenticated = status === "authenticated";

  return (
    <Link
      href={isAuthenticated ? "/dashboard" : "/sign-up"}
      className={className}
    >
      {isAuthenticated ? "Go to Dashboard" : guestLabel}
    </Link>
  );
}
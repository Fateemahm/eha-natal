"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navigationLinks = [
  { label: "Users", href: "/admin" },
  { label: "Location", href: "/admin/location" },
  { label: "Appointments", href: "/appointments" },
  { label: "Facilities", href: "/appointments/facilities" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-[#E8DFEA] bg-white p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
      <Link
        href="/admin"
        className="mb-6 block text-xl font-bold tracking-tight text-[#684477] lg:mb-10"
      >
        eha<span className="text-[#E69A86]">-</span>natal
        <span className="ml-2 text-sm font-medium text-gray-500">Admin</span>
      </Link>

      <nav aria-label="Admin navigation">
        <ul className="flex gap-2 overflow-x-auto lg:flex-col">
          {navigationLinks.map(({ label, href }) => {
            const isActive =
              pathname === href ||
              (href !== "/admin" && pathname.startsWith(`${href}/`));

            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#F5EDF7] text-[#684477]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-[#684477]"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4 flex gap-2 border-t border-[#E8DFEA] pt-4 lg:mt-10 lg:flex-col">
        <Link
          href="/"
          className="rounded-lg px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-[#684477]"
        >
          View website
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="rounded-lg px-4 py-3 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-[#684477]"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}

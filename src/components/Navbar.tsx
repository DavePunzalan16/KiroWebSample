"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLinkItem } from "@/types";
import { cn } from "@/lib/utils";

function NavLink({ href, label, active }: NavLinkItem & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "text-gray-600 hover:text-blue-600 transition-colors font-medium rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        active && "text-blue-600"
      )}
    >
      {label}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const links: NavLinkItem[] = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <nav aria-label="Main navigation" className="flex items-center justify-between px-6 py-4 bg-white shadow-sm border-b border-gray-100">
      <Link
        href="/"
        className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        KiroWebSample
      </Link>
      <ul className="flex items-center gap-6 list-none m-0 p-0">
        {links.map((link) => (
          <li key={link.href}>
            <NavLink {...link} active={link.href === pathname} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

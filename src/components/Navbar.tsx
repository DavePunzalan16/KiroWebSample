import Link from "next/link";

interface NavLinkProps {
  href: string;
  label: string;
}

function NavLink({ href, label }: NavLinkProps) {
  return (
    <Link href={href} className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
      {label}
    </Link>
  );
}

export default function Navbar() {
  const links: NavLinkProps[] = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-sm border-b border-gray-100">
      <Link href="/" className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
        KiroWebSample
      </Link>
      <ul className="flex items-center gap-6 list-none m-0 p-0">
        {links.map((link) => (
          <li key={link.href}>
            <NavLink href={link.href} label={link.label} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

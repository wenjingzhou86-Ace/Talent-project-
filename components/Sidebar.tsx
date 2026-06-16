import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "9-Box Dashboard" },
  { href: "/grid", label: "9-Box Grid" },
  { href: "/calibration", label: "Calibration Room" },
  { href: "/employee/1", label: "Employee Profile" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h1>Talent Review</h1>
      <nav>
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="nav-link">
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

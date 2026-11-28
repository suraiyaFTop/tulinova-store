import Link from 'next/link';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/react-tasks', label: 'React Tasks' },
  { href: '/register', label: 'Register' },
];

export default function Navbar() {
  return (
    <nav className="bg-black text-white p-4 flex flex-wrap justify-between items-center gap-4">
      <Link href="/" className="text-xl font-bold">
        CampusConnect
      </Link>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
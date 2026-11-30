import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/react-tasks', label: 'React Tasks' },
  { href: '/register', label: 'Register' },
  { href: '/login', label: 'Login' },
];

export default function Navbar() {
  return (
    <nav className="bg-black text-white border-b border-gray-800 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
      <Link href="/" className="text-xl font-bold tracking-tight">
        CampusConnect
      </Link>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="hover:underline text-sm sm:text-base">
            {link.label}
          </Link>
        ))}
        <ThemeToggle />
      </div>
    </nav>
  );
}
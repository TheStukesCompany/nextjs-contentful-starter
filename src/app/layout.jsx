import Link from 'next/link';
import '../../styles/globals.css';

export default async function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="bg-gray-800 text-white">
          <nav className="container mx-auto px-4 py-2 flex justify-between items-center">
            <Link href="/" className="text-xl font-bold">
              Movie Translator
            </Link>
            <ul className="flex space-x-4">
              <li>
                <Link href="/" className="hover:text-gray-300">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/translate" className="hover:text-gray-300">
                  Translate
                </Link>
              </li>
            </ul>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

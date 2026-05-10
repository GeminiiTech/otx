import { Link } from 'react-router-dom';
import { AtSign, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h4 className="text-lg sm:text-xl font-extrabold tracking-tight uppercase">Get In Touch</h4>
          <ul className="mt-4 space-y-2 text-sm text-gray-600">
            <li className="flex items-center justify-center gap-2">
              <Phone className="h-4 w-4" /> +234-907-827-8321
            </li>
            <li className="flex items-center justify-center gap-2">
              <Mail className="h-4 w-4" /> hello@otxstore.com
            </li>
            <li className="flex items-center justify-center gap-2">
              <AtSign className="h-4 w-4" /> otx_official
            </li>
          </ul>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>Copyright {new Date().getFullYear()} © otxstore.com — All Rights Reserved.</p>
          <div className="flex gap-5">
            <Link to="/about" className="hover:text-brand-ink transition-colors">About</Link>
            <Link to="/shop" className="hover:text-brand-ink transition-colors">Collections</Link>
            <Link to="/contact" className="hover:text-brand-ink transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

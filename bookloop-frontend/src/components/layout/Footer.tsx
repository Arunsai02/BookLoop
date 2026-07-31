import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

const Footer = () => (
  <footer className="bg-white dark:bg-neutral-900 border-t border-gray-100 dark:border-neutral-800 mt-16">
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-2 font-serif font-bold text-primary mb-2">
          <BookOpen className="h-5 w-5" /> BookLoop
        </div>
        <p className="text-sm text-gray-500">Give every book its next reader.</p>
      </div>

      <div>
        <h5 className="text-sm font-medium mb-3">Company</h5>
        <ul className="space-y-2 text-sm text-gray-500">
          <li><Link to="/about">About</Link></li>
          <li><Link to="/contact">Contact</Link></li>
        </ul>
      </div>

      <div>
        <h5 className="text-sm font-medium mb-3">Legal</h5>
        <ul className="space-y-2 text-sm text-gray-500">
          <li><Link to="/terms">Terms</Link></li>
          <li><Link to="/privacy">Privacy</Link></li>
        </ul>
      </div>

      <div>
        <h5 className="text-sm font-medium mb-3">Explore</h5>
        <ul className="space-y-2 text-sm text-gray-500">
          <li><Link to="/search">Browse Books</Link></li>
          <li><Link to="/listings/new">List a Book</Link></li>
        </ul>
      </div>
    </div>
    <div className="text-center text-xs text-gray-400 py-4 border-t border-gray-100 dark:border-neutral-800">
      © {new Date().getFullYear()} BookLoop. Built as a portfolio project.
    </div>
  </footer>
);

export default Footer;

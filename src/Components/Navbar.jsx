import React from 'react'

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-neutral-900/90 backdrop-blur-md z-50 border-b border-amber-900/30">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between text-amber-50">
          
          {/* Logo */}
          <div className="text-2xl font-bold tracking-tight text-amber-400">
            Oyabun
          </div>
          
          {/* Menu */}
          <div className="hidden md:flex items-center gap-8">
            <button className="text-sm hover:text-amber-300 transition-colors">
              Showcase
            </button>
            <button className="text-sm hover:text-amber-300 transition-colors">
              POS
            </button>
            <button className="text-sm hover:text-amber-300 transition-colors">
              Images
            </button>
            <button className="text-sm hover:text-amber-300 transition-colors">
              Contact
            </button>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 text-sm text-amber-200">
            <span>📍</span>
            <span>Indonesia</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
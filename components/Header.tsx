import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full py-4 border-b border-gray-800 bg-[#0f1115]/95 backdrop-blur-xl sticky top-0 z-50 print:hidden shadow-md">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 items-center gap-4">
        
        {/* Right Side: Tool Name */}
        <div className="flex flex-col items-start justify-center text-right order-2 md:order-1">
          <h1 className="text-2xl font-black text-white tracking-wide">
            <span className="text-brand-500">Eslam Eldeep</span>
          </h1>
          <span className="text-lg font-bold text-gray-300 tracking-wider">
             Script Builder 🎬
          </span>
        </div>

        {/* Center: Glowing Contact Button */}
        <div className="flex flex-col items-center justify-center order-1 md:order-2 w-full">
          <a 
            href="https://www.facebook.com/deepo99" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center"
          >
            {/* The Glowing Button */}
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-brand-400 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
              <button className="relative bg-gray-900 ring-1 ring-gray-900/5 text-white px-6 py-2 rounded-lg leading-none flex items-center gap-2">
                <span className="font-bold text-sm md:text-base">للتواصل مع صاحب الاداه اضغط هنا</span>
                <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            </div>
            
            {/* Name Below Button */}
            <span className="mt-2 text-brand-500 font-black tracking-[0.2em] text-xs md:text-sm uppercase drop-shadow-sm">
              ESLAM TAHER ELDEEP
            </span>
          </a>
        </div>

        {/* Left Side: Empty or Logo Placeholder (Hidden on small screens to maintain layout) */}
        <div className="hidden md:flex justify-end order-3">
             {/* Optional: Add Logo here later if needed */}
             <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-600 opacity-20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
             </div>
        </div>

      </div>
    </header>
  );
};

export default Header;
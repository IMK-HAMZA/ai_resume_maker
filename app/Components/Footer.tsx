import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-white/80 backdrop-blur-md border-t border-slate-200/60 pt-12 pb-8 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* BRAND SECTION */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black tracking-tighter text-slate-800">
              AI Resume <span className="text-blue-600">Analyzer </span> & Maker
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-[280px]">
              Empowering professionals with AI-driven career tools to land roles at the world's leading technology companies.
            </p>
          </div>

          {/* STATUS & SECURITY */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trust & Security</h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 group">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </div>
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-tight">
                  All Systems Operational
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors cursor-default">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Security Partner: <span className="text-blue-600">X Solutions LTD</span>
                </span>
              </div>
            </div>
          </div>

          {/* CREDITS SECTION */}
          <div className="flex flex-col gap-4 md:items-end">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Engineering</h3>
            <p className="text-xs font-medium text-slate-600">
              Designed & Developed by
            </p>
            <a 
              href="https://hamzabaig.wuaze.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-all border-b-2 border-blue-100 hover:border-blue-600 pb-0.5"
            >
              Muhammad Hamza
            </a>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            © {currentYear} X Solutions LTD. All Rights Reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">Privacy</a>
            <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">Terms</a>
            <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">Help</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
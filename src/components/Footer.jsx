import React from 'react';
import { ShieldCheck, MapPin, Phone, Mail, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#32152D] text-[#F5E8CF] border-t border-[#641B45] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Campus info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#641B45] border border-[#E6BD48]/40 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#E6BD48]" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold text-white tracking-tight">
                  UniSolve
                </span>
                <span className="text-[10px] ml-2 font-bold px-1.5 py-0.5 rounded bg-[#E6BD48]/20 text-[#E6BD48]">
                  CUSAT
                </span>
              </div>
            </div>
            <p className="text-sm text-[#F5E8CF]/80 max-w-md leading-relaxed">
              Official campus issue reporting, tracking, and governance resolution platform for Cochin University of Science and Technology (CUSAT). Empowering students and campus administrators to maintain excellence and safety across departments.
            </p>
            <div className="flex items-center gap-4 text-xs text-[#E6BD48]">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#C96735]" /> South Kalamassery, Kochi - 682022
              </span>
            </div>
          </div>

          {/* Rapid Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-wider text-[#E6BD48]">
              Campus Resources
            </h4>
            <ul className="space-y-2 text-sm text-[#F5E8CF]/80">
              <li>
                <a
                  href="https://cusat.ac.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white flex items-center gap-1 transition-colors"
                >
                  CUSAT Official Portal <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Engineering & Maintenance Cell
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Hostel Administration Council
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Sanitation & Health Inspection
                </span>
              </li>
            </ul>
          </div>

          {/* Campus Helpline */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-wider text-[#E6BD48]">
              Campus Helpline & Security
            </h4>
            <div className="space-y-2 text-sm text-[#F5E8CF]/80">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C96735]" />
                <span>Security Control: 0484-2575396</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C96735]" />
                <span>support@cusat.ac.in</span>
              </p>
              <p className="text-xs text-[#F5E8CF]/60 pt-2">
                For emergency campus safety concerns, contact the main security outpost immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#641B45]/50 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F5E8CF]/60 gap-4">
          <p>© {new Date().getFullYear()} UniSolve — Cochin University of Science and Technology. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Production Version 1.0</span>
            <span>•</span>
            <span>PostgreSQL & Supabase Connected</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

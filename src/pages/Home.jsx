import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  ShieldCheck,
  AlertCircle,
  FileCheck2,
  Clock,
  ArrowRight,
  Sparkles,
  Building,
  CheckCircle,
  Users,
  Search,
} from 'lucide-react';

export default function Home() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    inProgress: 0,
    departments: 0,
  });

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const loadLiveStats = async () => {
      try {
        const [
          { count: totalCount },
          { count: resolvedCount },
          { count: inProgressCount },
          { count: deptCount },
        ] = await Promise.all([
          supabase.from('issues').select('*', { count: 'exact', head: true }),
          supabase.from('issues').select('*', { count: 'exact', head: true }).eq('status', 'resolved'),
          supabase.from('issues').select('*', { count: 'exact', head: true }).in('status', ['assigned', 'in_progress', 'under_review']),
          supabase.from('departments').select('*', { count: 'exact', head: true }),
        ]);

        setStats({
          total: totalCount ?? 0,
          resolved: resolvedCount ?? 0,
          inProgress: inProgressCount ?? 0,
          departments: deptCount ?? 7,
        });
      } catch (err) {
        console.error('Error loading stats:', err);
      }
    };

    loadLiveStats();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Hero Section with Wine & Burgundy Warm Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#48152F] via-[#641B45] to-[#32152D] text-[#F5E8CF] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b-4 border-[#E6BD48]">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#E6BD48]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#C96735]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#32152D]/80 border border-[#E6BD48]/30 text-xs font-semibold text-[#E6BD48] shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#E6BD48]" />
                Official CUSAT Campus Issue Resolution Platform
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.15]">
                Empowering CUSAT. <br />
                <span className="text-[#E6BD48]">Report. Track. Resolve.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#F5E8CF]/90 max-w-xl font-normal leading-relaxed">
                UniSolve connects students directly with campus departments, university estate officers, and engineering teams to systematically address infrastructure, hostel, sanitation, electrical, and security concerns.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {user ? (
                  isAdmin ? (
                    <Link
                      to="/admin"
                      className="px-6 py-3.5 rounded-2xl bg-[#E6BD48] text-[#48152F] font-bold text-sm sm:text-base hover:bg-[#d2a62e] transition-all shadow-gold flex items-center gap-2"
                    >
                      Open Administrator Console
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/submit"
                        className="px-6 py-3.5 rounded-2xl bg-[#C96735] text-white font-bold text-sm sm:text-base hover:bg-[#b0572a] transition-all shadow-lg flex items-center gap-2"
                      >
                        Submit Campus Issue
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to="/dashboard"
                        className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm sm:text-base transition-all"
                      >
                        View My Dashboard
                      </Link>
                    </>
                  )
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="px-6 py-3.5 rounded-2xl bg-[#E6BD48] text-[#48152F] font-bold text-sm sm:text-base hover:bg-[#d2a62e] transition-all shadow-gold flex items-center gap-2"
                    >
                      Student Registration
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm sm:text-base transition-all"
                    >
                      Campus Login
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Quick Live Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#32152D]/90 border border-[#E6BD48]/30 shadow-2xl backdrop-blur-md space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#641B45] flex items-center justify-center text-[#E6BD48]">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-white text-sm">CUSAT Campus Portal</h2>
                      <p className="text-xs text-[#E6BD48]">Live Resolution Metrics</p>
                    </div>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#48152F]/70 border border-white/10">
                    <p className="text-xs text-[#F5E8CF]/70 font-medium">Total Reports</p>
                    <p className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
                      {stats.total}
                    </p>
                    <span className="text-[10px] text-[#E6BD48] mt-1 inline-block">Registered in system</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#48152F]/70 border border-white/10">
                    <p className="text-xs text-[#F5E8CF]/70 font-medium">Resolved Cases</p>
                    <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-400 mt-1">
                      {stats.resolved}
                    </p>
                    <span className="text-[10px] text-emerald-300 mt-1 inline-block">Verified resolved</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#48152F]/70 border border-white/10">
                    <p className="text-xs text-[#F5E8CF]/70 font-medium">In Resolution</p>
                    <p className="text-2xl sm:text-3xl font-serif font-bold text-[#E6BD48] mt-1">
                      {stats.inProgress}
                    </p>
                    <span className="text-[10px] text-[#F5E8CF]/60 mt-1 inline-block">Actively addressed</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#48152F]/70 border border-white/10">
                    <p className="text-xs text-[#F5E8CF]/70 font-medium">Departments</p>
                    <p className="text-2xl sm:text-3xl font-serif font-bold text-[#C96735] mt-1">
                      {stats.departments || 7}
                    </p>
                    <span className="text-[10px] text-[#F5E8CF]/60 mt-1 inline-block">Coordinated cells</span>
                  </div>
                </div>

                <div className="pt-2 text-xs text-[#F5E8CF]/70 text-center border-t border-white/10">
                  Direct audit trail with real-time updates and notifications for students.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How UniSolve Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C96735] px-3 py-1 rounded-full bg-[#C96735]/10 border border-[#C96735]/20">
            System Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#48152F]">
            Transparent Campus Governance
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">
            Every concern reported receives an official tracking reference and moves through an accountable administrative pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-4 hover:shadow-warm-lg transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#48152F] text-[#E6BD48] flex items-center justify-center font-bold text-lg">
              01
            </div>
            <h3 className="font-semibold text-lg text-[#32152D]">Issue Submission</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Student files an issue with title, category, specific campus location, details, and optional photo evidence.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-4 hover:shadow-warm-lg transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#641B45] text-[#E6BD48] flex items-center justify-center font-bold text-lg">
              02
            </div>
            <h3 className="font-semibold text-lg text-[#32152D]">Admin Review</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              University administrators review reports, verify campus priority, and assign them to the relevant department cell.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-4 hover:shadow-warm-lg transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#C96735] text-white flex items-center justify-center font-bold text-lg">
              03
            </div>
            <h3 className="font-semibold text-lg text-[#32152D]">Ground Resolution</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Department teams carry out physical inspections, electrical repairs, sanitation cleaning, or security actions.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-4 hover:shadow-warm-lg transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#454516] text-[#E6BD48] flex items-center justify-center font-bold text-lg">
              04
            </div>
            <h3 className="font-semibold text-lg text-[#32152D]">Verification & Close</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Administrator adds completion remarks, notifies the student, and closes the report with a transparent audit log.
            </p>
          </div>
        </div>
      </section>

      {/* Campus Departments Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#FAF5EC] to-[#F5E8CF] border border-[#E8DCC4] p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#68612B]">
                Coordinated Departments
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#48152F]">
                Serving All CUSAT Faculties & Facilities
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                From School of Engineering to Lakeside Campus, Central Library, and University Hostels, issues are routed to specialized engineering and management cells.
              </p>
              <div className="pt-2">
                <Link
                  to={user ? '/submit' : '/register'}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#48152F] text-white font-semibold text-sm hover:bg-[#641B45] transition-colors"
                >
                  Report an Issue Today <ArrowRight className="w-4 h-4 text-[#E6BD48]" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: 'Engineering & Maintenance', desc: 'Civil repairs, pathways, classroom desks, roofing & plumbing.' },
                { name: 'Electrical & Power Supply', desc: 'Substation supply, classroom power points, streetlights & backups.' },
                { name: 'Hostel Administration', desc: 'Hostel rooms, dining mess amenities, water coolers & geysers.' },
                { name: 'Sanitation & Waste', desc: 'Washroom hygiene, waste segregation, lawn care & drainage.' },
                { name: 'IT & Network Services', desc: 'Campus WiFi access points, lab systems & server connectivity.' },
                { name: 'Campus Security', desc: 'Main gates, night safety patrols, surveillance & parking regulation.' },
              ].map((dept, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border border-[#E8DCC4] shadow-sm space-y-1 hover:border-[#C96735]/40 transition-colors"
                >
                  <p className="font-semibold text-sm text-[#48152F]">{dept.name}</p>
                  <p className="text-xs text-gray-500 leading-snug">{dept.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

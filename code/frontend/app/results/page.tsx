"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Calendar, IndianRupee, Users, Plane, Clock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function parseItinerary(plan: string) {
  const sections = plan.split(/\*\*Day \d+:\*\*/g).filter(Boolean);
  const days = [];
  
  for (let i = 1; i < sections.length; i++) {
    const dayContent = sections[i].trim();
    days.push({
      day: i,
      content: dayContent
    });
  }
  
  return days;
}

export default function Results() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const plan = searchParams.get('plan');
  const source = searchParams.get('source');
  const destination = searchParams.get('destination');
  const budget = searchParams.get('budget');
  const days = searchParams.get('days');
  const travelers = searchParams.get('travelers');

  const daysList = parseItinerary(plan || '');
  const costSection = plan?.split('**💰 Cost Breakdown:**')[1] || '';

  if (!plan) {
    return (
      <div className="min-h-screen bg-zinc-50 text-slate-800 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">No itinerary found</h1>
          <button 
            onClick={() => router.push('/')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-lg transition-colors text-white"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-slate-800 p-4 md:p-10 relative overflow-hidden">
      {/* Travel Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
          <defs>
            <pattern id="flight-path" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M0 10 Q10 5 20 10" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" fill="none"/>
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#flight-path)"/>
        </svg>
      </div>
      
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Planning
          </button>
          
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 mb-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                <Plane className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-800">Your Travel Journey</h1>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span className="text-slate-600">{source} → {destination}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-500" />
                <span className="text-slate-600">{days} days</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-green-500" />
                <span className="text-slate-600">₹{Number(budget).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                <span className="text-slate-600">{travelers} travelers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline View */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">Travel Milestones</h2>
          
          <div className="relative">
            {/* Vertical Timeline Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-purple-500"></div>
            
            {daysList.map((day, index) => (
              <div key={day.day} className="relative flex items-start mb-8 last:mb-0">
                {/* Timeline Marker */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-sm">{day.day}</span>
                  </div>
                  {/* Connector Line */}
                  <div className="absolute top-6 left-12 w-8 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                </div>
                
                {/* Day Content Card */}
                <div className="ml-8 flex-1 bg-gradient-to-br from-blue-50 to-purple-50 border border-zinc-200 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <h3 className="text-lg font-semibold text-slate-800">Day {day.day}</h3>
                  </div>
                  <ReactMarkdown 
                    className="prose prose-slate max-w-none text-slate-700"
                    components={{
                      p: ({children}) => <p className="mb-2 last:mb-0">{children}</p>,
                      strong: ({children}) => <strong className="text-slate-800 font-semibold">{children}</strong>,
                      li: ({children}) => <li className="text-slate-700 mb-1">{children}</li>
                    }}
                  >
                    {day.content}
                  </ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Breakdown */}
        {costSection && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Cost Breakdown</h2>
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              className="prose prose-slate max-w-none"
              components={{
                table: ({children}) => (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg overflow-hidden">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({children}) => (
                  <thead className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">{children}</thead>
                ),
                th: ({children}) => (
                  <th className="px-6 py-4 text-left font-semibold">{children}</th>
                ),
                td: ({children}) => (
                  <td className="px-6 py-4 text-slate-700 border-b border-zinc-200">{children}</td>
                ),
                tr: ({children}) => (
                  <tr className="hover:bg-white/50 transition-colors">{children}</tr>
                )
              }}
            >
              {'**💰 Cost Breakdown:**' + costSection}
            </ReactMarkdown>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={() => router.push('/')}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors shadow-lg"
          >
            Plan Another Trip
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-white border border-zinc-200 hover:bg-zinc-50 text-slate-600 hover:text-slate-800 rounded-xl transition-colors font-semibold shadow-sm"
          >
            Print Itinerary
          </button>
        </div>
      </div>
    </div>
  );
}
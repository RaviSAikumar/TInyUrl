import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getLinkStats } from "../api/api";

export default function StatsPage() {
  const { code } = useParams();
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const baseUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchStats = async () => {
      const data = await getLinkStats(code);
      setLink(data);
      setLoading(false);
    };
    fetchStats();
  }, [code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading stats…</p>
      </div>
    );
  }

  if (link?.error || !link) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-6 py-5 max-w-md w-full text-center">
          <p className="text-sm text-red-600 mb-3">
            {link?.error || "Link not found."}
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-[#0A84FF] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0060df] transition"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-gray-900">
      <header className="border-b border-gray-200 bg-white/70 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-2xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
              T
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">TinyLink</h1>
              <p className="text-xs text-gray-500">Stats</p>
            </div>
          </div>
          <Link
            to="/"
            className="text-xs rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-gray-700 hover:border-[#0A84FF] hover:text-[#0A84FF] transition"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold tracking-tight mb-1">
            Stats for <span className="font-mono text-[#0A84FF]">{code}</span>
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            Detailed information about this short link.
          </p>

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs uppercase text-gray-400 mb-1">Tiny URL</p>
              <a
                href={`${baseUrl}/${link.code}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#0A84FF] hover:underline break-all"
              >
                {baseUrl}/{link.code}
              </a>
            </div>

            <div>
              <p className="text-xs uppercase text-gray-400 mb-1">
                Original URL
              </p>
              <a
                href={link.target_url}
                target="_blank"
                rel="noreferrer"
                className="text-gray-800 hover:text-[#0A84FF] hover:underline break-all"
              >
                {link.target_url}
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-xs text-gray-500 mb-1">Total clicks</p>
                <p className="text-xl font-semibold text-gray-900">
                  {link.total_clicks}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-xs text-gray-500 mb-1">Last clicked</p>
                <p className="text-sm text-gray-800">
                  {link.last_clicked ? link.last_clicked : "Never"}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-xs text-gray-500 mb-1">Created at</p>
                <p className="text-sm text-gray-800">{link.created_at}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

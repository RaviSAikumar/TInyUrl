import { useEffect, useState } from "react";
import { getAllLinks, createLink, deleteLink } from "../api/api";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchLinks = async () => {
    setLoadingList(true);
    try {
      const data = await getAllLinks();
      setLinks(Array.isArray(data) ? data : []);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const payload = { url, code: code || undefined };
    const data = await createLink(payload);

    if (data.error) {
      setError(data.error);
    } else {
      setUrl("");
      setCode("");
      fetchLinks();
    }

    setSubmitting(false);
  };

  const handleDelete = async (shortCode) => {
    await deleteLink(shortCode);
    fetchLinks();
  };

  const filteredLinks = links.filter((link) => {
    const q = search.toLowerCase();
    return (
      link.code.toLowerCase().includes(q) ||
      link.target_url.toLowerCase().includes(q)
    );
  });

  const baseUrl = import.meta.env.VITE_API_URL;

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-gray-900">
      {/* Top nav / header */}
      <header className="border-b border-gray-200 bg-white/70 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-2xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
              T
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">TinyLink</h1>
              <p className="text-xs text-gray-500">Clean URL shortener</p>
            </div>
          </div>
          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500 border border-gray-200">
            Assignment Build
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Create link card */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold tracking-tight mb-1">
            Create a short link
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            Paste a long URL and optionally choose your own short code.
          </p>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Long URL
              </label>
              <input
                type="text"
                placeholder="https://example.com/very/long/url"
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 flex items-center justify-between">
                <span>Custom short code (optional)</span>
                <span className="text-xs text-gray-400">
                  6–8 letters or numbers
                </span>
              </label>
              <input
                type="text"
                placeholder="e.g. mydocs12"
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-500">
                Codes must be unique and will return 409 if already used.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A84FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0060df] disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {submitting ? "Creating…" : "Create link"}
              </button>
            </div>
          </form>
        </section>

        {/* List + search card */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Your links
              </h2>
              <p className="text-xs text-gray-500">
                Total: {links.length} link{links.length !== 1 ? "s" : ""}
              </p>
            </div>

            <input
              type="text"
              placeholder="Search by code or URL…"
              className="w-full sm:w-64 rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            {loadingList ? (
              <div className="py-10 text-center text-sm text-gray-500">
                Loading links…
              </div>
            ) : filteredLinks.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-400">
                No links to show. Try creating one above.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium text-gray-500">
                        Code
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-gray-500">
                        Tiny URL
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-gray-500">
                        Clicks
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-gray-500">
                        Last clicked
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLinks.map((link) => (
                      <tr
                        key={link.id}
                        className="border-b border-gray-100 hover:bg-gray-50/70 transition"
                      >
                        <td className="px-4 py-2 font-medium text-gray-800">
                          {link.code}
                        </td>
                        <td className="px-4 py-2">
                          <a
                            href={`${baseUrl}/${link.code}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#0A84FF] hover:underline"
                          >
                            {baseUrl}/{link.code}
                          </a>
                        </td>
                        <td className="px-4 py-2 text-gray-700">
                          {link.total_clicks}
                        </td>
                        <td className="px-4 py-2 text-gray-500">
                          {link.last_clicked ? link.last_clicked : "—"}
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/code/${link.code}`}
                              className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 hover:border-[#0A84FF] hover:text-[#0A84FF] transition"
                            >
                              Stats
                            </Link>
                            <button
                              onClick={() => handleDelete(link.code)}
                              className="inline-flex items-center rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

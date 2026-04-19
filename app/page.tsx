"use client";
import { useState } from "react";

export default function DataQualityPage() {
  const [dataset, setDataset] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!dataset.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataset }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) => {
    if (score >= 90) return "text-cyan-400";
    if (score >= 70) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">🔍</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-sky-400 bg-clip-text text-transparent">
              AI Data Quality Scorecard Generator
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            Submit your dataset schema or description to get a comprehensive data quality scorecard with dimensions, anomalies, and improvement roadmap.
          </p>
        </div>

        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">Dataset Description or Schema</label>
          <textarea
            className="w-full h-44 bg-gray-900/80 border border-gray-600 rounded-xl p-4 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
            placeholder={`Describe or list your dataset:\n\nTable: customers\nColumns: id (int), email (varchar), created_at (timestamp), revenue (decimal), status (varchar)\nRows: 50,000\nKnown issues: ~3% null emails, duplicate records exist...`}
            value={dataset}
            onChange={(e) => setDataset(e.target.value)}
          />
          <button
            onClick={generate}
            disabled={loading}
            className="mt-4 px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
          >
            {loading ? "⏳ Generating Scorecard..." : "🔍 Generate Data Quality Scorecard"}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">⚠️ {error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {result.overallScore !== undefined && (
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Overall Score</p>
                  <p className={`text-5xl font-bold mt-2 ${scoreColor(result.overallScore)}`}>{result.overallScore}</p>
                  <p className="text-xs text-gray-500 mt-1">/ 100</p>
                </div>
                {result.dataQualityScorecard && (
                  <>
                    <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 text-center">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Grade</p>
                      <p className="text-3xl font-bold text-cyan-400 mt-2">{result.dataQualityScorecard.grade}</p>
                      <p className="text-xs text-gray-500 mt-1">{result.dataQualityScorecard.totalIssues} issues</p>
                    </div>
                    <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 text-center">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Checks</p>
                      <p className="text-xl font-bold text-green-400 mt-2">{result.dataQualityScorecard.passedChecks} passed</p>
                      <p className="text-xs text-gray-500 mt-1">{result.dataQualityScorecard.failedChecks} failed</p>
                    </div>
                  </>
                )}
              </div>
            )}

            {result.dimensions && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">📊 Quality Dimensions</h3>
                <div className="space-y-3">
                  {result.dimensions.map((d: any, i: number) => (
                    <div key={i} className="bg-gray-900/60 border border-gray-700 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-cyan-200">{d.dimension}</span>
                        <span className={`text-xl font-bold ${scoreColor(d.score)}`}>{d.score}</span>
                      </div>
                      <div className="bg-gray-700 rounded-full h-2 mb-2">
                        <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-400" style={{ width: `${d.score}%` }} />
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(d.issues || []).map((issue: string, j: number) => (
                          <span key={j} className="text-xs bg-red-900/40 text-red-300 px-2 py-0.5 rounded-full">{issue}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.columnProfiles && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">📋 Column Profiles</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-500 border-b border-gray-700">
                        {["Column", "Completeness", "Uniqueness", "Validity", "Type", "Nulls", "Issues"].map(h => (
                          <th key={h} className="text-left py-2 px-3">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.columnProfiles.map((c: any, i: number) => (
                        <tr key={i} className="border-b border-gray-800 hover:bg-gray-700/30">
                          <td className="py-2 px-3 font-mono text-cyan-400">{c.column}</td>
                          <td className={`py-2 px-3 font-mono ${scoreColor(c.completeness)}`}>{c.completeness}%</td>
                          <td className={`py-2 px-3 font-mono ${scoreColor(c.uniqueness)}`}>{c.uniqueness}%</td>
                          <td className={`py-2 px-3 font-mono ${scoreColor(c.validity)}`}>{c.validity}%</td>
                          <td className="py-2 px-3 text-gray-400">{c.dataType}</td>
                          <td className="py-2 px-3 text-gray-400">{c.nullCount}</td>
                          <td className="py-2 px-3">
                            {(c.issues || []).map((issue: string, j: number) => (
                              <span key={j} className="text-xs text-red-400">{issue}</span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.anomalies && result.anomalies.length > 0 && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">⚠️ Anomalies Detected</h3>
                <div className="space-y-2">
                  {result.anomalies.map((a: any, i: number) => (
                    <div key={i} className={`border rounded-xl p-3 flex items-start gap-3 ${a.severity === "critical" ? "border-red-800 bg-red-950/20" : a.severity === "high" ? "border-orange-800 bg-orange-950/20" : "border-yellow-800 bg-yellow-950/20"}`}>
                      <span className={`text-xs uppercase font-bold mt-0.5 ${a.severity === "critical" ? "text-red-400" : a.severity === "high" ? "text-orange-400" : "text-yellow-400"}`}>{a.severity}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-200">{a.column} — {a.type}</p>
                        <p className="text-xs text-gray-400">{a.description} · {a.affectedRows} rows</p>
                        <p className="text-xs text-cyan-300 mt-0.5">Fix: {a.recommendedAction}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

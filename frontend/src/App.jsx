import React, { useState } from 'react'
import { APP_SUBTITLE, APP_TITLE, SAMPLE_QUERIES } from './config'
import { runTravelAgent } from './services/api'

export default function App() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeStep, setActiveStep] = useState(0) // 0: idle, 1: flight, 2: hotel, 3: weather, 4: itinerary
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('summary')

  const agentSteps = [
    { name: 'Flight Agent', desc: 'Queries flight routes & airline info' },
    { name: 'Hotel Agent', desc: 'Searches top hotels & accommodations' },
    { name: 'Weather Agent', desc: 'Fetches current weather & forecast' },
    { name: 'Itinerary Agent', desc: 'Builds tailored day-by-day plan' },
  ]

  const handleSearch = async (e) => {
    e?.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)
    setActiveStep(1)

    const stepInterval = setInterval(() => {
      setActiveStep((prev) => (prev < 4 ? prev + 1 : prev))
    }, 1500)

    try {
      const data = await runTravelAgent(query)
      clearInterval(stepInterval)
      setActiveStep(4)
      setResult(data)
      setActiveTab('summary')
    } catch (err) {
      clearInterval(stepInterval)
      setError(err.message || 'Something went wrong while running the travel agent pipeline.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              ✈
            </div>
            <div>
              {APP_TITLE && (
                <h1 className="font-semibold text-slate-900 leading-tight">{APP_TITLE}</h1>
              )}
              {APP_SUBTITLE && (
                <p className="text-xs text-slate-500">{APP_SUBTITLE}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 flex flex-col gap-8">
        {/* Search Hero */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Where would you like to travel?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Ask our autonomous agent graph to discover flights, search hotels, check weather, and construct a complete day-by-day itinerary.
            </p>
          </div>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Plan a 5-day holiday in Paris with flights and central hotel"
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-slate-50/50 hover:bg-white transition-all disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium text-sm transition-colors shadow-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  <span>Running Agents...</span>
                </>
              ) : (
                <>
                  <span>Plan Trip</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          {/* Prompt Suggestions (loaded from .env) */}
          {SAMPLE_QUERIES.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Try:</span>
              {SAMPLE_QUERIES.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Multi-Agent Execution Progress Tracker */}
        {(loading || result) && (
          <section className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                Multi-Agent Pipeline State
              </h3>
              {result && (
                <span className="text-xs text-slate-500 font-mono">
                  LLM Calls: {result.llm_calls}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {agentSteps.map((agent, i) => {
                const stepNum = i + 1
                const isCompleted = activeStep > stepNum || result
                const isCurrent = loading && activeStep === stepNum

                return (
                  <div
                    key={agent.name}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/30'
                        : isCompleted
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-slate-200 bg-slate-50/50 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        {stepNum}. {agent.name}
                      </span>
                      {isCurrent ? (
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                      ) : isCompleted ? (
                        <span className="text-emerald-600 text-xs font-bold">✓</span>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{agent.desc}</p>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <strong>Error: </strong> {error}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            {/* Tabs */}
            <div className="border-b border-slate-200 bg-slate-50/60 px-4 flex gap-2 overflow-x-auto">
              {[
                { id: 'summary', label: 'Summary', icon: '📝' },
                { id: 'flights', label: 'Flights', icon: '✈️' },
                { id: 'hotels', label: 'Hotels', icon: '🏨' },
                { id: 'weather', label: 'Weather', icon: '🌤️' },
                { id: 'itinerary', label: 'Itinerary', icon: '📅' },
                { id: 'raw', label: 'State (Debug)', icon: '⚙️' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="p-6">
              {activeTab === 'summary' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-slate-800">
                    <h4 className="font-semibold text-blue-900 mb-1">Synthesized Travel Recommendation</h4>
                    <p className="text-sm whitespace-pre-line text-slate-700 leading-relaxed">
                      {result.final_response}
                    </p>
                  </div>
                  <div className="text-xs text-slate-400">
                    Query: <span className="text-slate-600 font-mono">{result.user_query}</span>
                  </div>
                </div>
              )}

              {activeTab === 'flights' && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Flight Agent Findings</h4>
                  <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    {result.flight_results}
                  </pre>
                </div>
              )}

              {activeTab === 'hotels' && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Hotel Agent Findings</h4>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed whitespace-pre-line text-slate-700">
                    {result.hotel_results}
                  </div>
                </div>
              )}

              {activeTab === 'weather' && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Weather Agent Findings</h4>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed whitespace-pre-line text-slate-700">
                    {result.weather_results}
                  </div>
                </div>
              )}

              {activeTab === 'itinerary' && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Generated Day-by-Day Itinerary</h4>
                  <div className="p-5 bg-white border border-slate-200 rounded-xl text-sm leading-relaxed whitespace-pre-line text-slate-800 prose prose-slate max-w-none">
                    {result.itinerary}
                  </div>
                </div>
              )}

              {activeTab === 'raw' && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">LangGraph State JSON</h4>
                  <pre className="p-4 bg-slate-900 text-emerald-400 rounded-xl text-xs font-mono overflow-x-auto">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

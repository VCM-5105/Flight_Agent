/**
 * Travel Planner API Service
 * 
 * NOTE: Currently configured in MOCK mode so you can preview the frontend
 * without a running backend. Follow the procedure in README.md to connect your
 * LangGraph backend (FastAPI / Flask / LangServe).
 */

// Replace this with your actual backend URL when you are ready to connect
export const API_BASE_URL = "http://localhost:8000";

/**
 * Sends the user query to the travel agent pipeline.
 * Currently returns mock data matching the LangGraph TravelState structure.
 *
 * @param {string} userQuery
 * @param {string} threadId
 * @returns {Promise<object>}
 */
export async function runTravelAgent(userQuery, threadId = "user_VCM") {
  // =========================================================================
  // REAL BACKEND CONNECTION (Uncomment when your backend API is ready):
  // =========================================================================
  /*
  const response = await fetch(`${API_BASE_URL}/api/plan-trip`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_query: userQuery,
      thread_id: threadId,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
  */

  // =========================================================================
  // MOCK DATA (Simulates response from LangGraph Multi-Agent Workflow)
  // =========================================================================
  await new Promise((resolve) => setTimeout(resolve, 1400)); // simulate multi-agent delay

  return {
    user_query: userQuery,
    flight_results: `Airline: Air France
Departure: John F. Kennedy International Airport (JFK)
Arrival: Charles de Gaulle Airport (CDG)
Status: scheduled

Airline: Delta Air Lines
Departure: John F. Kennedy International Airport (JFK)
Arrival: Charles de Gaulle Airport (CDG)
Status: active

Airline: United Airlines
Departure: Newark Liberty International Airport (EWR)
Arrival: Charles de Gaulle Airport (CDG)
Status: scheduled`,
    hotel_results: `1. Hotel Le Marais - 4-star boutique hotel located in central Paris. Rated 9.2/10. ~$220/night.
2. Pullman Paris Tour Eiffel - Prime location with views of the Eiffel Tower, fitness center and rooftop lounge. ~$310/night.
3. citizenM Paris Gare de Lyon - Modern, tech-friendly, budget-luxe option near transit hubs. ~$160/night.`,
    itinerary: `### 5-Day Paris Highlights Itinerary

**Day 1: Arrival & Seine Evening Walk**
- Land at CDG Airport, take the RER B or express cab to your hotel.
- Evening stroll along the Seine River and dinner in Le Marais.

**Day 2: Iconic Landmarks & Louvre**
- Morning: Explore the Louvre Museum (book timed tickets in advance).
- Afternoon: Walk through the Tuileries Garden to Place de la Concorde.
- Evening: Sunset views from the Eiffel Tower.

**Day 3: Montmartre & Art District**
- Morning: Visit Sacré-Cœur Basilica and explore Montmartre's cobblestone streets.
- Afternoon: Musée d'Orsay to see Impressionist masterpieces.

**Day 4: Versailles Day Trip**
- Day excursion to the Palace and Gardens of Versailles.
- Return for classic French bistro dinner in Saint-Germain-des-Prés.

**Day 5: Shopping, Souvenirs & Departure**
- Stroll down the Champs-Élysées.
- Head to CDG for your return flight.`,
    final_response: `Here is your complete travel plan based on your request:

✈️ Flights: Direct flights are available via Air France and Delta departing from JFK/EWR to CDG.
🏨 Accommodations: Recommended stay at Hotel Le Marais or Pullman Paris Tour Eiffel.
🗺️ Plan: A comprehensive 5-day cultural and leisure itinerary has been drafted.`,
    llm_calls: 4,
    agents: [
      { id: "flight_agent", name: "Flight Agent", status: "completed" },
      { id: "hotel_agent", name: "Hotel Agent", status: "completed" },
      { id: "itinerary_agent", name: "Itinerary Agent", status: "completed" },
      { id: "final_agent", name: "Final Agent", status: "completed" },
    ],
  };
}

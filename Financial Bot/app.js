const CONFIG = {
  // Provide your Perplexity API key for live data. Leave empty to use demo data.
  perplexityApiKey: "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",
  perplexityModel: "sonar",
  refreshIntervalMs: 5 * 60 * 1000,
};

const stateRatesFallback = [
  { state: "Alabama", rate: 7.1, trend: "steady" },
  { state: "Alaska", rate: 6.8, trend: "down" },
  { state: "Arizona", rate: 7.4, trend: "up" },
  { state: "Arkansas", rate: 7.2, trend: "steady" },
  { state: "California", rate: 7.9, trend: "up" },
  { state: "Colorado", rate: 7.3, trend: "steady" },
  { state: "Connecticut", rate: 7.6, trend: "down" },
  { state: "Delaware", rate: 7.0, trend: "steady" },
  { state: "Florida", rate: 7.5, trend: "up" },
  { state: "Georgia", rate: 7.2, trend: "steady" },
  { state: "Hawaii", rate: 6.9, trend: "down" },
  { state: "Idaho", rate: 7.0, trend: "steady" },
  { state: "Illinois", rate: 7.8, trend: "up" },
  { state: "Indiana", rate: 7.1, trend: "steady" },
  { state: "Iowa", rate: 6.9, trend: "down" },
  { state: "Kansas", rate: 7.0, trend: "steady" },
  { state: "Kentucky", rate: 7.2, trend: "steady" },
  { state: "Louisiana", rate: 7.4, trend: "up" },
  { state: "Maine", rate: 6.8, trend: "down" },
  { state: "Maryland", rate: 7.3, trend: "steady" },
  { state: "Massachusetts", rate: 7.5, trend: "down" },
  { state: "Michigan", rate: 7.3, trend: "steady" },
  { state: "Minnesota", rate: 7.1, trend: "steady" },
  { state: "Mississippi", rate: 7.4, trend: "up" },
  { state: "Missouri", rate: 7.2, trend: "steady" },
  { state: "Montana", rate: 6.9, trend: "down" },
  { state: "Nebraska", rate: 7.0, trend: "steady" },
  { state: "Nevada", rate: 7.6, trend: "up" },
  { state: "New Hampshire", rate: 6.8, trend: "down" },
  { state: "New Jersey", rate: 7.5, trend: "steady" },
  { state: "New Mexico", rate: 7.4, trend: "up" },
  { state: "New York", rate: 7.7, trend: "steady" },
  { state: "North Carolina", rate: 7.2, trend: "steady" },
  { state: "North Dakota", rate: 6.7, trend: "down" },
  { state: "Ohio", rate: 7.1, trend: "steady" },
  { state: "Oklahoma", rate: 7.3, trend: "up" },
  { state: "Oregon", rate: 7.2, trend: "steady" },
  { state: "Pennsylvania", rate: 7.4, trend: "steady" },
  { state: "Rhode Island", rate: 7.0, trend: "down" },
  { state: "South Carolina", rate: 7.3, trend: "steady" },
  { state: "South Dakota", rate: 6.8, trend: "down" },
  { state: "Tennessee", rate: 7.2, trend: "steady" },
  { state: "Texas", rate: 7.6, trend: "up" },
  { state: "Utah", rate: 7.0, trend: "steady" },
  { state: "Vermont", rate: 6.7, trend: "down" },
  { state: "Virginia", rate: 7.1, trend: "steady" },
  { state: "Washington", rate: 7.3, trend: "steady" },
  { state: "West Virginia", rate: 7.2, trend: "steady" },
  { state: "Wisconsin", rate: 6.9, trend: "down" },
  { state: "Wyoming", rate: 6.8, trend: "down" },
];

const marketFallback = [
  {
    label: "Fed Funds Target",
    value: "5.25% - 5.50%",
    trend: "stable",
  },
  {
    label: "Core Inflation (YoY)",
    value: "2.8%",
    trend: "cooling",
  },
  {
    label: "Household Credit Growth",
    value: "3.4%",
    trend: "steady",
  },
  {
    label: "Corporate Loan Demand",
    value: "Moderate",
    trend: "up",
  },
];

let currentRates = [...stateRatesFallback];

const ratesTableBody = document.getElementById("ratesTableBody");
const lastUpdated = document.getElementById("lastUpdated");
const stateSearch = document.getElementById("stateSearch");
const refreshRates = document.getElementById("refreshRates");
const snapshotGrid = document.getElementById("snapshotGrid");
const botInput = document.getElementById("botInput");
const botSend = document.getElementById("botSend");
const botResponse = document.getElementById("botResponse");
const usTopoMap = document.getElementById("usTopoMap");
const mapStateName = document.getElementById("mapStateName");
const mapStateRate = document.getElementById("mapStateRate");

const pulseIndicators = {
  fedFunds: document.querySelector('[data-indicator="fedFunds"]'),
  treasury10y: document.querySelector('[data-indicator="treasury10y"]'),
  mortgage30y: document.querySelector('[data-indicator="mortgage30y"]'),
  primeRate: document.querySelector('[data-indicator="primeRate"]'),
};

let selectedStateName = null;
let topoFeatures = null;

function formatRate(rate) {
  return `${rate.toFixed(2)}%`;
}

function formatTrend(trend) {
  const mapping = {
    up: "Rising",
    down: "Cooling",
    steady: "Stable",
  };
  return mapping[trend] || "Stable";
}

function renderRates(data) {
  ratesTableBody.innerHTML = "";
  data.forEach((item) => {
    const row = document.createElement("tr");
    const trendLabel = formatTrend(item.trend);
    row.innerHTML = `
      <td>${item.state}</td>
      <td>${formatRate(item.rate)}</td>
      <td><span class="trend ${item.trend}">${trendLabel}</span></td>
    `;
    ratesTableBody.appendChild(row);
  });

  if (selectedStateName) {
    updateMapDetail(selectedStateName);
  }

  updateTopoColors();
}

function updateLastUpdated() {
  const now = new Date();
  lastUpdated.textContent = now.toLocaleString();
}

function applyFilter() {
  const query = stateSearch.value.trim().toLowerCase();
  const filtered = currentRates.filter((item) =>
    item.state.toLowerCase().includes(query)
  );
  renderRates(filtered);
}

function getStateFromQuery(query) {
  const normalized = query.toLowerCase();
  return currentRates.find((rate) =>
    normalized.includes(rate.state.toLowerCase())
  );
}

async function buildBotResponse(query) {
  const stateMatch = getStateFromQuery(query);
  if (stateMatch) {
    return `The latest average interest rate in ${stateMatch.state} is ${formatRate(
      stateMatch.rate
    )}, trending ${formatTrend(stateMatch.trend).toLowerCase()}.`;
  }

  if (query.toLowerCase().includes("credit card")) {
    if (CONFIG.perplexityApiKey) {
      const details = parseCreditCardQuery(query);
      const response = await fetchPerplexityCardRates(details);
      return formatCreditCardResponse(response);
    }

    return "Provide a credit score, issuer, and merchant category to estimate a credit card APR. Example: 'Credit card rate for 720 score with Chase at grocery merchants.'";
  }

  if (query.toLowerCase().includes("institution")) {
    return "US financial institutions are prioritizing liquidity buffers, credit risk analytics, automation for compliance, and digital engagement to retain customers in 2026.";
  }

  if (query.toLowerCase().includes("stocks") || query.toLowerCase().includes("trade")) {
    return "Institutions diversify portfolios across equities and global markets, using hedging, trade finance, and macro signals to allocate capital while managing cross-border risk.";
  }

  return "Ask about a specific state, credit card systems, or institutional investment trends to get a precise response.";
}

function getRateForState(stateName) {
  return currentRates.find((rate) => rate.state === stateName);
}

function parseCreditCardQuery(query) {
  const scoreMatch = query.match(/(?:score|fico)\s*[:=]?\s*(\d{3})/i);
  const issuerMatch = query.match(
    /(chase|citi|capital one|american express|amex|bank of america|wells fargo|discover|us bank|barclays)/i
  );
  const merchantMatch = query.match(
    /(grocery|travel|gas|restaurant|dining|retail|online|utility|subscription|hotel|airline)/i
  );

  return {
    score: scoreMatch ? Number(scoreMatch[1]) : null,
    issuer: issuerMatch ? issuerMatch[1] : null,
    merchant: merchantMatch ? merchantMatch[1] : null,
  };
}

function formatCreditCardResponse(payload) {
  if (!payload) {
    return "I couldn't estimate the credit card APR right now. Try again with a score, issuer, and merchant category.";
  }

  const { issuer, score, merchant, aprRange, notes } = payload;
  const scoreText = score ? `for a ${score} score` : "for your score tier";
  const issuerText = issuer ? `with ${issuer}` : "with the selected issuer";
  const merchantText = merchant ? `at ${merchant} merchants` : "at the given merchants";
  const noteText = notes ? ` ${notes}` : "";

  return `Estimated real-time APR range ${issuerText} ${scoreText} ${merchantText}: ${aprRange}.${noteText}`;
}

async function fetchPerplexityCardRates(details) {
  const prompt = `
Return ONLY valid JSON with this shape:
{"issuer":"Chase","score":720,"merchant":"grocery","aprRange":"16.99% - 24.99%","notes":"Based on issuer pricing for 2026 consumer cards."}

Use real-time market data if available. If any field is missing, infer reasonable defaults. No extra text.
User details: ${JSON.stringify(details)}.
`.trim();

  try {
    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CONFIG.perplexityApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: CONFIG.perplexityModel,
        messages: [
          {
            role: "system",
            content:
              "You are a financial data assistant. Respond with strict JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      throw new Error("Perplexity credit card API error");
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content || "";
    const parsed = extractJson(content);

    if (!parsed || !parsed.aprRange) {
      throw new Error("Perplexity credit card payload invalid");
    }

    return parsed;
  } catch (error) {
    console.warn("Credit card APR lookup failed:", error);
    return null;
  }
}
function updateMapDetail(stateName) {
  const match = getRateForState(stateName);
  mapStateName.textContent = stateName;
  if (!match) {
    mapStateRate.textContent = "Rate data not available yet.";
    return;
  }
  mapStateRate.textContent = `Average interest rate: ${formatRate(
    match.rate
  )} (${formatTrend(match.trend)})`;
}

function updateTopoColors() {
  if (!topoFeatures || !usTopoMap || !window.d3) {
    return;
  }

  const rates = currentRates.map((rate) => rate.rate).filter((rate) => !Number.isNaN(rate));
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const colorScale = window.d3
    .scaleLinear()
    .domain([minRate || 0, maxRate || 1])
    .range(["#dbeafe", "#0f766e"]);

  window.d3
    .select(usTopoMap)
    .selectAll("path")
    .attr("fill", (d) => {
      const match = getRateForState(d.properties.name);
      if (!match) {
        return "#e2e8f0";
      }
      return colorScale(match.rate);
    });
}

async function renderTopoMap() {
  if (!usTopoMap || !window.d3 || !window.topojson) {
    return;
  }

  try {
    const width = 960;
    const height = 600;
    const svg = window.d3.select(usTopoMap);
    svg.attr("viewBox", `0 0 ${width} ${height}`);
    svg.selectAll("*").remove();

    const topoData = await window.d3.json(
      "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"
    );

    const featureCollection = window.topojson.feature(
      topoData,
      topoData.objects.states
    );

    topoFeatures = featureCollection.features;

    const projection = window.d3
      .geoAlbersUsa()
      .fitSize([width, height], featureCollection);
    const path = window.d3.geoPath(projection);

    svg
      .append("g")
      .selectAll("path")
      .data(topoFeatures)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("data-state", (d) => d.properties.name)
      .on("click", (event, d) => {
        const stateName = d.properties.name;
        selectedStateName = stateName;
        stateSearch.value = stateName;
        applyFilter();
        updateMapDetail(stateName);
        window.d3.select(usTopoMap).selectAll("path").classed("active", false);
        window.d3.select(event.currentTarget).classed("active", true);
        document.getElementById("rates").scrollIntoView({ behavior: "smooth" });
      })
      .on("mouseover", (event, d) => {
        updateMapDetail(d.properties.name);
      });

    updateTopoColors();
  } catch (error) {
    console.warn("Failed to load topo map:", error);
  }
}

async function fetchRates() {
  if (!CONFIG.perplexityApiKey) {
    currentRates = [...stateRatesFallback];
    renderRates(currentRates);
    updateLastUpdated();
    return;
  }

  const rates = await fetchPerplexityRates();
  currentRates = rates;
  renderRates(currentRates);
  updateLastUpdated();
}

async function fetchPerplexityRates() {
  const prompt =
    "Return ONLY valid JSON with this shape: {\"data\":[{\"state\":\"Alabama\",\"rate\":7.1,\"trend\":\"steady\"}]}. Include all 50 US states, use 2026 average consumer interest rates, and set trend to one of: up, down, steady. No extra text.";

  try {
    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CONFIG.perplexityApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: CONFIG.perplexityModel,
        messages: [
          {
            role: "system",
            content:
              "You are a financial data assistant. Respond with strict JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      throw new Error("Perplexity rates API error");
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content || "";
    const parsed = extractJson(content);

    if (!parsed || !Array.isArray(parsed.data)) {
      throw new Error("Perplexity rates payload invalid");
    }

    return parsed.data.map((item) => ({
      state: item.state,
      rate: Number(item.rate),
      trend: item.trend || "steady",
    }));
  } catch (error) {
    console.warn("Using fallback rates due to Perplexity error:", error);
    return [...stateRatesFallback];
  }
}

async function fetchMarketSnapshot() {
  if (!CONFIG.perplexityApiKey) {
    renderMarketSnapshot(marketFallback);
    return;
  }

  const indicators = await fetchPerplexityIndicators();
  renderMarketSnapshot(indicators);
}

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    return null;
  }
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch (error) {
    console.warn("Failed to parse JSON:", error);
    return null;
  }
}

async function fetchPerplexityIndicators() {
  const prompt =
    "Return ONLY valid JSON with this shape: {\"indicators\":[{\"label\":\"Fed Funds Target\",\"value\":\"5.25% - 5.50%\",\"trend\":\"stable\"},{\"label\":\"10Y Treasury\",\"value\":\"4.30%\",\"trend\":\"steady\"},{\"label\":\"30Y Mortgage\",\"value\":\"6.90%\",\"trend\":\"up\"},{\"label\":\"Prime Rate\",\"value\":\"8.50%\",\"trend\":\"steady\"}]}. Use 2026 US market data. No extra text.";

  try {
    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CONFIG.perplexityApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: CONFIG.perplexityModel,
        messages: [
          {
            role: "system",
            content:
              "You are a financial data assistant. Respond with strict JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      throw new Error("Perplexity API error");
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content || "";
    const parsed = extractJson(content);

    if (!parsed || !Array.isArray(parsed.indicators)) {
      throw new Error("Perplexity response invalid");
    }

    return parsed.indicators;
  } catch (error) {
    console.warn("Using fallback market data due to Perplexity error:", error);
    return marketFallback;
  }
}

function renderMarketSnapshot(indicators) {
  snapshotGrid.innerHTML = "";
  indicators.forEach((indicator) => {
    const card = document.createElement("div");
    card.className = "snapshot-card";
    card.innerHTML = `
      <span>${indicator.label}</span>
      <strong>${indicator.value}</strong>
      <em>${indicator.trend}</em>
    `;
    snapshotGrid.appendChild(card);
  });

  if (indicators.length >= 4) {
    pulseIndicators.fedFunds.textContent = indicators[0].value;
    pulseIndicators.treasury10y.textContent = indicators[1].value;
    pulseIndicators.mortgage30y.textContent = indicators[2].value;
    pulseIndicators.primeRate.textContent = indicators[3].value;
  }
}

async function handleBotSend() {
  const query = botInput.value.trim();
  if (!query) {
    botResponse.innerHTML = "<p>Please enter a question.</p>";
    return;
  }
  botResponse.innerHTML = "<p>Thinking...</p>";
  const answer = await buildBotResponse(query);
  botResponse.innerHTML = `<p>${answer}</p>`;
}

stateSearch.addEventListener("input", applyFilter);
refreshRates.addEventListener("click", fetchRates);
botSend.addEventListener("click", handleBotSend);

botInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    handleBotSend();
  }
});

renderTopoMap();
fetchRates();
fetchMarketSnapshot();
setInterval(fetchRates, CONFIG.refreshIntervalMs);
setInterval(fetchMarketSnapshot, CONFIG.refreshIntervalMs);


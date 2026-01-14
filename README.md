Financial Bot – Real-Time US Rates & Finance Insights (2026)
Financial Bot is a front-end web application that visualizes U.S. interest rates and key financial indicators for 2026. It combines interactive tables, a clickable U.S. map, live market snapshots, and a conversational finance assistant into a single dashboard. The app is designed to be API-ready, allowing developers to plug in real-time financial data sources with minimal effort.
Features
Real-Time Interest Rates by State
Search and filter U.S. states to view average consumer interest rates and trends.
Interactive U.S. Rate Map
Clickable state-level map that syncs with the rate table for quick exploration.
Live Financial Snapshot
Summary indicators such as Fed Funds Rate, Treasury yields, mortgage rates, and prime rate placeholders.
Financial Bot Assistant
A simple Q&A interface for questions about state rates, credit cards, and institutional finance concepts.
Finance Insights Section
Curated, research-backed explanations covering financial institutions, credit card systems, and global investment flows.
API-Ready Architecture
All live data points are designed to be connected through external APIs in app.js.
Project Structure
├── index.html      # Main application layout and content
├── styles.css      # Full UI styling, layout, and animations
├── app.js          # Data logic, interactions, and API hooks
index.html
Defines the structure of the application, including navigation, hero section, rate table, interactive map, bot interface, insights, and external resource links.
styles.css
Implements a modern financial dashboard design using:
Responsive layouts
Subtle animations and visual cues for trends
Clean typography with the Inter font
Card-based UI for readability and clarity
app.js
Handles:
Dynamic table rendering
State filtering and search
Map interactions (D3 + TopoJSON)
Bot responses
Integration points for real-time financial APIs
Technologies Used
HTML5
CSS3
JavaScript (ES6+)
D3.js for data-driven visualizations
TopoJSON for U.S. map rendering

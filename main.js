// main.js

//imports from other files 
import { searchTV, getMoodRecommendations, getTrendingTV } from "./api.js"; 
import { renderMovies, clearResults, showMessage } from "./ui.js";
import { getRecommendedQuery, getTimeOfDayMood, getWeatherBasedMood, MOOD_TO_QUERY } from "./mood.js"; 
import { getFavorites, removeFavorite } from "./favorites.js"; 

// --- DOM Elements ---
const searchBox = document.getElementById("searchBox");
const searchBtn = document.getElementById("searchBtn");
const resultsDiv = document.getElementById("results");
const favoritesBtn = document.getElementById("favoritesBtn");
const backToHomeBtn = document.getElementById("backToHomeBtn");
const appContainer = document.querySelector(".app-container");
const favoritesPage = document.getElementById("favoritesPage");
const moodSelector = document.getElementById("moodSelector");
const moodSidebar = document.getElementById("moodSidebar"); 
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn"); 

// Available mood options for the manual selector buttons
const MOOD_OPTIONS = ['Energetic', 'Relaxed', 'Cozy', 'Excited', 'Reflective', 'Gloomy', 'Focused'];

// Functions to handle sidebar pop-up, slides from bottom
function toggleSidebar() {
    moodSidebar.classList.toggle('open');
}

function closeSidebar() {
    moodSidebar.classList.remove('open');
}

// Function to handle a user initiating a text search
async function runSearch() {
  const query = searchBox.value.trim();
  if (!query) {
    loadMoodRecommendations(); 
    return;
  }

  clearResults();
  
  try {
    const shows = await searchTV(query);
    const existingHeader = resultsDiv.querySelector('.mood-header');
    if (existingHeader) existingHeader.remove(); 
    
    // Remove carousel class for standard search results view
    resultsDiv.classList.remove('carousel-view');

    if (!shows || shows.length === 0) showMessage("NO TV SHOWS FOUND.");
    else renderMovies(shows); 
  } catch (err) {
    console.error(err);
    showMessage("ERROR LOADING TV SHOWS.");
  }
}

// Function to determine and load mood-based recommendations or a manual mood
async function loadMoodRecommendations(manualMood = null) {
    closeSidebar(); 
    clearResults();
    
    // Ensure results container uses carousel styling for recommendations
    resultsDiv.classList.add('carousel-view');

    try {
        let queryInfo;
        
        if (manualMood) { 
            // Using the imported MOOD_TO_QUERY map to get the correct genre ID
            const moodData = MOOD_TO_QUERY[manualMood];
            queryInfo = { 
                type: moodData.type,
                value: moodData.value,
                description: moodData.description,
                mood: manualMood,
                moodMessage: `YOU MANUALLY SELECTED THE **${manualMood.toUpperCase()}** MOOD!` 
            };

        } else {
            showMessage("DETERMINING THE PERFECT RECOMMENDATION FOR YOUR MOOD...");
            queryInfo = await getRecommendedQuery(); 
        }

        const header = document.createElement('h2');
        header.classList.add('mood-header'); 
        header.innerHTML = `📺 ${queryInfo.description.toUpperCase()} | ${queryInfo.mood.toUpperCase()}: <br><span class="mood-message-text">${queryInfo.moodMessage}</span>`;
        
        const existingHeader = resultsDiv.querySelector('.mood-header');
        if (existingHeader) existingHeader.remove(); 
        resultsDiv.prepend(header); 

        // Fetching 50+ results from api.js
        const shows = await getMoodRecommendations(queryInfo); 

        if (!shows || shows.length === 0) {
            showMessage(`COULD NOT FIND SHOWS FOR THE MOOD: ${queryInfo.mood.toUpperCase()}. SHOWING TRENDING INSTEAD.`);
            
            header.innerHTML = `🔥 POPULAR PICKS <br><span class="mood-message-text">YOUR SPECIFIC MOOD SEARCH FAILED. SHOWING GENERAL POPULAR CONTENT.</span>`;
            resultsDiv.prepend(header); 

            const trending = await getTrendingTV();
            renderMovies(trending);
        } else {
            renderMovies(shows);
        }
    } catch (err) {
        console.error(err);
        showMessage("ERROR LOADING PERSONALIZED TV SHOWS.");
    }
}

// Function to load trending shows on startup
async function loadInitialTrending() {
    clearResults();
    resultsDiv.classList.add('carousel-view'); 
    showMessage("LOADING TODAY'S TRENDING TV SHOWS...");

    try {
        
        const trending = await getTrendingTV();
        
        const header = document.createElement('h2');
        header.classList.add('mood-header'); 
        header.innerHTML = `🔥 POPULAR PICKS <br><span class="mood-message-text">WELCOME! USE THE "☰ MOODS" BUTTON TO GET PERSONALIZED RECOMMENDATIONS.</span>`;
        resultsDiv.prepend(header);

        if (!trending || trending.length === 0) {
            showMessage("NO TRENDING SHOWS FOUND.");
        } else {
            renderMovies(trending);
        }
    } catch (err) {
        console.error(err);
        showMessage("ERROR LOADING TRENDING TV SHOWS.");
    }
}

// Renders the clickable mood buttons in the sidebar 
function renderMoodSelector() {
    moodSelector.innerHTML = '';
    const colors = ['#e50914', '#7f00ff', '#17a2b8', '#ffc107', '#28a745', '#dc3545', '#fd7e14']; 
    
    MOOD_OPTIONS.forEach((mood, index) => {
        const button = document.createElement('button');
        button.classList.add('mood-button');
        button.textContent = mood;
        button.dataset.mood = mood;
        // Setting border color dynamically for active state highlight
        button.style.borderColor = colors[index % colors.length];
        
        // The event listener calls handleManualMoodSelection with the mood string
        button.addEventListener('click', () => handleManualMoodSelection(mood)); 
        
        moodSelector.appendChild(button);
    });
}

// Handles a user manually selecting a mood from the sidebar
async function handleManualMoodSelection(mood) {
    document.querySelectorAll('.mood-button').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.mood-button[data-mood="${mood}"]`).classList.add('active');
    await loadMoodRecommendations(mood);
}

// Updates the time and "weather" info in the sidebar
function updateSidebarInfo() { 
    const timeMood = getTimeOfDayMood();
    const weatherMood = getWeatherBasedMood(); 
    
    document.getElementById("currentTime").textContent = new Date().toLocaleTimeString();
    document.getElementById("currentWeather").textContent = `(SEASONAL MOOD) ${weatherMood.toUpperCase()}`;
}

// Switches the view from the home/main page to the favorites page
function showFavoritesPage() {
    appContainer.classList.add('hidden-page'); 
    favoritesPage.classList.remove('hidden-page');
    renderFavorites();
    closeSidebar(); 
}

// Switches the view from the favorites page back to the home/main page
function showHomePage() {
    appContainer.classList.remove('hidden-page');
    favoritesPage.classList.add('hidden-page');
    loadInitialTrending(); 
}

function renderFavorites() { 
    const favorites = getFavorites();
    const grid = document.getElementById("favoriteMoviesGrid");
    grid.innerHTML = '';

    if (favorites.length === 0) {
        grid.innerHTML = '<p style="width: 100%; text-align: center;">Ooops! YOU HAVE NO FAVORITE SHOWS YET!</p>';
        return;
    }
    
    grid.classList.remove('carousel-view');
    grid.classList.add('standard-grid');


    favorites.forEach((show) => {
        const el = document.createElement("div");
        el.classList.add("movie"); 

        const poster = show.poster_path
            ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
            : `https://via.placeholder.com/200x300?text=${encodeURIComponent("NO IMAGE")}`;

        el.innerHTML = `
            <img src="${poster}" alt="${show.name}" />
            <h3>${show.name}</h3> 
            <p>${show.first_air_date || "N/A"}</p>
            <button class="remove-fav-btn" data-id="${show.id}">REMOVE</button>
        `;

        el.querySelector('.remove-fav-btn').addEventListener('click', (e) => { 
            const showId = parseInt(e.target.dataset.id);
            removeFavorite(showId);
            renderFavorites(); 
        });

        grid.appendChild(el);
    });
}


// --- Event Listeners ---
searchBtn.addEventListener("click", runSearch); 
searchBox.addEventListener("keypress", (e) => {
  if (e.key === "Enter") runSearch();
});
favoritesBtn.addEventListener("click", showFavoritesPage); 
backToHomeBtn.addEventListener("click", showHomePage);
sidebarToggleBtn.addEventListener("click", toggleSidebar);


window.addEventListener("DOMContentLoaded", async () => { 
    renderMoodSelector(); 
    updateSidebarInfo();
    
    loadInitialTrending(); // Load trending shows immediately on startup
});
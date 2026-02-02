// autocomplete.js
import { API_KEY } from "./api.js"; //importing the API key from the api.js file

export async function getAutocompleteSuggestions(query) { // Function to fetch search suggestions for TV shows
    if (!query) return []; // Return an empty array if the query is empty
    // Fetch search results for TV shows from TMDb
    const response = await fetch(`https://api.themoviedb.org/3/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
    const data = await response.json();
    // Map the results array to return only the 'name' (TV show titles)
    // TMDb TV shows use 'name' instead of 'title' (which is for movies)
    return data.results.map(m => m.name); 
} 
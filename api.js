// api.js
export const API_KEY = "43ea0eb19a1d3f0b1c3c8c3814d3766b"; // TMDb API Key
const BASE_URL = "https://api.themoviedb.org/3";


async function fetchMultiplePages(url) {
    let allResults = [];
    const numPages = 3; 

    for (let page = 1; page <= numPages; page++) {
        const pageUrl = `${url}&page=${page}`;
        try {
            const res = await fetch(pageUrl);
            const data = await res.json();
            if (data.results && data.results.length > 0) {
                allResults = allResults.concat(data.results);
            } else {
                // Stop fetching if a page returns no results
                break;
            }
        } catch (error) {
            console.error(`Error fetching page ${page}:`, error);
            break; 
        }
    }
    return allResults;
}

export async function searchTV(query) {  // Function to search for TV shows by title 
  const res = await fetch(`${BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}`); 
  const data = await res.json();
  return data.results || []; 
}

export async function getTrendingTV() { // Function to get general trending TV shows 
  const url = `${BASE_URL}/trending/tv/week?api_key=${API_KEY}`;
  return fetchMultiplePages(url);
}

export async function getMoodRecommendations(queryInfo) { // Function to fetch recommendations based on mood-derived criteria 
    const { type, value } = queryInfo;
    let url;

    if (type === 'genre') { 
        url = `${BASE_URL}/discover/tv?api_key=${API_KEY}&with_genres=${value}&sort_by=popularity.desc`;
        return fetchMultiplePages(url);
        
    } else if (type === 'keyword') {
        const res = await fetch(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(value)}`); 
        const data = await res.json();
        return data.results?.filter(item => item.media_type === 'tv') || []; 
    } else {
        return getTrendingTV(); 
    }
}
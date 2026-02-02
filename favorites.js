// favorites.js
const FAVORITES_KEY = "favoriteTVShows"; // Key used to store and retrieve the favorites array in localStorage 

export function getFavorites() { // Function to retrieve the current list of favorites
  return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || []; //// Try to parse the stored JSON string; return an empty array if nothing is found
}

export function addFavorite(show) { // Function to add a TV show object to the favorites list
  const favorites = getFavorites();
  // Prevent duplicates based on show ID
  if (!favorites.some(f => f.id === show.id)) { // Check if the show is already in the list (based on unique ID)
      favorites.push(show);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); // Saved the updated array back to local storage as a JSON string
  }
}

export function removeFavorite(showId) { // Function to remove a favorite show using its ID
  let favorites = getFavorites();
  favorites = favorites.filter(m => m.id !== showId); // Filter the array, keeping only shows whose ID does NOT match the one to remove
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); // Save the new, filtered array back to local storage
}
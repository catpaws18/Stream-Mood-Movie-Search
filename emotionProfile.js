// emotionProfile.js
import { getFavorites } from "./favorites.js";

export function getUserEmotionProfile() { // Function to calculate the user's dominant mood based on their favorite genres
  const favorites = getFavorites();

  if (favorites.length === 0) return null; // If the user has no favorites, return null (no profile)

  const genreCount = {}; // Object to count the occurrences of each genre ID

  favorites.forEach(show => { 
    
    show.genre_ids?.forEach(id => { // Loop through all genre IDs associated with the TV show
      genreCount[id] = (genreCount[id] || 0) + 1; // Increment the count for that genre ID
    });
  });

  // Simple mapping from TMDb TV Genre ID to an emotional state
  const moodMap = {
    35: "happy",     // Comedy
    18: "sad",       // Drama
    27: "thrill",     // Horror
    10749: "romantic",// Romance
    28: "excited",    // Action
    99: "reflective", // Documentary
    10759: "energetic", // Action & Adventure
    16: "magical" //animation

  };

  let dominantMood = "neutral"; 
  let max = 0;

  for (const genre in genreCount) { // Iterate through the counted genres to find the most frequent one
    if (genreCount[genre] > max && moodMap[genre]) { // Check if the current genre count is higher than the current max and if have a mood mapping for it
      max = genreCount[genre];
      // Set the dominant mood based on the winning genre's mapping
      dominantMood = moodMap[genre];
    }
  }
// Return the calculated dominant mood string 
  return dominantMood;
}
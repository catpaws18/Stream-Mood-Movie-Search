// mood.js
import { getUserEmotionProfile } from "./emotionProfile.js";

// EXPORTED for use in main.js to fix manual mood selection
export const MOOD_TO_QUERY = {
  'Energetic': { type: 'genre', value: 10759, description: "Action & Adventure" }, 
  'Relaxed': { type: 'genre', value: 18, description: "Drama" }, 
  'Cozy': { type: 'genre', value: 35, description: "Comedy" }, 
  'Excited': { type: 'genre', value: 28, description: "Action" }, 
  'Reflective': { type: 'genre', value: 99, description: "Documentary" }, 
  'Gloomy': { type: 'genre', value: 9648, description: "Mystery" }, 
  'Focused': { type: 'genre', value: 80, description: "Crime" }, 
  'Light': { type: 'genre', value: 16, description: "Animation"},
};

// Maps emotional states from user's favorite content analysis to the mood system
const EMOTION_TO_MOOD = {
  'happy': 'Cozy',        
  'sad': 'Reflective',    
  'tense': 'Gloomy',      
  'romantic': 'Relaxed',  
  'excited': 'Energetic', 
  'neutral': 'Focused',   
};

// Returns a mood based on what time of day it is
export function getTimeOfDayMood() {
  const hour = new Date().getHours(); 
  
  if (hour >= 5 && hour < 10) {   
    return 'Energetic'; 
  } 
  else if (hour >= 10 && hour < 17) {    
    return 'Focused'; 
  } 
  else if (hour >= 17 && hour < 20) {    
    return 'Relaxed'; 
  } 
  else {    
    return 'Cozy'; 
  }
}

// Uses Season to determine a mood (stable fallback), this gets the current date and month
export function getWeatherBasedMood() {
  const month = new Date().getMonth(); 
  
  if (month >= 2 && month <= 4) { 
    return 'Excited';
  } else if (month >= 5 && month <= 7) { 
    return 'Energetic';
  } else if (month >= 8 && month <= 10) { 
    return 'Reflective';
  } else { 
    return 'Cozy';
  }
}

/**
 * Generates a human-readable message about the determined mood.
 */
export function getMoodMessage(finalMood, timeMood, weatherMood, computedEmotion) {
    let message = `We've chosen a **${finalMood}** mood for you.`;
    
    if (finalMood === timeMood) {
        message = `It's **${timeMood.toLowerCase()}** time!`;
    } else if (finalMood === weatherMood) {
        message = `The **${weatherMood.toLowerCase()}** environment suggests a perfect time to watch...`;
    } else if (computedEmotion && finalMood === EMOTION_TO_MOOD[computedEmotion]) {
        message = `Your **${computedEmotion}** emotional profile suggests a **${finalMood}** watch!`;
    }

    if (finalMood === 'Cozy') {
        message += " Grab a blanket and some comfort food!";
    } else if (finalMood === 'Energetic') {
        message += " Get ready for some high-octane action!";
    } else if (finalMood === 'Gloomy') {
        message += " Dive into a thrilling Mystery.";
    }

    return message;
}


// Main function that combines all factors to determine the final recommendation
export async function getRecommendedQuery() {
  const timeMood = getTimeOfDayMood();           
  const weatherMood = getWeatherBasedMood(); 
  const computedEmotion = getUserEmotionProfile();  

  let finalMood = timeMood; 

  // 50% chance of using Emotional Profile if available
  if (computedEmotion && computedEmotion !== 'neutral') { 
    if (Math.random() < 0.5) { 
      finalMood = EMOTION_TO_MOOD[computedEmotion] || finalMood;
    }
  }

  // If the profile didn't win, blend time with environment
  if (finalMood === timeMood && timeMood !== weatherMood) {
    finalMood = weatherMood;
  }
  
  // Final check - ensure of a valid mood // default to 'Relaxed'
  const finalQueryMood = MOOD_TO_QUERY[finalMood] ? finalMood : 'Relaxed'; 

  const moodMessage = getMoodMessage(finalQueryMood, timeMood, weatherMood, computedEmotion);

  const queryInfo = MOOD_TO_QUERY[finalQueryMood];
  
  return { 
    ...queryInfo,
    mood: finalQueryMood,
    recommendationType: 'Genre', 
    moodMessage: moodMessage
  };
}
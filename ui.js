// ui.js
import { addFavorite } from "./favorites.js"; // Import the function needed to add a show to the local storage favorites list

export function clearResults() {
const results = document.getElementById("results");
const existingHeader = results.querySelector('.mood-header');
results.innerHTML = "";
if (existingHeader) existingHeader.remove(); // If the header existed, removing it here ensures the space is totally clean
}
export function showMessage(msg) {
const results = document.getElementById("results");
const existingHeader = results.querySelector('.mood-header'); // Remove any existing mood header before showing a plain message
if (existingHeader) existingHeader.remove();
results.innerHTML = `<p style="width: 100%; text-align: center; padding-top: 50px;">${msg}</p>`; // Display the message centered in a paragraph tag
}

export function renderMovies(shows) {
const results = document.getElementById("results");
// Preserve the mood-header if it exists
const header = results.querySelector('.mood-header');
// Clear only the movie cards below the header
const elementsToRemove = Array.from(results.children).filter(el => !el.classList.contains('mood-header'));
elementsToRemove.forEach(el => el.remove());

// If the results cleared, ensure the mood header is still prepended if it was saved
if (header) {
results.prepend(header);
}

shows.forEach((show) => { // Loop through each TV show and create its HTML card
const el = document.createElement("div");
el.classList.add("movie");

const poster = show.poster_path // Determine the poster URL or use a placeholder image if no poster exists
? `https://image.tmdb.org/t/p/w500${show.poster_path}`
: `https://via.placeholder.com/200x300?text=${encodeURIComponent("No Image")}`;
// Construct the inner HTML for the TV show card, important
el.innerHTML = `
<img src="${poster}" alt="${show.name}" />
<h3>${show.name}</h3>
<p>${show.first_air_date || "N/A"}</p>
<button class="fav-btn" data-id="${show.id}" data-name="${show.name}">⭐ Favorite</button>
`;

el.querySelector('.fav-btn').addEventListener('click', () => {
addFavorite(show);
alert(`"${show.name}" added to favorites! Check your "My Favorites" page.`);
});

results.appendChild(el);
});
}
// =============================================================
// 3.06 Reviews: Maple Street Bakery (STARTER)
// We build this together. Type each step as we go.
// =============================================================

const API = "https://script.google.com/macros/s/AKfycbzlO8eyg5HG7DMs55szgQfkBRXjmgNUIQUzJ7PDYkT-RgqLAzRX1Q-vUVmLsxwtI81Tmg/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");


// ---------------------------------------------------------------
// Helpers (already done for you)
// ---------------------------------------------------------------

// Anyone can type anything into the form, even HTML tags.
// clean() turns < and > into plain text so tags can't run on our page.
function clean(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// 4 becomes "★★★★☆"
function stars(rating) {
  const count = Math.min(5, Math.max(0, Math.round(rating) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;   // "success" or "error"
}


// ---------------------------------------------------------------
// STEP 1: GET the reviews
//   async function loadReviews()
// ---------------------------------------------------------------
async function loadReviews() {
  const response = await fetch(API);
  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
  return await response.json();
}


// ---------------------------------------------------------------
// STEP 2: show the reviews on the page
//   function showReviews(reviews)
//   async function startReviews()
// ---------------------------------------------------------------

function showReviews(reviews) {
  if (reviews.length === 0) {
    summary.textContent = "";
    reviewsBox.innerHTML = "<p>No reviews yet. Leave us one!</p>";
    return;
  }

  // avg rating
  let total = 0;
  reviews.forEach(function (review) {
    total = total + review.rating;
  });

  const average = (total / reviews.length).toFixed(1);
  summary.textContent = average + " out of 5 | " + reviews.length + " reviews";

  // review cards
  let html = "";
  reviews.forEach(function (review) {
    html += `
  <article class="review">
    <h3>${clean(review.name)} <span class="stars">${stars(review.rating)}</span></h3>
    <p>${clean(review.comment)}</p>
    <p class="date">${clean(review.date)}</p>
  </article>`;
  });
  reviewsBox.innerHTML = html;
}

async function startReviews() {
  reviewsBox.innerHTML = "<p>Loading reviews...</p>";
  try {
    const reviews = await loadReviews();
    showReviews(reviews);
  } catch (error) {
    console.log(error);
    showMessage("Error loading reviews: " + error.message, "error");
    reviewsBox.innerHTML = "<p>Sorry, we couldn't load the data. Please try again later.</p>";
  }
}

// ---------------------------------------------------------------
// STEP 3: POST one new review
//   async function sendReview(review)
// ---------------------------------------------------------------
async function sendReview(review) {
  const response = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(review)
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  return await response.json();
}

// ---------------------------------------------------------------
// STEP 4: the form: check it, send it, then GET the list again
//   async function postReview(event)
// ---------------------------------------------------------------
async function postReview(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const rating = Number(document.getElementById("rating").value);
  const comment = document.getElementById("comment").value.trim();

  if (!name || !rating || rating < 1 || rating > 5 || !comment) {
    showMessage("Please enter a name, 1-5 star rating, and comment.", "error");
    return;
  }

  submitButton.disabled = true;
  showMessage("Posting review...", "success");

  try {
    const result = await sendReview({ name, rating, comment });
    if (result.result !== "success") {
      throw new Error(result.message || "Could not post review.");
    }

    form.reset();
    showMessage("Thanks," + review.name + "! Your review was posted.", "success");
    await startReviews();
  } catch (error) {
    console.error(error);
    showMessage("Error posting review: " + error.message, "error");
  } finally {
    submitButton.disabled = false;
  }
}

// ---------------------------------------------------------------
// Start it up (uncomment as we finish each step)
// ---------------------------------------------------------------
startReviews();
form.addEventListener("submit", postReview);

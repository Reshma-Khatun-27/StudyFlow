/**
 * StudyFlow — Smart Student Dashboard
 * JavaScript File (js/app.js)
 * 
 * Clean, modular, and beginner-friendly JavaScript setup.
 * Handles initial page load, greeting logic, and date display.
 */

// Wait until the DOM (Document Object Model) is fully loaded before executing scripts
document.addEventListener("DOMContentLoaded", () => {
  console.log("StudyFlow — Smart Student Dashboard initialized successfully.");

  // Initialize basic UI dynamic elements
  initCurrentDate();
  initTimeGreeting();
});

/**
 * Formats and displays the current date in the header
 */
function initCurrentDate() {
  const dateElement = document.getElementById("currentDate");
  if (!dateElement) return;

  const now = new Date();
  const options = {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  };

  dateElement.textContent = now.toLocaleDateString("en-US", options);
}

/**
 * Sets a dynamic greeting message based on the user's current time of day
 */
function initTimeGreeting() {
  const greetingElement = document.getElementById("greetingTag");
  if (!greetingElement) return;

  const currentHour = new Date().getHours();
  let greeting = "Welcome";

  if (currentHour < 12) {
    greeting = "Good Morning";
  } else if (currentHour < 18) {
    greeting = "Good Afternoon";
  } else {
    greeting = "Good Evening";
  }

  greetingElement.textContent = `${greeting} • Ready to Study?`;
}

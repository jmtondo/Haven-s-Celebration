/* =========================================
   HAVEN'S PRINCESS INVITATION
   JavaScript Functionality
   ========================================= */

/* 1. LIVE COUNTDOWN */

const eventDate = new Date("December 27, 2026 00:00:00").getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = eventDate - now;

  const daysElement = document.getElementById("days");
  const hoursElement = document.getElementById("hours");
  const minutesElement = document.getElementById("minutes");
  const secondsElement = document.getElementById("seconds");

  if (distance <= 0) {
    const countdownContainer = document.getElementById("countdown-container");

    if (countdownContainer) {
      countdownContainer.innerHTML = "<h3>It's Haven's Special Day! 🎂</h3>";
    }

    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  if (daysElement) daysElement.textContent = days;
  if (hoursElement) hoursElement.textContent = hours;
  if (minutesElement) minutesElement.textContent = minutes;
  if (secondsElement) secondsElement.textContent = seconds;
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* 2. GOOGLE SHEETS CONNECTION */

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz355E6_PruanPR-pal5mABhu936BaY20-66ViJmJzI4JkI_cm-FgxMX_zfbxgXt2x8Dg/exec";

/* 3. INVITATION CODE VALIDATION */

// Get the invitation code from the website URL.
// Example: yourwebsite.com/?code=HAVEN001

const urlParameters = new URLSearchParams(window.location.search);
const invitationCode = (urlParameters.get("code") || "").trim();

let invitationIsValid = false;
let maximumGuests = 0;
let invitationAccess = "";

const rsvpForm = document.getElementById("rsvp-form");
const rsvpMessage = document.getElementById("rsvp-message");
const guestCountInput = document.getElementById("guest-count");

// Prevent RSVP submission until the invitation is validated.
if (rsvpForm) {
  const submitButton = rsvpForm.querySelector(
    'button[type="submit"], input[type="submit"]',
  );

  if (submitButton) {
    submitButton.disabled = true;
  }
}

function showInvitationError(message) {
  invitationIsValid = false;

  if (rsvpMessage) {
    rsvpMessage.textContent = message;
  }

  if (rsvpForm) {
    const submitButton = rsvpForm.querySelector(
      'button[type="submit"], input[type="submit"]',
    );

    if (submitButton) {
      submitButton.disabled = true;
    }
  }

  console.error("Invitation validation:", message);
}

// Handle the response from Google Apps Script.
window.handleInvitationValidation = function (result) {
  if (!result || !result.success) {
    showInvitationError(
      result?.message || "Your invitation could not be verified.",
    );
    return;
  }

  const accessType = String(result.accessType || "").trim();

  if (!["Both", "Reception Only"].includes(accessType)) {
    showInvitationError("Your invitation has an invalid access type.");
    return;
  }

  const maxGuests = Number(result.maxGuests);

  if (!Number.isInteger(maxGuests) || maxGuests < 1) {
    showInvitationError("Your invitation has an invalid guest limit.");
    return;
  }

  // Save the validated invitation information.
  invitationIsValid = true;
  maximumGuests = maxGuests;
  invitationAccess = accessType;

  // Apply the maximum number of guests allowed.
  if (guestCountInput) {
    guestCountInput.max = maximumGuests;
  }

  // Show or hide event details depending on invitation access.
  const baptismElements = document.querySelectorAll(
    '[data-event-access="baptism"]',
  );

  baptismElements.forEach(function (element) {
    if (invitationAccess === "Reception Only") {
      element.style.display = "none";
    } else {
      element.style.display = "";
    }
  });

  // Enable RSVP submission after successful validation.
  if (rsvpForm) {
    const submitButton = rsvpForm.querySelector(
      'button[type="submit"], input[type="submit"]',
    );

    if (submitButton) {
      submitButton.disabled = false;
    }
  }

  if (rsvpMessage) {
    rsvpMessage.textContent = "";
  }

  console.log("Invitation successfully validated.");
  console.log("Access type:", invitationAccess);
  console.log("Maximum guests:", maximumGuests);
};

// Check whether an invitation code exists.
if (!invitationCode) {
  showInvitationError(
    "Please open your personal invitation link to access the RSVP.",
  );
} else {
  // Request invitation validation from Google Apps Script.
  const validationScript = document.createElement("script");

  validationScript.src =
    GOOGLE_SCRIPT_URL +
    "?code=" +
    encodeURIComponent(invitationCode) +
    "&callback=handleInvitationValidation";

  validationScript.onerror = function () {
    showInvitationError(
      "Unable to verify your invitation. Please refresh and try again.",
    );
  };

  document.body.appendChild(validationScript);
}

/* 4. GOOGLE SHEETS RSVP SUBMISSION */

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Make sure the invitation has been validated.
    if (!invitationIsValid) {
      showInvitationError(
        "Your invitation must be verified before submitting your RSVP.",
      );
      return;
    }

    const guestName = document.getElementById("guest-name").value.trim();

    const guestCount = Number(document.getElementById("guest-count").value);

    const attendanceValue = document.getElementById("attendance").value;

    const message = document.getElementById("rsvp-message");

    const submitButton = rsvpForm.querySelector(
      'button[type="submit"], input[type="submit"]',
    );

    // Validate form fields.
    if (
      !guestName ||
      !attendanceValue ||
      !Number.isInteger(guestCount) ||
      guestCount < 1
    ) {
      message.textContent = "Please complete all fields correctly.";
      return;
    }

    // Check the invitation's guest limit.
    if (guestCount > maximumGuests) {
      message.textContent = `Your invitation allows a maximum of ${maximumGuests} guest(s).`;
      return;
    }

    // Convert the existing Yes/No values.
    const attendance =
      attendanceValue === "Yes"
        ? "Attending"
        : attendanceValue === "No"
          ? "Not attending"
          : "";

    if (!attendance) {
      message.textContent = "Please select your attendance.";
      return;
    }

    // Prepare RSVP information.
    const rsvpData = {
      guestName: guestName,
      guestCount: guestCount,
      attendance: attendance,
      invitationCode: invitationCode,
    };

    // Prevent duplicate submissions.
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    message.textContent = "Submitting your RSVP...";

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(rsvpData),
      });

      // A no-cors response cannot confirm the spreadsheet entry.
      if (attendance === "Attending") {
        message.textContent = `Thank you, ${guestName}! We look forward to seeing you! ♡`;
      } else {
        message.textContent = `Thank you for letting us know, ${guestName}. ♡`;
      }

      rsvpForm.reset();
    } catch (error) {
      console.error("RSVP submission error:", error);

      message.textContent =
        "Something went wrong while sending your RSVP. Please try again.";
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit RSVP";
      }
    }
  });
}

/* 5. SMOOTH NAVIGATION */

const navigationLinks = document.querySelectorAll(".navbar nav a");

navigationLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    const target = document.querySelector(link.getAttribute("href"));

    if (target) {
      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
      });
    }
  });
});

/* 6. WELCOME ANIMATION */

window.addEventListener("load", function () {
  console.log("Welcome to Haven Elise A. Reyes's Princess Celebration! ♡");
});

/* 7. CASTLE ENTRANCE ANIMATION */

const enterButton = document.getElementById("enter-castle");
const castleIntro = document.getElementById("castle-intro");
const castleEntrance = document.querySelector(".castle-entrance");

if (enterButton && castleIntro && castleEntrance) {
  enterButton.addEventListener("click", function () {
    // Prevent repeated clicks.
    enterButton.disabled = true;

    // Open castle doors.
    castleEntrance.classList.add("castle-doors-open");

    // Hide the intro after the door animation.
    setTimeout(function () {
      castleIntro.classList.add("hidden");

      setTimeout(function () {
        castleIntro.style.display = "none";
      }, 1000);
    }, 1800);
  });
}

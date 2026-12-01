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

/* 2. BACKGROUND MUSIC */

const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");

let musicStarted = false;

if (backgroundMusic) {
  backgroundMusic.volume = 0.3;
  backgroundMusic.loop = true;
}

function updateMusicButton() {
  if (!backgroundMusic || !musicToggle) return;

  if (!backgroundMusic.paused) {
    musicToggle.textContent = "♫";
    musicToggle.classList.add("playing");
    musicToggle.setAttribute("aria-label", "Pause background music");
    musicToggle.title = "Pause background music";
  } else {
    musicToggle.textContent = "♪";
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-label", "Play background music");
    musicToggle.title = "Play background music";
  }
}

function startBackgroundMusic() {
  if (!backgroundMusic) return;

  const playPromise = backgroundMusic.play();

  if (playPromise !== undefined) {
    playPromise
      .then(function () {
        musicStarted = true;
        updateMusicButton();
      })
      .catch(function (error) {
        console.warn("Background music could not start:", error);
        updateMusicButton();
      });
  } else {
    musicStarted = true;
    updateMusicButton();
  }
}

function pauseBackgroundMusic() {
  if (!backgroundMusic) return;

  backgroundMusic.pause();
  updateMusicButton();
}

// Music button: Play or pause.
if (musicToggle && backgroundMusic) {
  musicToggle.addEventListener("click", function () {
    if (backgroundMusic.paused) {
      startBackgroundMusic();
    } else {
      pauseBackgroundMusic();
    }
  });

  updateMusicButton();
}

/* 3. GOOGLE SHEETS CONNECTION */

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz355E6_PruanPR-pal5mABhu936BaY20-66ViJmJzI4JkI_cm-FgxMX_zfbxgXt2x8Dg/exec";

/* 4. STANDARD INVITATION ACCESS */

// Both Events:
// https://havens-invitation.netlify.app/?access=both

// Reception Only:
// https://havens-invitation.netlify.app/?access=reception

const urlParameters = new URLSearchParams(window.location.search);

const accessParameter = (urlParameters.get("access") || "")
  .trim()
  .toLowerCase();

const invitationIsValid = ["both", "reception"].includes(accessParameter);

const invitationAccess =
  accessParameter === "both"
    ? "Both"
    : accessParameter === "reception"
      ? "Reception Only"
      : "";

const MAXIMUM_GUESTS = 2;

const rsvpForm = document.getElementById("rsvp-form");
const rsvpMessage = document.getElementById("rsvp-message");
const guestCountInput = document.getElementById("guest-count");

/* 5. APPLY INVITATION ACCESS */

function showInvitationError(message) {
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

  console.error("Invitation access:", message);
}

function applyInvitationAccess() {
  if (!invitationIsValid) {
    showInvitationError(
      "Please open the correct invitation link to access the RSVP.",
    );
    return;
  }

  // Set the guest limit.
  if (guestCountInput) {
    guestCountInput.max = MAXIMUM_GUESTS;
    guestCountInput.min = 1;
  }

  // Hide baptism-related content for reception-only guests.
  const baptismElements = document.querySelectorAll(
    '[data-event-access="baptism"]',
  );

  baptismElements.forEach(function (element) {
    element.style.display = invitationAccess === "Reception Only" ? "none" : "";
  });

  // Update the hero heading.
  const heroHeading = document.querySelector(".hero-content h2");

  if (heroHeading) {
    heroHeading.textContent =
      invitationAccess === "Reception Only"
        ? "1st Birthday Celebration"
        : "1st Birthday & Holy Baptism";
  }

  // Update the celebration section heading.
  const celebrationHeading = document.querySelector("#celebration h2");

  if (celebrationHeading) {
    celebrationHeading.textContent =
      invitationAccess === "Reception Only"
        ? "A Beautiful Birthday Celebration"
        : "Two Beautiful Celebrations";
  }

  // Update the details section description.
  const detailsDescription = document.querySelector(
    "#details .section-heading > p:last-child",
  );

  if (detailsDescription) {
    detailsDescription.textContent =
      invitationAccess === "Reception Only"
        ? "Join us for a special birthday celebration."
        : "Two beautiful celebrations, one unforgettable day.";
  }

  // Enable RSVP after checking the access parameter.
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

  console.log("Invitation access applied:", invitationAccess);
}

applyInvitationAccess();

/* 6. GOOGLE SHEETS RSVP SUBMISSION */

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!invitationIsValid) {
      showInvitationError(
        "Your invitation link is invalid. Please use the correct link.",
      );
      return;
    }

    const guestName = document.getElementById("guest-name").value.trim();

    const guestCount = Number(guestCountInput.value);

    const attendanceValue = document.getElementById("attendance").value;

    const submitButton = rsvpForm.querySelector(
      'button[type="submit"], input[type="submit"]',
    );

    // Validate the form.
    if (!guestName || !attendanceValue) {
      rsvpMessage.textContent = "Please complete all fields.";
      return;
    }

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > MAXIMUM_GUESTS
    ) {
      rsvpMessage.textContent =
        "Each invitation allows a maximum of 2 attendees, including the invited guest.";
      return;
    }

    const attendance =
      attendanceValue === "Yes"
        ? "Attending"
        : attendanceValue === "No"
          ? "Not attending"
          : "";

    if (!attendance) {
      rsvpMessage.textContent = "Please select your attendance.";
      return;
    }

    // Prepare RSVP information.
    const rsvpData = {
      guestName: guestName,
      guestCount: guestCount,
      attendance: attendance,
      accessType: invitationAccess,
    };

    // Prevent duplicate submissions.
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    rsvpMessage.textContent = "Submitting your RSVP...";

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(rsvpData),
      });

      // The no-cors response cannot confirm the spreadsheet entry.
      if (attendance === "Attending") {
        rsvpMessage.textContent = `Thank you, ${guestName}! We look forward to seeing you! ♡`;
      } else {
        rsvpMessage.textContent = `Thank you for letting us know, ${guestName}. ♡`;
      }

      rsvpForm.reset();
    } catch (error) {
      console.error("RSVP submission error:", error);

      rsvpMessage.textContent =
        "Something went wrong while sending your RSVP. Please try again.";
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Submit RSVP ♡";
      }
    }
  });
}

/* 7. SMOOTH NAVIGATION */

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

/* 8. WELCOME ANIMATION */

window.addEventListener("load", function () {
  console.log("Welcome to Haven Elise A. Reyes's Princess Celebration! ♡");
});

/* 9. CASTLE ENTRANCE ANIMATION */

const enterButton = document.getElementById("enter-castle");
const castleIntro = document.getElementById("castle-intro");
const castleEntrance = document.querySelector(".castle-entrance");

if (enterButton && castleIntro && castleEntrance) {
  enterButton.addEventListener("click", function () {
    enterButton.disabled = true;

    // Start the background music as the castle doors open.
    if (backgroundMusic && !musicStarted) {
      startBackgroundMusic();
    }

    // Open the castle doors immediately.
    castleEntrance.classList.add("castle-doors-open");

    // Hide the introduction after the animation.
    setTimeout(function () {
      castleIntro.classList.add("hidden");

      setTimeout(function () {
        castleIntro.style.display = "none";
      }, 1000);
    }, 1800);
  });
}

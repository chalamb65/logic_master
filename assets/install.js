
let installPrompt = null;

// Capture the browser's installation event
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});

// Create the installation popup
function showInstallPopup() {
  if (localStorage.getItem("db-install-dismissed")) return;

  const popup = document.createElement("div");

  popup.id = "db-install-popup";

  popup.innerHTML = `
    <div class="db-install-card">
      <button class="db-install-close" aria-label="Close">&times;</button>

      <div class="db-install-icon">🎓</div>

      <h2>Get Digi-Bridge App!</h2>

      <p>
        Practice Logic anytime, anywhere.
        Install Digi-Bridge for quick access
        and offline learning.
      </p>

      <button class="db-install-button">
        Install App
      </button>

      <small class="db-install-note">
        Learn • Practice • Improve
      </small>
    </div>
  `;

  const style = document.createElement("style");

  style.textContent = `
    #db-install-popup {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.65);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .db-install-card {
      position: relative;
      background: #101827;
      color: white;
      padding: 30px 24px;
      border-radius: 20px;
      text-align: center;
      max-width: 360px;
      width: 100%;
      box-shadow: 0 15px 50px rgba(0,0,0,.4);
    }

    .db-install-icon {
      font-size: 45px;
      margin-bottom: 12px;
    }

    .db-install-card h2 {
      margin: 10px 0;
      color: #60a5fa;
    }

    .db-install-card p {
      color: #cbd5e1;
      line-height: 1.6;
    }

    .db-install-button {
      width: 100%;
      padding: 14px;
      margin-top: 15px;
      border: none;
      border-radius: 10px;
      background: #2563eb;
      color: white;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
    }

    .db-install-close {
      position: absolute;
      top: 12px;
      right: 15px;
      border: none;
      background: transparent;
      color: white;
      font-size: 25px;
      cursor: pointer;
    }

    .db-install-note {
      display: block;
      margin-top: 18px;
      color: #94a3b8;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(popup);

  // Close popup
  popup.querySelector(".db-install-close").onclick = () => {
    popup.remove();
    localStorage.setItem("db-install-dismissed", "yes");
  };

  // Installation button
  popup.querySelector(".db-install-button").onclick = async () => {
    if (!installPrompt) {
      alert(
        "To install Digi-Bridge, open your browser menu and select Install this site as an app."
      );
      return;
    }

    installPrompt.prompt();

    const result = await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      popup.remove();
    }

    installPrompt = null;
  };
}

// Show popup after the website loads
window.addEventListener("load", () => {
  setTimeout(showInstallPopup, 1500);
});

// Detect successful installation
window.addEventListener("appinstalled", () => {
  localStorage.setItem("db-install-dismissed", "yes");
});

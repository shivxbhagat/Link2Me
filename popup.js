document.addEventListener("DOMContentLoaded", () => {
	const setupView = document.getElementById("setup-view");
	const mainView = document.getElementById("main-view");
	const webhookInput = document.getElementById("webhook");
	const saveButton = document.getElementById("save");
	const sendButton = document.getElementById("send");
	const changeButton = document.getElementById("change");
	const statusEl = document.getElementById("status");

	// Load stored webhook
	chrome.storage.sync.get("webhookUrl", (data) => {
		if (data.webhookUrl) {
			setupView.style.display = "none";
			mainView.style.display = "block";
		}
	});

	// Save webhook
	saveButton.addEventListener("click", () => {
		const url = webhookInput.value.trim();
		if (url) {
			chrome.storage.sync.set({ webhookUrl: url }, () => {
				setupView.style.display = "none";
				mainView.style.display = "block";
				statusEl.textContent = "Destination saved!";
			});
		}
	});

	// Send current tab Title + URL
	sendButton.addEventListener("click", () => {
		chrome.storage.sync.get("webhookUrl", (data) => {
			if (!data.webhookUrl) {
				statusEl.textContent = "No destination set!";
				return;
			}

			chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
				const currentUrl = tabs[0].url;
				const tabTitle = tabs[0].title;

				// Format: TabTitle - URL
				const message = `${tabTitle} - ${currentUrl}`;

				fetch(data.webhookUrl, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ content: message }),
				})
					.then(() => {
						statusEl.textContent = "Link sent successfully!";
					})
					.catch(() => {
						statusEl.textContent = "Error sending link.";
					});
			});
		});
	});

	// Change destination
	changeButton.addEventListener("click", () => {
		setupView.style.display = "block";
		mainView.style.display = "none";
	});
});

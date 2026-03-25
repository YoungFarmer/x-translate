document.getElementById("openOptions").addEventListener("click", async () => {
  await chrome.runtime.openOptionsPage();
});

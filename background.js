// Show the welcome and practice page once, right after installing.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'practice.html' });
});

const API_KEY_STORAGE = "stillframe.youtubeApiKey";
const SAVED_STORAGE = "stillframe.savedVideos";
const HISTORY_STORAGE = "stillframe.watchHistory";
const API_BASE = "https://www.googleapis.com/youtube/v3";
const FEATURED_VIDEOS = [
  {
    id: "MxIEUzBJn8U",
    title: "Gehra Hua - 8K Video",
    channel: "Saregama Music",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/MxIEUzBJn8U/hqdefault.jpg",
  },
  {
    id: "eTl-FnVvGu0",
    title: "Vaaste - 8K Video Song",
    channel: "T-Series",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/eTl-FnVvGu0/hqdefault.jpg",
  },
  {
    id: "FYTw_evGwpY",
    title: "Garmi - 8K Video Song",
    channel: "T-Series",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/FYTw_evGwpY/hqdefault.jpg",
  },
  {
    id: "-YGehldC-PA",
    title: "Taras - 8K Video",
    channel: "Zee Music Company",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/-YGehldC-PA/hqdefault.jpg",
  },
  {
    id: "YE7VzlLtp-4",
    title: "Big Buck Bunny",
    channel: "Blender",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/YE7VzlLtp-4/hqdefault.jpg",
  },
  {
    id: "eRsGyueVLvQ",
    title: "Sintel - Open Movie by Blender Foundation",
    channel: "Blender",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/eRsGyueVLvQ/hqdefault.jpg",
  },
  {
    id: "5qap5aO4i9A",
    title: "lofi hip hop radio - beats to relax/study to",
    channel: "Lofi Girl",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg",
  },
  {
    id: "17jymDn0W6U",
    title: "The Known Universe by AMNH",
    channel: "American Museum of Natural History",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/17jymDn0W6U/hqdefault.jpg",
  },
  {
    id: "arj7oStGLkU",
    title: "Inside the Mind of a Master Procrastinator",
    channel: "TED",
    publishedAt: "",
    thumbnail: "https://i.ytimg.com/vi/arj7oStGLkU/hqdefault.jpg",
  },
];

const elements = {
  breadcrumbCurrent: document.querySelector("#breadcrumbCurrent"),
  closeSettingsButton: document.querySelector("#closeSettingsButton"),
  mobileSettingsButton: document.querySelector("#mobileSettingsButton"),
  navItems: [...document.querySelectorAll(".nav-item")],
  playerChannel: document.querySelector("#playerChannel"),
  playerFrame: document.querySelector("#playerFrame"),
  playerPanel: document.querySelector("#playerPanel"),
  playerDescription: document.querySelector("#playerDescription"),
  playerSaveButton: document.querySelector("#playerSaveButton"),
  playerTitle: document.querySelector("#playerTitle"),
  quickSearchButtons: [...document.querySelectorAll("[data-query]")],
  relatedList: document.querySelector("#relatedList"),
  resultsGrid: document.querySelector("#resultsGrid"),
  resultsHeading: document.querySelector("#resultsHeading"),
  resultsKicker: document.querySelector("#resultsKicker"),
  resultsSection: document.querySelector("#resultsSection"),
  savedCount: document.querySelector("#savedCount"),
  historyCount: document.querySelector("#historyCount"),
  suggestionsTitle: document.querySelector("#suggestionsTitle"),
  playlistCard: document.querySelector("#playlistCard"),
  playPlaylistButton: document.querySelector("#playPlaylistButton"),
  openPlaylistLink: document.querySelector("#openPlaylistLink"),
  searchForm: document.querySelector("#searchForm"),
  searchInput: document.querySelector("#searchInput"),
  settingsButton: document.querySelector("#settingsButton"),
  settingsDialog: document.querySelector("#settingsDialog"),
  settingsForm: document.querySelector("#settingsForm"),
  apiKeyInput: document.querySelector("#apiKeyInput"),
  removeKeyButton: document.querySelector("#removeKeyButton"),
  sortControl: document.querySelector("#sortControl"),
  sortSelect: document.querySelector("#sortSelect"),
  statusMessage: document.querySelector("#statusMessage"),
  youtubeLink: document.querySelector("#youtubeLink"),
};

let activeView = "search";
let currentVideo = null;
let currentPlaylistId = null;
let currentQuery = "";
let requestController = null;
let videos = FEATURED_VIDEOS;
let savedVideos = loadSavedVideos();
let historyVideos = loadHistory();

function loadSavedVideos() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVED_STORAGE) || "[]");
    return Array.isArray(stored)
      ? stored.filter((video) => video && typeof video.id === "string")
      : [];
  } catch (error) {
    console.error("Could not read the saved-video list from local storage.", error);
    return [];
  }
}

function loadHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(HISTORY_STORAGE) || "[]");
    return Array.isArray(stored)
      ? stored.filter((video) => video && typeof video.id === "string").slice(0, 12)
      : [];
  } catch (error) {
    console.error("Could not read watch history from local storage.", error);
    return [];
  }
}

function persistSavedVideos() {
  localStorage.setItem(SAVED_STORAGE, JSON.stringify(savedVideos));
  updateSavedCount();
}

function persistHistory() {
  localStorage.setItem(HISTORY_STORAGE, JSON.stringify(historyVideos));
  updateHistoryCount();
}

function updateHistoryCount() {
  elements.historyCount.textContent = String(historyVideos.length);
  elements.historyCount.hidden = historyVideos.length === 0;
}

function updateSavedCount() {
  elements.savedCount.textContent = String(savedVideos.length);
  elements.savedCount.hidden = savedVideos.length === 0;
}

function recordHistory(video) {
  const entry = { ...video, watchedAt: new Date().toISOString() };
  historyVideos = [entry, ...historyVideos.filter((item) => item.id !== video.id)].slice(0, 12);
  persistHistory();
}

function setStatus(message, state = "default") {
  elements.statusMessage.className = `status-message${state === "default" ? "" : ` is-${state}`}`;
  elements.statusMessage.replaceChildren();

  const icon = document.createElement("span");
  icon.className = state === "loading" ? "status-spinner" : "status-sparkle";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = state === "error" ? "!" : "✳";

  const text = document.createElement("span");
  text.textContent = message;
  elements.statusMessage.append(icon, text);
  elements.statusMessage.hidden = false;
  elements.resultsSection.setAttribute("aria-busy", String(state === "loading"));
}

function setLoading(message) {
  setStatus(message, "loading");
}

function parseYouTubeLink(input) {
  let url;
  try {
    const normalizedInput = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `https://${input}`;
    url = new URL(normalizedInput);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtu.be") {
    return {
      videoId: url.pathname.split("/").filter(Boolean)[0] || null,
      playlistId: url.searchParams.get("list"),
    };
  }
  if (!["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) return null;

  const pathMatch = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
  return {
    videoId: url.pathname === "/watch" ? url.searchParams.get("v") : pathMatch?.[1] || null,
    playlistId: url.searchParams.get("list"),
  };
}

function validVideoId(id) {
  return typeof id === "string" && /^[A-Za-z0-9_-]{11}$/.test(id);
}

function validPlaylistId(id) {
  return typeof id === "string" && /^[A-Za-z0-9_-]{10,100}$/.test(id);
}

function openSettings() {
  elements.apiKeyInput.value = localStorage.getItem(API_KEY_STORAGE) || "";
  elements.settingsDialog.showModal();
  elements.apiKeyInput.focus();
}

function renderVideos(items) {
  elements.resultsGrid.replaceChildren();
  elements.statusMessage.hidden = true;
  elements.resultsSection.setAttribute("aria-busy", "false");
  elements.sortControl.hidden = activeView !== "search" || !currentQuery;

  if (items.length === 0) {
    setStatus(
      activeView === "saved"
        ? "Your watch-later list is empty. Save a video from search results to keep it here."
        : activeView === "history"
          ? "Videos you play will appear here. Your recent history stays in this browser."
          : "No videos found. Try a different search.",
    );
    return;
  }

  const fragment = document.createDocumentFragment();
  items.forEach((video) => fragment.append(createVideoCard(video)));
  elements.resultsGrid.append(fragment);
}

function createVideoCard(video) {
  const card = document.createElement("article");
  card.className = "video-card";

  const thumbnailButton = document.createElement("button");
  thumbnailButton.className = "thumbnail-button";
  thumbnailButton.type = "button";
  thumbnailButton.setAttribute("aria-label", `Play ${video.title}`);

  const image = document.createElement("img");
  image.src = video.thumbnail;
  image.alt = "";
  image.loading = "lazy";
  image.referrerPolicy = "no-referrer";

  const playOverlay = document.createElement("span");
  playOverlay.className = "play-overlay";
  playOverlay.setAttribute("aria-hidden", "true");
  const playIcon = document.createElement("span");
  playIcon.className = "play-icon";
  playIcon.textContent = "▶";
  playOverlay.append(playIcon);
  thumbnailButton.append(image, playOverlay);
  thumbnailButton.addEventListener("click", () => playVideo(video));

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const avatar = document.createElement("span");
  avatar.className = "channel-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = (video.channel || "Y").trim().charAt(0).toUpperCase();

  const copy = document.createElement("div");
  copy.className = "video-copy";
  const title = document.createElement("h3");
  title.className = "video-title";
  title.textContent = video.title;
  const channel = document.createElement("div");
  channel.className = "video-channel";
  channel.textContent = video.channel || "YouTube";
  const date = document.createElement("div");
  date.className = "video-date";
  date.textContent = activeView === "history" && video.watchedAt
    ? `Watched ${formatDate(video.watchedAt)}`
    : video.publishedAt
      ? formatDate(video.publishedAt)
      : "";
  copy.append(title, channel, date);

  const saveButton = document.createElement("button");
  saveButton.className = `save-card-button${isSaved(video.id) ? " is-saved" : ""}`;
  saveButton.type = "button";
  saveButton.setAttribute("aria-label", isSaved(video.id) ? "Remove from watch later" : "Save to watch later");
  saveButton.setAttribute("aria-pressed", String(isSaved(video.id)));
  saveButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4v-15a1 1 0 0 1 1-1Z"></path></svg>';
  saveButton.addEventListener("click", () => toggleSaved(video));

  meta.append(avatar, copy, saveButton);
  card.append(thumbnailButton, meta);
  return card;
}

function currentContextVideos() {
  if (activeView === "saved") return savedVideos;
  if (activeView === "history") return historyVideos;
  return videos;
}

function renderRelatedVideos(video) {
  elements.relatedList.replaceChildren();
  elements.suggestionsTitle.textContent = activeView === "history" ? "From your history" : "More to explore";
  elements.playlistCard.hidden = !validPlaylistId(currentPlaylistId);
  if (currentPlaylistId) {
    elements.openPlaylistLink.href = `https://www.youtube.com/playlist?list=${encodeURIComponent(currentPlaylistId)}`;
  }

  const related = currentContextVideos()
    .filter((item) => item.id !== video?.id)
    .slice(0, 6);

  if (related.length === 0) {
    const empty = document.createElement("p");
    empty.className = "related-empty";
    empty.textContent = "Play more videos to build your suggestions.";
    elements.relatedList.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  related.forEach((item) => {
    const button = document.createElement("button");
    button.className = "related-video";
    button.type = "button";
    button.addEventListener("click", () => playVideo(item));

    const image = document.createElement("img");
    image.className = "related-thumbnail";
    image.src = item.thumbnail;
    image.alt = "";
    image.loading = "lazy";

    const copy = document.createElement("span");
    copy.className = "related-copy";
    const title = document.createElement("strong");
    title.textContent = item.title;
    const channel = document.createElement("small");
    channel.textContent = item.channel || "YouTube";
    copy.append(title, channel);
    button.append(image, copy);
    fragment.append(button);
  });
  elements.relatedList.append(fragment);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function isSaved(videoId) {
  return savedVideos.some((video) => video.id === videoId);
}

function toggleSaved(video) {
  if (isSaved(video.id)) {
    savedVideos = savedVideos.filter((item) => item.id !== video.id);
  } else {
    savedVideos = [video, ...savedVideos];
  }
  persistSavedVideos();

  if (activeView === "saved") showSavedVideos();
  else renderVideos(currentContextVideos());
  updatePlayerSaveButton();
}

function updatePlayerSaveButton() {
  if (!currentVideo) return;
  const saved = isSaved(currentVideo.id);
  elements.playerSaveButton.classList.toggle("is-saved", saved);
  elements.playerSaveButton.setAttribute("aria-pressed", String(saved));
  elements.playerSaveButton.querySelector("span").textContent = saved ? "Saved" : "Save";
}

function closePlayer() {
  currentVideo = null;
  currentPlaylistId = null;
  elements.playerPanel.hidden = true;
  elements.playerFrame.replaceChildren();
  elements.playerSaveButton.hidden = true;
  elements.playlistCard.hidden = true;
}

function playVideo(video, playlistId = video.playlistId) {
  if (!validVideoId(video.id)) {
    setStatus("That video link does not look valid. Use a standard YouTube video URL.", "error");
    return;
  }

  currentPlaylistId = validPlaylistId(playlistId) ? playlistId : null;
  currentVideo = { ...video, playlistId: currentPlaylistId };
  const iframe = document.createElement("iframe");
  const playerParams = new URLSearchParams({ autoplay: "1", rel: "0" });
  if (currentPlaylistId) playerParams.set("list", currentPlaylistId);
  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?${playerParams}`;
  iframe.title = video.title;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  elements.playerFrame.replaceChildren(iframe);
  elements.playerTitle.textContent = video.title;
  elements.playerChannel.textContent = video.channel || "Playing from YouTube";
  elements.playerDescription.textContent = video.description || "";
  elements.playerDescription.hidden = !video.description;
  elements.youtubeLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;
  if (currentPlaylistId) {
    elements.youtubeLink.href += `&list=${encodeURIComponent(currentPlaylistId)}`;
  }
  elements.playerSaveButton.hidden = false;
  elements.playerPanel.hidden = false;
  recordHistory(currentVideo);
  updatePlayerSaveButton();
  if (activeView === "history") renderVideos(historyVideos);
  renderRelatedVideos(currentVideo);
  elements.playerPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function playPlaylist(playlistId) {
  if (!validPlaylistId(playlistId)) {
    setStatus("That YouTube playlist link does not look valid.", "error");
    return;
  }

  currentVideo = null;
  currentPlaylistId = playlistId;
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=1&rel=0`;
  iframe.title = "YouTube playlist";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  elements.playerFrame.replaceChildren(iframe);
  elements.playerTitle.textContent = "YouTube playlist";
  elements.playerChannel.textContent = "Browse and play videos in this playlist";
  elements.playerDescription.textContent = "";
  elements.playerDescription.hidden = true;
  elements.playerSaveButton.hidden = true;
  elements.youtubeLink.href = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
  elements.playerPanel.hidden = false;
  renderRelatedVideos(null);
  elements.playerPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function videoFromApiItem(item) {
  const id = item?.id?.videoId;
  if (!validVideoId(id)) return null;
  return {
    id,
    title: item.snippet?.title || "Untitled video",
    channel: item.snippet?.channelTitle || "YouTube",
    description: item.snippet?.description || "",
    publishedAt: item.snippet?.publishedAt || "",
    thumbnail:
      item.snippet?.thumbnails?.high?.url ||
      item.snippet?.thumbnails?.medium?.url ||
      item.snippet?.thumbnails?.default?.url ||
      `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`,
  };
}

function renderSearchSkeletons() {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 6; index += 1) {
    const card = document.createElement("div");
    card.className = "skeleton-card";
    const thumbnail = document.createElement("div");
    thumbnail.className = "skeleton-thumbnail";
    const title = document.createElement("div");
    title.className = "skeleton-line";
    const channel = document.createElement("div");
    channel.className = "skeleton-line is-short";
    card.append(thumbnail, title, channel);
    fragment.append(card);
  }
  elements.resultsGrid.replaceChildren(fragment);
}

async function searchVideos(query) {
  requestController?.abort();
  currentQuery = query;
  activeView = "search";
  elements.searchInput.value = query;
  elements.resultsHeading.textContent = `Results for “${query}”`;
  elements.resultsHeading.append(createHeadingPeriod());
  elements.resultsKicker.textContent = "YOUR SEARCH";
  elements.sortControl.hidden = false;
  elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === "search"));
  elements.breadcrumbCurrent.textContent = "DISCOVER";
  elements.resultsGrid.replaceChildren();
  closePlayer();
  elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });

  const apiKey = localStorage.getItem(API_KEY_STORAGE)?.trim();
  if (!apiKey) {
    setStatus("Add a YouTube Data API key in Settings to search, or paste a YouTube link to play a video.", "error");
    openSettings();
    return;
  }

  setLoading(`Searching YouTube for “${query}”…`);
  renderSearchSkeletons();
  requestController = new AbortController();

  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "15",
    q: query,
    safeSearch: "moderate",
    videoEmbeddable: "true",
    order: elements.sortSelect.value,
    key: apiKey,
  });

  try {
    const response = await fetch(`${API_BASE}/search?${params}`, { signal: requestController.signal });
    const data = await response.json();
    if (!response.ok) {
      const apiError = data?.error?.message || `YouTube search failed (${response.status}).`;
      throw new Error(apiError);
    }

    videos = (data.items || []).map(videoFromApiItem).filter(Boolean);
    renderVideos(videos);
    if (videos.length) {
      elements.resultsHeading.textContent = `Results for “${query}”`;
      elements.resultsHeading.append(createHeadingPeriod());
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    elements.resultsGrid.replaceChildren();
    const message = error instanceof TypeError
      ? "Could not reach YouTube. Check your connection and try again."
      : error.message;
    setStatus(message, "error");
  }
}

function createHeadingPeriod() {
  const period = document.createElement("span");
  period.className = "heading-period";
  period.textContent = ".";
  return period;
}

function showSavedVideos() {
  requestController?.abort();
  activeView = "saved";
  elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === "saved"));
  elements.breadcrumbCurrent.textContent = "WATCH LATER";
  elements.resultsKicker.textContent = "YOUR PERSONAL COLLECTION";
  elements.resultsHeading.textContent = "Saved for a slower moment";
  elements.resultsHeading.append(createHeadingPeriod());
  elements.searchInput.value = "";
  elements.sortControl.hidden = true;
  closePlayer();
  renderVideos(savedVideos);
}

function showHistory() {
  requestController?.abort();
  activeView = "history";
  elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === "history"));
  elements.breadcrumbCurrent.textContent = "HISTORY";
  elements.resultsKicker.textContent = "RECENTLY PLAYED";
  elements.resultsHeading.textContent = "Pick up where you left off";
  elements.resultsHeading.append(createHeadingPeriod());
  elements.searchInput.value = "";
  elements.sortControl.hidden = true;
  closePlayer();
  renderVideos(historyVideos);
}

function submitSearch(value) {
  const query = value.trim();
  if (!query) return;

  const youtubeLink = parseYouTubeLink(query);
  if (youtubeLink) {
    const playlistId = validPlaylistId(youtubeLink.playlistId) ? youtubeLink.playlistId : null;
    if (validVideoId(youtubeLink.videoId)) {
      const video = {
        id: youtubeLink.videoId,
        title: "YouTube video",
        channel: "Playing from YouTube",
        playlistId,
        publishedAt: "",
        thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(youtubeLink.videoId)}/hqdefault.jpg`,
      };
      requestController?.abort();
      currentQuery = "";
      videos = FEATURED_VIDEOS;
      activeView = "search";
      elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === "search"));
      elements.breadcrumbCurrent.textContent = "DISCOVER";
      elements.sortControl.hidden = true;
      playVideo(video, playlistId);
      elements.resultsHeading.textContent = "Ready when you are";
      elements.resultsHeading.append(createHeadingPeriod());
      elements.resultsKicker.textContent = "PASTED VIDEO";
      elements.resultsGrid.replaceChildren();
      setStatus("Video loaded in the player above. Press play if it does not start automatically.");
      return;
    }

    if (playlistId) {
      requestController?.abort();
      currentQuery = "";
      videos = FEATURED_VIDEOS;
      activeView = "search";
      elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === "search"));
      elements.breadcrumbCurrent.textContent = "DISCOVER";
      elements.sortControl.hidden = true;
      playPlaylist(playlistId);
      elements.resultsHeading.textContent = "Playlist loaded";
      elements.resultsHeading.append(createHeadingPeriod());
      elements.resultsKicker.textContent = "FROM YOUTUBE";
      elements.resultsGrid.replaceChildren();
      elements.statusMessage.hidden = true;
      return;
    }

    setStatus("That YouTube link does not contain a valid video or playlist.", "error");
    return;
  }

  if (/^(https?:\/\/)?(www\.)?(youtube\.com|m\.youtube\.com|music\.youtube\.com|youtu\.be)\//i.test(query)) {
    setStatus("That YouTube link does not look valid. Paste a YouTube watch or playlist URL.", "error");
    return;
  }

  searchVideos(query);
}

elements.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitSearch(elements.searchInput.value);
});

elements.quickSearchButtons.forEach((button) => {
  button.addEventListener("click", () => submitSearch(button.dataset.query));
});

elements.sortSelect.addEventListener("change", () => {
  if (currentQuery) searchVideos(currentQuery);
});

elements.navItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (item.dataset.view === "saved") {
      showSavedVideos();
    } else if (item.dataset.view === "history") {
      showHistory();
    } else {
      activeView = "search";
      elements.navItems.forEach((navItem) => navItem.classList.toggle("is-active", navItem === item));
      elements.breadcrumbCurrent.textContent = "DISCOVER";
      elements.resultsKicker.textContent = currentQuery ? "YOUR SEARCH" : "HAND-PICKED TO GET YOU STARTED";
      elements.resultsHeading.textContent = currentQuery ? `Results for “${currentQuery}”` : "A few good things to watch";
      elements.resultsHeading.append(createHeadingPeriod());
      renderVideos(videos);
    }
  });
});

elements.playerSaveButton.addEventListener("click", () => {
  if (currentVideo) toggleSaved(currentVideo);
});

elements.playPlaylistButton.addEventListener("click", () => {
  if (currentPlaylistId) playPlaylist(currentPlaylistId);
});

elements.settingsButton.addEventListener("click", openSettings);
elements.mobileSettingsButton.addEventListener("click", openSettings);
elements.closeSettingsButton.addEventListener("click", () => elements.settingsDialog.close());

elements.settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const key = elements.apiKeyInput.value.trim();
  if (!key) {
    setStatus("Enter a YouTube Data API key, or use a YouTube video link to play a video.", "error");
    elements.settingsDialog.close();
    return;
  }

  localStorage.setItem(API_KEY_STORAGE, key);
  elements.settingsDialog.close();
  if (currentQuery) searchVideos(currentQuery);
  else setStatus("YouTube search is connected. Try a search above.");
});

elements.removeKeyButton.addEventListener("click", () => {
  localStorage.removeItem(API_KEY_STORAGE);
  elements.apiKeyInput.value = "";
  elements.settingsDialog.close();
  setStatus("Your YouTube API key has been removed. You can still play videos by pasting a YouTube link.");
});

elements.settingsDialog.addEventListener("click", (event) => {
  if (event.target === elements.settingsDialog) elements.settingsDialog.close();
});

updateSavedCount();
updateHistoryCount();
renderVideos(videos);

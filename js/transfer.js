"use strict";

// ---- Export and import ---------------------------------------------------------------
// A profile saved to a file, and loaded back here or in another browser. The file holds the same data as the
// profile's storage key, so whatever reads saved settings also checks and updates an imported file.

const exportApp = "touch-typing-practice";
// Goes up only if the file's own layout changes; the settings inside carry their own version.
const exportFormat = 1;
const importSizeLimit = 5e6;
const cleanProfileName = (name) => name.replace(/\s+/g, " ").trim().slice(0, profileNameLimit).trim();

function exportText(name) {
  return JSON.stringify({ app: exportApp, format: exportFormat, name, exportedAt: Date.now(), settings }, null, 2);
}

function exportFileName(name, time = new Date()) {
  const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "profile";
  const day = [time.getFullYear(), time.getMonth() + 1, time.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  return `typing-${slug}-${day}.json`;
}

// The profile in an exported file, or an error to show.
function readExport(text) {
  let data = null;
  try { data = JSON.parse(text); } catch { /* Not an export. */ }
  if (data?.app !== exportApp || !isPlainObject(data.settings)) return { error: "That file isn't an export from this site." };
  if (data.format !== exportFormat) return { error: "That file is from a newer version of this site. Reload the page and try again." };
  return {
    name: (typeof data.name === "string" && cleanProfileName(data.name)) || "Imported",
    exportedAt: Number.isFinite(data.exportedAt) && Math.abs(data.exportedAt) <= 8.64e15 ? data.exportedAt : null,
    settings: data.settings
  };
}

// The name itself, or the first of "Name 2", "Name 3"... that no profile has yet.
function freeProfileName(name, list) {
  const taken = new Set(list.map((profile) => profile.name.toLocaleLowerCase()));
  let free = name;
  for (let number = 2; taken.has(free.toLocaleLowerCase()); number++) {
    const suffix = ` ${number}`;
    free = name.slice(0, profileNameLimit - suffix.length).trim() + suffix;
  }
  return free;
}

function writeProfileSettings(id, data) {
  try {
    localStorage.setItem(profileStorageKey(id), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// ---- The profile menu's Export and Import buttons ------------------------------------

const importFile = get("import-file");
const importPanel = get("import-panel");
const importError = get("import-error");
// The file being imported, while the menu asks where to put it.
let pendingImport = null;

function exportProfile() {
  const { name } = activeProfile();
  const link = element("a");
  link.href = URL.createObjectURL(new Blob([exportText(name)], { type: "application/json" }));
  link.download = exportFileName(name);
  link.click();
  // Some browsers start the download a moment after the click.
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function closeImport() {
  pendingImport = null;
  importPanel.hidden = true;
  importError.hidden = true;
}

function showImportError(message) {
  importError.textContent = message;
  importError.hidden = false;
}

async function chooseImportFile() {
  const [file] = importFile.files;
  if (!file) return;
  setProfileForm(null);
  let result = { error: "That file isn't an export from this site." };
  if (file.size <= importSizeLimit) {
    try { result = readExport(await file.text()); } catch { result = { error: "Couldn't read that file." }; }
  }
  // Lets the same file be picked again.
  importFile.value = "";
  if (!profileMenuOpen) return;
  if (result.error) {
    showImportError(result.error);
    return;
  }
  pendingImport = result;
  const results = Array.isArray(result.settings.history) ? result.settings.history.length : 0;
  get("import-title").textContent = `Import "${result.name}"`;
  get("import-meta").textContent = [
    results ? plural(results, "result") : "No results yet", result.exportedAt === null ? "" : `exported ${relativeDay(result.exportedAt)}`
  ].filter(Boolean).join(" · ");
  get("import-replace").textContent = `Replace ${activeProfile().name}`;
  importPanel.hidden = false;
  get("import-add").focus();
}

const importStorageError = "Couldn't save the import. This browser may be blocking storage, or its storage may be full.";

function importAsNew() {
  if (!pendingImport) return;
  const data = readProfiles();
  const id = `p${Date.now().toString(36)}`;
  data.list.push({ id, name: freeProfileName(pendingImport.name, data.list) });
  data.active = id;
  if (writeProfileSettings(id, pendingImport.settings) && reloadIntoProfile(data)) return;
  try { localStorage.removeItem(profileStorageKey(id)); } catch { /* Nothing was saved. */ }
  showImportError(importStorageError);
}

// The profile keeps its name; everything else comes from the file.
function importOverActive() {
  if (!pendingImport) return;
  const { name } = activeProfile();
  if (!confirm(`Replace everything in "${name}" with the imported file? Its current progress, history and settings will be lost. This can't be undone.`)) return;
  if (!writeProfileSettings(activeProfileId, pendingImport.settings)) {
    showImportError(importStorageError);
    return;
  }
  leavingProfile = true;
  location.reload();
}

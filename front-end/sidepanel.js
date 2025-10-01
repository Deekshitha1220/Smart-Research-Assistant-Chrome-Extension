// -------------------- Constants --------------------
const API_BASE_URL = "http://localhost:8080/api/notes";

// Utility: Show result in summary/results box
function showResult(content) {
    const results = document.getElementById("results");
    if (results) {
        results.innerHTML = `<div class="result-item"><div class="result-content">${content}</div></div>`;
    }
}

// Utility: Clear note form fields
function clearNoteForm() {
    document.getElementById("noteId").value = "";
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteSummary").value = "";
    document.getElementById("noteOriginalText").value = "";
    document.getElementById("noteTags").value = "";
    document.getElementById("noteSourceUrl").value = "";
    document.getElementById("noteUserId").value = "";
}

// Load notes from backend and render
async function loadNotes() {
    try {
        const notes = await fetchNotes();
        renderNotes(notes);
        clearNoteForm();
    } catch (err) {
        alert("Error loading notes: " + err.message);
        console.error(err);
    }
}

// Fetch all notes (optionally by userId)
async function fetchNotes(userId = "") {
    const url = userId ? `${API_BASE_URL}?userId=${userId}` : API_BASE_URL;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Fetch notes failed: ${res.status}`);
    return res.json();
}

// Search notes by query
async function searchNotes(query) {
    const res = await fetch(`${API_BASE_URL}/search?q=${query}`);
    if (!res.ok) throw new Error(`Search failed: ${res.status}`);
    return res.json();
}

// Save or update note to backend
async function saveNoteToBackend(note) {
    const method = note.id ? "PUT" : "POST";
    const url = note.id ? `${API_BASE_URL}/${note.id}` : API_BASE_URL;
    const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note)
    });
    if (!res.ok) throw new Error(`Save failed: ${res.status}`);
    return res.json();
}

// Delete note by id
async function deleteNote(id) {
    const res = await fetch(`${API_BASE_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
}

// Render notes list
function renderNotes(notes) {
    const container = document.getElementById("notesList");
    if (!container) return;
    container.innerHTML = "";
    if (!notes || notes.length === 0) {
        container.innerHTML = "<p>No notes found.</p>";
        return;
    }
    notes.forEach(note => {
        const div = document.createElement("div");
        div.classList.add("note-item");
        const title = document.createElement("h4");
        title.textContent = note.title;
        div.appendChild(title);
        const summary = document.createElement("p");
        summary.textContent = note.summary;
        div.appendChild(summary);
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-note-btn";
        editBtn.setAttribute("data-id", note.id);
        div.appendChild(editBtn);
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-note-btn";
        deleteBtn.setAttribute("data-id", note.id);
        div.appendChild(deleteBtn);
        container.appendChild(div);
    });
}

// Edit note: fill form fields
async function editNote(id) {
    try {
        const note = await fetch(`${API_BASE_URL}/${id}`).then(res => res.json());
        document.getElementById("noteId").value = note.id;
        document.getElementById("noteTitle").value = note.title;
        document.getElementById("noteSummary").value = note.summary;
        document.getElementById("noteOriginalText").value = note.originalText;
        document.getElementById("noteTags").value = note.tags;
        document.getElementById("noteSourceUrl").value = note.sourceUrl;
        document.getElementById("noteUserId").value = note.userId;
    } catch (err) {
        alert("Error fetching note: " + err.message);
        console.error(err);
    }
}

// Delete note and clear form
async function removeNote(id) {
    try {
        await deleteNote(id);
        alert("Note deleted successfully!");
        clearNoteForm();
        loadNotes();
    } catch (err) {
        alert("Error deleting note: " + err.message);
        console.error(err);
    }
}

// Save note handler
async function handleSaveNote() {
    try {
        const note = {
            id: document.getElementById("noteId")?.value,
            title: document.getElementById("noteTitle")?.value,
            summary: document.getElementById("noteSummary")?.value,
            originalText: document.getElementById("noteOriginalText")?.value,
            tags: document.getElementById("noteTags")?.value,
            sourceUrl: document.getElementById("noteSourceUrl")?.value,
            userId: document.getElementById("noteUserId")?.value
        };
        if (!note.title || !note.originalText) {
            alert("Title and Original Text are required!");
            return;
        }
        const saved = await saveNoteToBackend(note);
        alert("Note saved to backend successfully!");
        loadNotes();
    } catch (err) {
        alert("Error saving note: " + err.message);
        console.error(err);
    }
}

// Search handler
async function handleSearch() {
    try {
        const query = document.getElementById("searchInput")?.value;
        if (!query) return;
        const notes = await searchNotes(query);
        renderNotes(notes);
        clearNoteForm();
    } catch (err) {
        alert("Error searching notes: " + err.message);
        console.error(err);
    }
}

// Summarize selected text (Gemini API)
async function summarizeText() {
    try {
        // This part assumes you use Chrome extension APIs
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const [{ result }] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: () => window.getSelection().toString()
        });
        if (!result) {
            showResult('Please select some text first');
            return;
        }
        const response = await fetch('http://localhost:8080/api/research/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: result, operation: 'summarize' })
        });
        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        const text = await response.text();
        showResult(text.replace(/\n/g,'<br>'));
    } catch (error) {
        showResult('Error: ' + error.message);
        console.error(error);
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('summarizeBtn')?.addEventListener('click', summarizeText);
    document.getElementById('saveNoteBtn')?.addEventListener('click', handleSaveNote);
    document.getElementById('searchBtn')?.addEventListener('click', handleSearch);

    // Event delegation for Edit/Delete buttons
    const notesList = document.getElementById('notesList');
    if (notesList) {
        notesList.addEventListener('click', function(event) {
            const target = event.target;
            if (target.matches('.edit-note-btn')) {
                const noteId = target.getAttribute('data-id');
                if (noteId) editNote(noteId);
            }
            if (target.matches('.delete-note-btn')) {
                const noteId = target.getAttribute('data-id');
                if (noteId) removeNote(noteId);
            }
        });
    }

    loadNotes();
});

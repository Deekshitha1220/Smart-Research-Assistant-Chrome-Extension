package com.research.assistant.notes;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NoteService {
    private final NoteRepository repo;

    public NoteService(NoteRepository repo) {
        this.repo = repo;
    }

    public NoteResponse save(NoteRequest req) {
        Note note = Note.builder()
                .title(req.getTitle())
                .originalText(req.getOriginalText())
                .summary(req.getSummary())
                .tags(req.getTags())
                .sourceUrl(req.getSourceUrl())
                .userId(req.getUserId())
                .build();

        Note saved = repo.save(note);
        return toResponse(saved);
    }

    public List<NoteResponse> getAll(String userId) {
        List<Note> notes = (userId == null || userId.isBlank()) ? repo.findAll() : repo.findByUserId(userId);
        return notes.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public NoteResponse getById(Long id) {
        Note note = repo.findById(id).orElseThrow(() -> new RuntimeException("Note not found"));
        return toResponse(note);
    }

    public NoteResponse update(Long id, NoteRequest req) {
        Note note = repo.findById(id).orElseThrow(() -> new RuntimeException("Note not found"));
        note.setTitle(req.getTitle());
        note.setOriginalText(req.getOriginalText());
        note.setSummary(req.getSummary());
        note.setTags(req.getTags());
        note.setSourceUrl(req.getSourceUrl());
        Note updated = repo.save(note);
        return toResponse(updated);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<NoteResponse> search(String q) {
        List<Note> notes = repo.searchNotes(q);
        return notes.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private NoteResponse toResponse(Note n) {
        return NoteResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .originalText(n.getOriginalText())
                .summary(n.getSummary())
                .tags(n.getTags())
                .sourceUrl(n.getSourceUrl())
                .userId(n.getUserId())
                .createdAt(n.getCreatedAt())
                .updatedAt(n.getUpdatedAt())
                .build();
    }
}

package com.research.assistant.notes;

import lombok.Data;

@Data
public class NoteRequest {
    private String title;
    private String originalText;
    private String summary;
    private String tags;
    private String sourceUrl;
    private String userId;
}

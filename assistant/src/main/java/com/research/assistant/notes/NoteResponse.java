package com.research.assistant.notes;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class NoteResponse {

    private Long id;
    private String title;
    private String originalText;
    private String summary;
    private String tags;
    private String sourceUrl;
    private String userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

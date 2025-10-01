package com.research.assistant.notes;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    @Query("SELECT n FROM Note n WHERE " +
            "LOWER(n.title) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
            "n.summary LIKE CONCAT('%', :q, '%') OR " +
            "n.originalText LIKE CONCAT('%', :q, '%')")
    List<Note> searchNotes(@Param("q") String q);

    List<Note> findByUserId(String userId);
}

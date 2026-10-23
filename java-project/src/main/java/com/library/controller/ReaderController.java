package com.library.controller;

import com.library.model.Reader;
import com.library.service.ReaderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/readers")
@RequiredArgsConstructor
public class ReaderController {

    private final ReaderService readerService;

    @GetMapping
    public List<Reader> getAll() {
        return readerService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reader> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(readerService.findById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public Reader create(@Valid @RequestBody Reader reader) {
        return readerService.save(reader);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Reader> update(@PathVariable Long id, @RequestBody Reader reader) {
        try {
            Reader existing = readerService.findById(id);
            existing.setFirstName(reader.getFirstName());
            existing.setLastName(reader.getLastName());
            existing.setEmail(reader.getEmail());
            existing.setPhone(reader.getPhone());
            return ResponseEntity.ok(readerService.save(existing));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            readerService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

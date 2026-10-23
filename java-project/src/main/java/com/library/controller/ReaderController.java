package com.library.controller;

import com.library.model.Reader;
import com.library.repository.ReaderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/readers")
public class ReaderController {

    @Autowired
    private ReaderRepository readerRepository;

    @GetMapping
    public List<Reader> getAll() {
        return readerRepository.findAll();
    }

    @GetMapping("/{id}")
    public Reader getById(@PathVariable Long id) {
        return readerRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
    }

    @PostMapping
    public Reader create(@RequestBody Reader reader) {
        return readerRepository.save(reader);
    }

    @PutMapping("/{id}")
    public Reader update(@PathVariable Long id, @RequestBody Reader reader) {
        reader.setId(id);
        return readerRepository.save(reader);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        readerRepository.deleteById(id);
    }
}

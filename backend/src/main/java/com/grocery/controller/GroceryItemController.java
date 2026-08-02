package com.grocery.controller;

import com.grocery.model.GroceryItem;
import com.grocery.repository.GroceryItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/grocery")
@CrossOrigin(origins = "*")
public class GroceryItemController {

    @Autowired
    private GroceryItemRepository repository;

    @GetMapping
    public List<GroceryItem> getAllItems() {
        return repository.findAll();
    }

    @PostMapping
    public GroceryItem createItem(@RequestBody GroceryItem item) {
        if (item.getId() == null || item.getId().trim().isEmpty()) {
            item.setId(UUID.randomUUID().toString());
        }
        if (item.getAddedAt() == null) {
            item.setAddedAt(LocalDateTime.now());
        }
        return repository.save(item);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GroceryItem> updateItem(@PathVariable String id, @RequestBody GroceryItem updatedItem) {
        Optional<GroceryItem> existing = repository.findById(id);
        if (existing.isPresent()) {
            GroceryItem item = existing.get();
            item.setName(updatedItem.getName());
            item.setCategory(updatedItem.getCategory());
            item.setQuantity(updatedItem.getQuantity());
            item.setUnit(updatedItem.getUnit());
            item.setPrice(updatedItem.getPrice());
            item.setPriority(updatedItem.getPriority());
            item.setNotes(updatedItem.getNotes());
            
            // Manage completed timestamp
            if (updatedItem.isCompleted() && !item.isCompleted()) {
                item.setCompletedAt(LocalDateTime.now());
            } else if (!updatedItem.isCompleted()) {
                item.setCompletedAt(null);
            } else {
                item.setCompletedAt(updatedItem.getCompletedAt());
            }
            
            item.setCompleted(updatedItem.isCompleted());
            item.setFavorite(updatedItem.isFavorite());
            
            return ResponseEntity.ok(repository.save(item));
        } else {
            if (updatedItem.getId() == null) {
                updatedItem.setId(id);
            }
            if (updatedItem.getAddedAt() == null) {
                updatedItem.setAddedAt(LocalDateTime.now());
            }
            return ResponseEntity.ok(repository.save(updatedItem));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable String id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/completed")
    public ResponseEntity<Void> clearCompleted() {
        List<GroceryItem> items = repository.findAll();
        for (GroceryItem item : items) {
            if (item.isCompleted()) {
                repository.delete(item);
            }
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/all")
    public ResponseEntity<Void> clearAll() {
        repository.deleteAll();
        return ResponseEntity.ok().build();
    }

    @PostMapping("/sync")
    public List<GroceryItem> syncItems(@RequestBody List<GroceryItem> clientItems) {
        for (GroceryItem clientItem : clientItems) {
            if (clientItem.getId() == null || clientItem.getId().trim().isEmpty()) {
                clientItem.setId(UUID.randomUUID().toString());
            }
            if (clientItem.getAddedAt() == null) {
                clientItem.setAddedAt(LocalDateTime.now());
            }
            repository.save(clientItem);
        }
        return repository.findAll();
    }
}

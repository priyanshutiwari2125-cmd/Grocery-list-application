package com.grocery.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "grocery_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroceryItem {
    @Id
    private String id;
    
    private String name;
    private String category;
    private Double quantity;
    private String unit;
    private Double price;
    private String priority;
    private String notes;
    private boolean completed;
    private boolean favorite;
    private LocalDateTime addedAt;
    private LocalDateTime completedAt;
}

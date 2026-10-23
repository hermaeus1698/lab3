package com.library.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OperationResponse {
    private boolean success;
    private String message;
    private Long entityId;
    private LocalDate date;
    private BigDecimal fineAmount;
    private Integer ratingChange;
}

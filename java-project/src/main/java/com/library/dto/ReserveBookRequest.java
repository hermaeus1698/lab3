package com.library.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReserveBookRequest {
    @NotNull
    private Long readerId;
    @NotNull
    private Long bookId;
}

package com.library.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BlockReaderRequest {
    @NotNull
    private Long readerId;
}

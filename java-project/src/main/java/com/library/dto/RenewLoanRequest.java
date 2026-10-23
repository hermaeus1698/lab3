package com.library.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RenewLoanRequest {
    @NotNull
    private Long loanId;
}

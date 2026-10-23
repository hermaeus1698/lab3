package com.library.controller;

import com.library.dto.*;
import com.library.service.OperationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
public class OperationController {

    private final OperationService operationService;

    /**
     * Бизнес-операция 1: Выдать книгу читателю
     */
    @PostMapping("/issue")
    public ResponseEntity<OperationResponse> issueBook(@Valid @RequestBody IssueBookRequest request) {
        OperationResponse response = operationService.issueBook(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Бизнес-операция 2: Вернуть книгу
     */
    @PostMapping("/return")
    public ResponseEntity<OperationResponse> returnBook(@Valid @RequestBody ReturnBookRequest request) {
        OperationResponse response = operationService.returnBook(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Бизнес-операция 3: Забронировать книгу
     */
    @PostMapping("/reserve")
    public ResponseEntity<OperationResponse> reserveBook(@Valid @RequestBody ReserveBookRequest request) {
        OperationResponse response = operationService.reserveBook(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Бизнес-операция 4: Продлить выдачу
     */
    @PutMapping("/renew")
    public ResponseEntity<OperationResponse> renewLoan(@Valid @RequestBody RenewLoanRequest request) {
        OperationResponse response = operationService.renewLoan(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Бизнес-операция 5: Заблокировать читателя
     */
    @PutMapping("/block-reader")
    public ResponseEntity<OperationResponse> blockReader(@Valid @RequestBody BlockReaderRequest request) {
        OperationResponse response = operationService.blockReader(request);
        return ResponseEntity.ok(response);
    }
}

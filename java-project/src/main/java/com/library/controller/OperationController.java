package com.library.controller;

import com.library.service.OperationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/operations")
public class OperationController {

    @Autowired
    private OperationService operationService;

    @PostMapping("/issue")
    public Map<String, Object> issueBook(@RequestBody Map<String, Long> request) {
        return operationService.issueBook(request.get("readerId"), request.get("bookId"));
    }

    @PostMapping("/return")
    public Map<String, Object> returnBook(@RequestBody Map<String, Long> request) {
        return operationService.returnBook(request.get("loanId"));
    }

    @PostMapping("/reserve")
    public Map<String, Object> reserveBook(@RequestBody Map<String, Long> request) {
        return operationService.reserveBook(request.get("readerId"), request.get("bookId"));
    }

    @PutMapping("/renew")
    public Map<String, Object> renewLoan(@RequestBody Map<String, Long> request) {
        return operationService.renewLoan(request.get("loanId"));
    }

    @PutMapping("/block-reader")
    public Map<String, Object> blockReader(@RequestBody Map<String, Long> request) {
        return operationService.blockReader(request.get("readerId"));
    }
}

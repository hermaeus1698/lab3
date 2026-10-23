package com.library.repository;

import com.library.model.Loan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByReaderIdAndStatus(Long readerId, String status);

    List<Loan> findByReaderIdAndStatusIn(Long readerId, List<String> statuses);

    List<Loan> findByBookIdAndStatus(Long bookId, String status);
}

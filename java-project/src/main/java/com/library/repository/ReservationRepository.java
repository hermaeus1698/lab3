package com.library.repository;

import com.library.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByBookIdAndStatus(Long bookId, String status);

    Optional<Reservation> findByReaderIdAndBookIdAndStatus(Long readerId, Long bookId, String status);

    List<Reservation> findByReaderIdAndStatus(Long readerId, String status);
}

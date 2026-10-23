package com.library.repository;

import com.library.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByBookIdAndStatus(Long bookId, String status);
    List<Reservation> findByReaderIdAndStatus(Long readerId, String status);
}

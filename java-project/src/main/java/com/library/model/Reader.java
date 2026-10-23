package com.library.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "readers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reader {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "email", nullable = false, unique = true, length = 200)
    private String email;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "registration_date", nullable = false)
    private LocalDate registrationDate;

    @Column(name = "max_books_allowed", nullable = false)
    private Integer maxBooksAllowed;

    @Column(name = "rating", nullable = false)
    private Integer rating;

    @OneToMany(mappedBy = "reader", fetch = FetchType.LAZY)
    private List<Loan> loans;

    @OneToMany(mappedBy = "reader", fetch = FetchType.LAZY)
    private List<Reservation> reservations;
}

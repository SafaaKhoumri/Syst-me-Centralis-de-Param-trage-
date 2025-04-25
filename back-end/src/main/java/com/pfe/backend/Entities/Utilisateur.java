package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Utilisateur {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    private String fullname;
    private String cin;
    private String matricule;
    private String email;
    private String password;
    @OneToOne
    Role_utilisateur role_utilisateur;
}

package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import javax.naming.directory.ModificationItem;
import java.time.LocalDate;
import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Modification {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    @OneToMany
    @JoinTable(
            name = "modification_menus",
            joinColumns = @JoinColumn(name = "modification_id"),
            inverseJoinColumns = @JoinColumn(name = "menu_id")
    )
    private List<AbstractMenu> menus;
    @OneToMany
    private List<Portail> portails;
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    public LocalDate Date_creation;
    private String description;
    @ManyToOne
    private Utilisateur user;
}

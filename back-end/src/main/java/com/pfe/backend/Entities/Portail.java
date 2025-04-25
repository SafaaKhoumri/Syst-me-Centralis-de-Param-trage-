package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Portail {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    private String nom;
    private Date date_creation;
    @OneToOne
    private Utilisateur utilisateur;
    @ManyToMany
    private List<Role> role = new ArrayList<>();
    @ManyToMany
    @JoinTable(
            name = "portail_group_menu",
            joinColumns = @JoinColumn(name = "portail_id"),
            inverseJoinColumns = @JoinColumn(name = "group_menu_id")
    )
    private List<GroupMenu> groupMenu = new ArrayList<>();
}

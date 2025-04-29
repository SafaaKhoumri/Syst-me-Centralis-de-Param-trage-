package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor

public class Portail {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    private String nom;
    private LocalDateTime date_creation;
    @ManyToOne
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

    public void setId(Long id) {
        this.id = id;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public void setDate_creation(LocalDateTime date_creation) {
        this.date_creation = date_creation;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public void setRole(List<Role> role) {
        this.role = role;
    }

    public void setGroupMenu(List<GroupMenu> groupMenu) {
        this.groupMenu = groupMenu;
    }

    public Long getId() {
        return id;
    }

    public String getNom() {
        return nom;
    }

    public LocalDateTime getDate_creation() {
        return date_creation;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public List<Role> getRole() {
        return role;
    }

    public List<GroupMenu> getGroupMenu() {
        return groupMenu;
    }
}

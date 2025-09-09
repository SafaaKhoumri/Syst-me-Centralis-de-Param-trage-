package com.pfe.backend.Entities;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.Enum.typeValidate;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Fetch;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor

public class Portail {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @JsonView({ menu_portail_view.withoutGroupMenu.class, menu_portail_view.MenuWithoutGroupMenu.class,
            menu_portail_view.PortailView.class })

    private Long id;

    @JsonView({ menu_portail_view.withoutGroupMenu.class, menu_portail_view.PortailView.class,
            menu_portail_view.AllModification.class })
    private String nom;

    private String code = java.util.UUID.randomUUID().toString();

    @JsonView({ menu_portail_view.withoutGroupMenu.class, menu_portail_view.PortailView.class })
    private LocalDateTime date_creation;

    @ManyToOne
    @JsonView({ menu_portail_view.withoutGroupMenu.class, menu_portail_view.PortailView.class })
    private User utilisateur;

    @ManyToMany( fetch = FetchType.EAGER)
    @JsonView({ menu_portail_view.withoutGroupMenu.class, menu_portail_view.PortailView.class })
    @JoinTable(
            name = "portail_role",
            joinColumns = @JoinColumn(name = "portail_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private List<Role> role = new ArrayList<>();

    @JsonView({ menu_portail_view.withGroupMenu.class, menu_portail_view.PortailView.class })
    @ManyToMany(fetch = FetchType.EAGER, cascade = CascadeType.REMOVE)
    @JoinTable(name = "portail_group_menu", joinColumns = @JoinColumn(name = "portail_id"), inverseJoinColumns = @JoinColumn(name = "group_menu_id"))
    private List<GroupMenu> groupMenu = new ArrayList<>();

    @JsonView({ menu_portail_view.PortailView.class })
    @ManyToMany(cascade = CascadeType.REMOVE)
    private List<Menu> menus = new ArrayList<>();

    private boolean isActive = true;

    private typeValidate isValid;

    public List<Menu> getMenus() {
        return menus;
    }

    public void setMenus(List<Menu> menus) {
        this.menus = menus;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public void setDate_creation(LocalDateTime date_creation) {
        this.date_creation = date_creation;
    }

    public void setUtilisateur(User utilisateur) {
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

    public User getUtilisateur() {
        return utilisateur;
    }

    public List<Role> getRole() {
        return role;
    }

    public List<GroupMenu> getGroupMenu() {
        return groupMenu;
    }

    public boolean getIsActive() {
        return isActive;
    }

    public typeValidate getIsValid() {
        return isValid;
    }

    public void setIsActive(boolean active) {
        isActive = active;
    }

    public void setIsValid(typeValidate valid) {
        isValid = valid;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}

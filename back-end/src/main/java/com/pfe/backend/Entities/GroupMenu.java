package com.pfe.backend.Entities;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;

import jakarta.persistence.Entity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity

@AllArgsConstructor

@Table(name = "group_menu")
public class GroupMenu extends AbstractMenu{
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "sous_menus"}) // Ignore ces propriétés dans le parent
    private GroupMenu parent;

    @ManyToMany
    @Column(nullable = true)
    private List<Role> role = new ArrayList<>();



    @OneToMany(cascade = CascadeType.ALL , fetch = FetchType.EAGER)
    @JoinTable(
            name = "groupe_menu_sous_menus",
            joinColumns = @JoinColumn(name = "groupe_menu_id"),
            inverseJoinColumns = @JoinColumn(name = "sous_menu_id")
    )
    @Column(nullable = true)
    private List<AbstractMenu> sous_menus = new ArrayList<>();

    public GroupMenu getParent() {
        return parent;
    }

    public List<Role> getRole() {
        return role;
    }

    public List<AbstractMenu> getSous_menus() {
        return sous_menus;
    }

    public void setParent(GroupMenu parent) {
        this.parent = parent;
    }

    public void setRole(List<Role> role) {
        this.role = role;
    }

    public void setSous_menus(List<AbstractMenu> sous_menus) {
        this.sous_menus = sous_menus;
    }
    public GroupMenu(){}
}

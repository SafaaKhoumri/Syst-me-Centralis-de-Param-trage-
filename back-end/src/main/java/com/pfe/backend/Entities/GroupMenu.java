package com.pfe.backend.Entities;
import jakarta.persistence.*;

import jakarta.persistence.Entity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data
@Table(name = "group_menu")
public class GroupMenu extends AbstractMenu{
    @ManyToOne
    @JoinColumn(name = "parent_id")
    private GroupMenu parent;

    @ManyToMany
    private List<Role> role;

    @OneToMany(cascade = CascadeType.ALL , fetch = FetchType.EAGER)
    @JoinTable(
            name = "groupe_menu_sous_menus",
            joinColumns = @JoinColumn(name = "groupe_menu_id"),
            inverseJoinColumns = @JoinColumn(name = "sous_menu_id")
    )
    private List<AbstractMenu> sous_menus = new ArrayList<>();
}

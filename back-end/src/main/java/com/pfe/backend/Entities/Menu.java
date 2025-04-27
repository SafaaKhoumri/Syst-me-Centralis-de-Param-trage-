package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Entity
@Data
@Table(name = "menu")
public class Menu extends AbstractMenu{


    private String url;

    @ManyToMany
    @JoinTable(
            name="menu_role",
            joinColumns = @JoinColumn(name = "menu_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private List<Role> role;

    @ManyToOne
    private GroupMenu groupeMenu;
}

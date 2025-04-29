package com.pfe.backend.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@AllArgsConstructor
@Table(name = "menu")
public class Menu extends AbstractMenu{

    public Menu(){}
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

    public String getUrl() {
        return url;
    }

    public List<Role> getRole() {
        return role;
    }

    public GroupMenu getGroupeMenu() {
        return groupeMenu;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public void setRole(List<Role> role) {
        this.role = role;
    }

    public void setGroupeMenu(GroupMenu groupeMenu) {
        this.groupeMenu = groupeMenu;
    }
}

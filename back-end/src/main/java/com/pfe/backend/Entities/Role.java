package com.pfe.backend.Entities;

import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data

public class Role {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonView(menu_portail_view.PortailView.class)
    private Long id;
    @JsonView(menu_portail_view.PortailView.class)
    private String nom;

    public void setId(Long id) {
        this.id = id;
    }

    public void setNom(String nom_role) {
        this.nom = nom_role;
    }

    public Long getId() {
        return id;
    }

    public String getNom() {
        return nom;
    }
}

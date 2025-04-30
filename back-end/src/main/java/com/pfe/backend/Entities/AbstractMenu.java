package com.pfe.backend.Entities;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.pfe.backend.user.User;
import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Entity
@Inheritance(strategy = InheritanceType.TABLE_PER_CLASS)
@JsonTypeInfo(
        use = JsonTypeInfo.Id.NAME,
        include = JsonTypeInfo.As.EXISTING_PROPERTY,
        property = "type",
        visible = true
)
@JsonSubTypes({
        @JsonSubTypes.Type(value = Menu.class, name = "menu"),
        @JsonSubTypes.Type(value = GroupMenu.class, name = "groupMenu")})
public abstract class AbstractMenu {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private Boolean actif;
    @ManyToOne
    private User cree_par;
    private Integer menu_order;
    private String title;

    public Long getId() {
        return id;
    }

    public Boolean getActif() {
        return actif;
    }

    public User getCree_par() {
        return cree_par;
    }

    public Integer getMenu_order() {
        return menu_order;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setActif(Boolean actif) {
        this.actif = actif;
    }

    public void setCree_par(User cree_par) {
        this.cree_par = cree_par;
    }

    public void setMenu_order(Integer menu_order) {
        this.menu_order = menu_order;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getTitle() {
        return title;
    }
}


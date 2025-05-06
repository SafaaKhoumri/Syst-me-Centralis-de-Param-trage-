package com.pfe.backend.Entities;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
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
    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.PortailView.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private Long id;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private Boolean actif;

    @ManyToOne
    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private User cree_par;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private Integer menu_order;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.PortailView.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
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


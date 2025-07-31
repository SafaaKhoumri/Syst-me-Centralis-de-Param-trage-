package com.pfe.backend.Entities;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonView;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.*;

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


    @ManyToOne
    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private User creePar;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private Integer menuOrder;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.PortailView.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private String title;

    @JsonView({menu_portail_view.withoutGroupMenu.class , menu_portail_view.MenuWithoutGroupMenu.class , menu_portail_view.PortailView.class , menu_portail_view.getAllGroupMenu_to_frontend.class})
    private boolean isActive=true;





    public Long getId() {
        return id;
    }


    public User getCreePar() {
        return creePar;
    }

    public Integer getMenuOrder() {
        return menuOrder;
    }

    public void setId(Long id) {
        this.id = id;
    }


    public void setCreePar(User cree_par) {
        this.creePar = cree_par;
    }

    public AbstractMenu setMenuOrder(Integer menu_order) {
        this.menuOrder = menu_order;
       return this;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getTitle() {
        return title;
    }

    public boolean getIsActive() {
        return isActive;
    }



    public void setActive(boolean active) {
        isActive = active;
    }


}


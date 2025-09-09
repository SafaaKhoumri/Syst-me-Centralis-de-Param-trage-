package com.pfe.backend.Entities;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonView;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.pfe.backend.user.User;
import com.pfe.backend.views.menu_portail_view;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import javax.naming.directory.ModificationItem;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Data

public class Modification {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    @JsonView(menu_portail_view.AllModification.class)
    private Long id;

    @JsonView(menu_portail_view.AllModification.class)
    @ManyToMany
    @JoinTable(
            name = "modification_menu",
            joinColumns = @JoinColumn(name = "modification_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT)),
            inverseJoinColumns = @JoinColumn(name = "menu_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    )
    private List<Menu> menus=new ArrayList<>();

    @JsonView(menu_portail_view.AllModification.class)
    @ManyToMany
    @JoinTable(
            name = "modification_portails",
            joinColumns = @JoinColumn(name = "modification_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT)),
            inverseJoinColumns = @JoinColumn(name = "portails_id", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
    )
    private List<Portail> portails=new ArrayList<>();

    @JsonView(menu_portail_view.AllModification.class)
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    public LocalDateTime Date_creation;

    @JsonView(menu_portail_view.AllModification.class)
    private String description;

    @JsonView(menu_portail_view.AllModification.class)
    @ManyToOne
    private User user;

    @JsonView(menu_portail_view.AllModification.class)
    private String action;

    @JsonView(menu_portail_view.AllModification.class)
    private String menu_name;

    @JsonView(menu_portail_view.AllModification.class)
    private String portail_name;
}

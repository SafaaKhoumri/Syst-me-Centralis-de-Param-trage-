package com.pfe.backend.DTOs;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.pfe.backend.Entities.AbstractMenu;
import com.pfe.backend.Entities.GroupMenu;
import com.pfe.backend.Entities.Role;

import java.util.ArrayList;
import java.util.List;

public class GroupMenuDTO {
    public Long id;
    public List<Role> role = new ArrayList<>();

    public GroupMenu parent;
    public List<AbstractMenu> sous_menus = new ArrayList<>();
    public Boolean actif;
    public String cree_par;
    public Integer menu_order;
}

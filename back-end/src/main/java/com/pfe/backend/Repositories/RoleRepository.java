package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    public Role findByNom(String name);
}

package com.pfe.backend.Repositories;

import com.pfe.backend.Entities.Modification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModificationRepo extends JpaRepository<Modification , Long> {
}

package com.pfe.backend.user;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public enum Permission {

    ADMIN_READ("admin:read"),
    ADMIN_UPDATE("admin:update"),
    ADMIN_CREATE("admin:create"),
    ADMIN_DELETE("admin:delete"),
    ADJOINT_READ("ADJOINT:read"),
    ADJOINT_UPDATE("ADJOINT:update"),
    ADJOINT_CREATE("ADJOINT:create"),
    ADJOINT_DELETE("ADJOINT:delete")

    ;

    @Getter
    private final String permission;
}

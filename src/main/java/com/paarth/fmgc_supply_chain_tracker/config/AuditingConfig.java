package com.paarth.fmgc_supply_chain_tracker.config;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Optional;

@Configuration
@EnableJpaAuditing(auditorAwareRef = "currentEmailAuditor")
public class AuditingConfig {
    @Bean
    AuditorAware<String> currentEmailAuditor() {
        return () -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) return Optional.of("system");
            Object principal = authentication.getPrincipal();
            if (principal instanceof AppUser user) return Optional.of(user.getEmail());
            if (principal instanceof OAuth2User user) return Optional.ofNullable(user.getAttribute("email"));
            return Optional.ofNullable(authentication.getName());
        };
    }
}

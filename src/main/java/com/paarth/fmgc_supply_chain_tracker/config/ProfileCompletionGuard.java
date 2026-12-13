package com.paarth.fmgc_supply_chain_tracker.config;

import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ProfileCompletionGuard implements HandlerInterceptor, WebMvcConfigurer {
    private final ProfileService profiles;

    public ProfileCompletionGuard(ProfileService profiles) { this.profiles = profiles; }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/**")
                .excludePathPatterns("/api/**", "/css/**", "/js/**", "/images/**", "/vendor/**", "/webjars/**",
                        "/favicon.ico", "/manifest.webmanifest", "/sw.js", "/offline.html", "/.well-known/**",
                        "/error", "/oauth2/**", "/login/oauth2/**", "/signup/complete", "/logout");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!"GET".equals(request.getMethod())) return true;
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal()) || profiles.isComplete(authentication)) return true;
        response.sendRedirect(request.getContextPath() + "/signup/complete");
        return false;
    }
}

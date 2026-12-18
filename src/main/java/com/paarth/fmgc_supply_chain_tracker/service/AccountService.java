package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.dao.DataIntegrityViolationException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;

@Service
public class AccountService {
    private final AppUserRepository users;
    private final PasswordEncoder passwords;

    public AccountService(AppUserRepository users, PasswordEncoder passwords) {
        this.users = users;
        this.passwords = passwords;
    }

    public AppUser register(String email, String password, String roleValue, String displayName,
                         String farmerId, String plotAddress, String vehicleNumber,
                         String contractorName, String millName, String millLicense) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        if (!normalizedEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || normalizedEmail.length() > 254)
            throw new RegistrationException("email", "Enter a valid email address.");
        if (password == null || password.length() < 10 || password.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new RegistrationException("password", "Use a password of 10–72 UTF-8 bytes.");
        if (displayName == null || displayName.isBlank() || displayName.length() > 100)
            throw new RegistrationException("displayName", "Enter your name (up to 100 characters).");
        AppUser.Role role;
        try { role = AppUser.Role.valueOf(roleValue == null ? "" : roleValue.trim()); }
        catch (RuntimeException e) { throw new RegistrationException("role", "Choose a valid account type."); }
        String missingDetail = switch (role) {
            case FARMER -> !present(farmerId) ? "farmerId" : !present(plotAddress) ? "plotAddress" : null;
            case LOGISTICS -> !present(vehicleNumber) ? "vehicleNumber" : !present(contractorName) ? "contractorName" : null;
            case MILL -> !present(millName) ? "millName" : !present(millLicense) ? "millLicense" : null;
        };
        if (missingDetail != null) throw new RegistrationException(missingDetail, "Complete the required details for your account type.");
        if (users.existsByEmailIgnoreCase(normalizedEmail)) throw new RegistrationException("email", "An account already exists for that email.");
        try {
            return users.save(new AppUser(normalizedEmail, passwords.encode(password), role, displayName.trim(),
                    trim(farmerId), trim(plotAddress), trim(vehicleNumber), trim(contractorName), trim(millName), trim(millLicense)));
        } catch (DataIntegrityViolationException duplicate) {
            throw new RegistrationException("email", "An account already exists for that email.");
        }
    }

    public AppUser resolveGoogleUser(String email, String displayName, String pendingRole) {
        String normalizedEmail = normalizeEmail(email);
        Optional<AppUser> existing = users.findByEmailIgnoreCase(normalizedEmail);
        if (existing.isPresent()) {
            if (pendingRole != null && !pendingRole.isBlank()) {
                AppUser.Role requestedRole = parseRole(pendingRole);
                if (existing.get().getRole() != requestedRole) {
                    throw new GoogleRoleMismatchException(existing.get().getRole(), requestedRole);
                }
            }
            return existing.get();
        }
        if (pendingRole == null || pendingRole.isBlank()) throw new NoGoogleAccountException();

        AppUser.Role role = parseRole(pendingRole);
        String name = displayName == null || displayName.isBlank()
                ? normalizedEmail.substring(0, normalizedEmail.indexOf('@')) : displayName.trim();
        if (name.length() > 100) name = name.substring(0, 100);
        AppUser googleUser = new AppUser(normalizedEmail, passwords.encode(java.util.UUID.randomUUID().toString()),
                role, name, null, null, null, null, null, null);
        try {
            return users.save(googleUser);
        } catch (DataIntegrityViolationException concurrentSignIn) {
            return users.findByEmailIgnoreCase(normalizedEmail).orElseThrow(() -> concurrentSignIn);
        }
    }

    private AppUser.Role parseRole(String value) {
        try { return AppUser.Role.valueOf(value.trim()); }
        catch (RuntimeException invalidRole) { throw new IllegalArgumentException("Choose a valid account type."); }
    }

    public AppUser updateProfile(String email, AppUser.Role role, String farmerId, String plotAddress,
                                 String vehicleNumber, String contractorName, String millName, String millLicense) {
        AppUser user = users.findByEmailIgnoreCase(email).orElseThrow(() -> new IllegalArgumentException("Account not found."));
        if (user.getRole() != role) throw new IllegalArgumentException("Account role changed. Sign in again.");
        String first = switch (role) { case FARMER -> farmerId; case LOGISTICS -> vehicleNumber; case MILL -> millName; };
        String second = switch (role) { case FARMER -> plotAddress; case LOGISTICS -> contractorName; case MILL -> millLicense; };
        if (!present(first) || !present(second)) throw new RegistrationException("details", "Complete both required profile details.");
        user.updateProfileDetails(trim(farmerId), trim(plotAddress), trim(vehicleNumber), trim(contractorName), trim(millName), trim(millLicense));
        return users.save(user);
    }

    private String normalizeEmail(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        if (!normalized.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || normalized.length() > 254) {
            throw new IllegalArgumentException("Google did not provide a valid email address.");
        }
        return normalized;
    }

    private boolean present(String value) { return value != null && !value.isBlank(); }
    private String trim(String value) { return value == null ? null : value.trim(); }

    public static class RegistrationException extends IllegalArgumentException {
        private final String field;
        public RegistrationException(String field, String message) { super(message); this.field = field; }
        public String getField() { return field; }
    }

    public static class NoGoogleAccountException extends RuntimeException {
        public NoGoogleAccountException() { super("No account exists for this Google email."); }
    }

    public static class GoogleRoleMismatchException extends RuntimeException {
        private final AppUser.Role existingRole;
        private final AppUser.Role requestedRole;

        public GoogleRoleMismatchException(AppUser.Role existingRole, AppUser.Role requestedRole) {
            super("This Google email is already registered as " + existingRole + ". Use another Google account for a " + requestedRole + " account.");
            this.existingRole = existingRole;
            this.requestedRole = requestedRole;
        }

        public AppUser.Role getExistingRole() { return existingRole; }
        public AppUser.Role getRequestedRole() { return requestedRole; }
    }
}

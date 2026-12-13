package com.paarth.fmgc_supply_chain_tracker.service;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class ProfileService {
    public static final long MAX_AVATAR_BYTES = 2L * 1024 * 1024;
    private final AppUserRepository users;
    private final AccountService accounts;

    public ProfileService(AppUserRepository users, AccountService accounts) {
        this.users = users;
        this.accounts = accounts;
    }

    public ProfileView currentProfile(Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user == null) throw new IllegalStateException("Signed-in account has no application profile");

        String roleLabel = switch (user.getRole()) {
            case FARMER -> "Farmer";
            case LOGISTICS -> "Transporter / Logistics";
            case MILL -> "Sugar mill operator";
        };
        List<ProfileDetail> details = switch (user.getRole()) {
            case FARMER -> List.of(new ProfileDetail("Farmer ID", provided(user.getFarmerId())),
                    new ProfileDetail("Plot address", provided(user.getPlotAddress())));
            case LOGISTICS -> List.of(new ProfileDetail("Vehicle registration", provided(user.getVehicleNumber())),
                    new ProfileDetail("Transport company / contractor", provided(user.getContractorName())));
            case MILL -> List.of(new ProfileDetail("Mill name", provided(user.getMillName())),
                    new ProfileDetail("Mill license number", provided(user.getMillLicense())));
        };
        String name = user.getDisplayName();
        name = name == null || name.isBlank() ? user.getEmail() : name.trim();
        return new ProfileView(name, user.getEmail(), roleLabel, initials(name), details, user.getRole().name(),
                user.getMobileNumber(), user.hasAvatar());
    }

    public AppUser currentUser(Authentication authentication) {
        if (authentication == null) return null;
        Object principal = authentication.getPrincipal();
        if (principal instanceof AppUser appUser)
            return users.findByEmailIgnoreCase(appUser.getEmail()).orElse(appUser);
        String email = principal instanceof OAuth2User googleUser ? googleUser.getAttribute("email")
                : principal instanceof UserDetails userDetails ? userDetails.getUsername() : authentication.getName();
        return users.findByEmailIgnoreCase(email).orElse(null);
    }

    public AppUser ensureFarmerIdOnLogin(Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user == null || user.getRole() != AppUser.Role.FARMER) return user;
        if (!FarmerIdGenerator.isValidGeneratedId(user.getFarmerId())) {
            String candidate = FarmerIdGenerator.generate();
            for (int i = 0; i < 20 && users.existsByFarmerId(candidate); i++) {
                candidate = FarmerIdGenerator.generate();
            }
            user.setFarmerId(candidate);
            user = users.save(user);
        }
        return user;
    }

    public boolean isComplete(Authentication authentication) {
        AppUser user = currentUser(authentication);
        // Non-application mock principals are used by authorization checks; real logins always resolve to AppUser.
        if (user == null) return true;
        return switch (user.getRole()) {
            case FARMER -> present(user.getFarmerId()) && present(user.getPlotAddress());
            case LOGISTICS -> present(user.getVehicleNumber()) && present(user.getContractorName());
            case MILL -> present(user.getMillName()) && present(user.getMillLicense());
        };
    }

    public void completeProfile(Authentication authentication, String farmerId, String plotAddress,
                                String vehicleNumber, String contractorName, String millName, String millLicense) {
        AppUser user = currentUser(authentication);
        if (user == null) throw new IllegalStateException("Signed-in account has no application profile");
        accounts.updateProfile(user.getEmail(), user.getRole(), farmerId, plotAddress,
                vehicleNumber, contractorName, millName, millLicense);
    }

    public String updateMobileNumber(Authentication authentication, String mobileNumber) {
        AppUser user = currentUser(authentication);
        if (user == null) throw new IllegalStateException("Signed-in account has no application profile");
        String trimmed = mobileNumber == null ? "" : mobileNumber.trim();
        if (trimmed.isEmpty() || trimmed.length() > 20 || !trimmed.matches("^[+\\d][\\d\\s\\-()]{7,19}$")) {
            throw new IllegalArgumentException("Enter a valid mobile number (10 to 15 digits).");
        }
        String digitsOnly = trimmed.replaceAll("\\D", "");
        if (digitsOnly.length() < 10 || digitsOnly.length() > 15) {
            throw new IllegalArgumentException("Enter a valid mobile number (10 to 15 digits).");
        }
        user.setMobileNumber(trimmed);
        users.save(user);
        return trimmed;
    }

    public void updateAvatar(Authentication authentication, byte[] data) {
        AppUser user = currentUser(authentication);
        if (user == null) throw new IllegalStateException("Signed-in account has no application profile");
        if (data == null || data.length == 0) {
            throw new IllegalArgumentException("Select an image file to upload.");
        }
        if (data.length > MAX_AVATAR_BYTES) {
            throw new IllegalArgumentException("Profile photo must be 2 MB or smaller.");
        }
        String contentType = detectImageContentType(data);
        if (contentType == null) {
            throw new IllegalArgumentException("Upload a valid PNG, JPEG, or WebP image.");
        }
        user.setAvatarData(data);
        user.setAvatarContentType(contentType);
        users.save(user);
    }

    public void removeAvatar(Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user == null) throw new IllegalStateException("Signed-in account has no application profile");
        user.setAvatarData(null);
        user.setAvatarContentType(null);
        users.save(user);
    }

    public Optional<AvatarPayload> getAvatar(Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user == null || !user.hasAvatar()) return Optional.empty();
        return Optional.of(new AvatarPayload(user.getAvatarData(), user.getAvatarContentType()));
    }

    private static String detectImageContentType(byte[] bytes) {
        if (bytes.length >= 8
                && bytes[0] == (byte) 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "image/png";
        }
        if (bytes.length >= 3
                && bytes[0] == (byte) 0xFF && bytes[1] == (byte) 0xD8 && bytes[2] == (byte) 0xFF) {
            return "image/jpeg";
        }
        if (bytes.length >= 12
                && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "image/webp";
        }
        return null;
    }

    private static String provided(String value) {
        return value == null || value.isBlank() ? "Not provided yet" : value.trim();
    }

    private static boolean present(String value) { return value != null && !value.isBlank(); }

    private static String initials(String name) {
        String[] parts = name.trim().split("\\s+");
        return (parts.length == 1 ? parts[0].substring(0, 1)
                : parts[0].substring(0, 1) + parts[parts.length - 1].substring(0, 1)).toUpperCase(Locale.ROOT);
    }

    public record ProfileView(String displayName, String email, String roleLabel, String initials,
                              List<ProfileDetail> details, String roleCode,
                              String mobileNumber, boolean hasAvatar) {
        public ProfileView(String displayName, String email, String roleLabel, String initials,
                           List<ProfileDetail> details, String roleCode) {
            this(displayName, email, roleLabel, initials, details, roleCode, null, false);
        }
    }
    public record ProfileDetail(String label, String value) {}
    public record AvatarPayload(byte[] data, String contentType) {}
}

package com.paarth.fmgc_supply_chain_tracker.controller;

import com.paarth.fmgc_supply_chain_tracker.config.SecurityConfig;
import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import com.paarth.fmgc_supply_chain_tracker.service.ProfileService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.io.IOException;
import java.util.Locale;
import java.util.Map;

@Controller
public class AccountController {
    private static final String PENDING_SIGNUP_ROLE = "pendingSignupRole";
    private final AccountService accounts;
    private final ProfileService profiles;
    private final AuthenticationManager authenticationManager;
    private final ObjectProvider<ClientRegistrationRepository> registrations;
    private final HttpSessionSecurityContextRepository securityContexts = new HttpSessionSecurityContextRepository();

    public AccountController(AccountService accounts, ProfileService profiles, AuthenticationManager authenticationManager,
                             ObjectProvider<ClientRegistrationRepository> registrations) {
        this.accounts = accounts;
        this.profiles = profiles;
        this.authenticationManager = authenticationManager;
        this.registrations = registrations;
    }

    @PostMapping("/register")
    public String register(@RequestParam String email, @RequestParam String password,
                           @RequestParam String role, @RequestParam String displayName,
                           @RequestParam(required = false) String farmerId,
                           @RequestParam(required = false) String plotAddress,
                           @RequestParam(required = false) String vehicleNumber,
                           @RequestParam(required = false) String contractorName,
                           @RequestParam(required = false) String millName,
                           @RequestParam(required = false) String millLicense,
                           HttpServletRequest request, HttpServletResponse response,
                           RedirectAttributes redirect) {
        try {
            AppUser created = accounts.register(email, password, role, displayName, farmerId, plotAddress,
                    vehicleNumber, contractorName, millName, millLicense);
            Authentication authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(created.getEmail(), password));
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);
            request.getSession(true);
            new ChangeSessionIdAuthenticationStrategy().onAuthentication(authentication, request, response);
            securityContexts.saveContext(context, request, response);
            return "redirect:/dashboard";
        } catch (AccountService.RegistrationException invalid) {
            keepEnteredValues(redirect, displayName, email, farmerId, plotAddress, vehicleNumber,
                    contractorName, millName, millLicense);
            redirect.addFlashAttribute("signupError", invalid.getMessage());
            redirect.addFlashAttribute(invalid.getField() + "Error", invalid.getMessage());
            redirect.addAttribute("role", validRole(role));
            return "redirect:/signup/details";
        } catch (IllegalArgumentException invalidRole) {
            keepEnteredValues(redirect, displayName, email, farmerId, plotAddress, vehicleNumber,
                    contractorName, millName, millLicense);
            redirect.addFlashAttribute("signupError", invalidRole.getMessage());
            redirect.addAttribute("role", validRole(role));
            return "redirect:/signup/details";
        }
    }

    @PostMapping("/signup/google")
    public String signupWithGoogle(@RequestParam String role, HttpServletRequest request,
                                   RedirectAttributes redirect) {
        String selectedRole = validRole(role);
        if (selectedRole == null) {
            redirect.addFlashAttribute("signupNotice", "Choose an account type before continuing.");
            return "redirect:/signup";
        }
        if (!SecurityConfig.isGoogleConfigured(registrations.getIfAvailable())) {
            redirect.addFlashAttribute("signupError", "Google sign-in is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.");
            redirect.addAttribute("role", selectedRole);
            return "redirect:/signup/details";
        }
        request.getSession(true).setAttribute(PENDING_SIGNUP_ROLE, selectedRole);
        return "redirect:/oauth2/authorization/google";
    }

    @PostMapping("/signup/complete")
    public String completeProfile(Authentication authentication,
                                  @RequestParam(required = false) String farmerId,
                                  @RequestParam(required = false) String plotAddress,
                                  @RequestParam(required = false) String vehicleNumber,
                                  @RequestParam(required = false) String contractorName,
                                  @RequestParam(required = false) String millName,
                                  @RequestParam(required = false) String millLicense,
                                  RedirectAttributes redirect) {
        try {
            profiles.completeProfile(authentication, farmerId, plotAddress, vehicleNumber,
                    contractorName, millName, millLicense);
            return "redirect:/dashboard";
        } catch (IllegalArgumentException invalid) {
            redirect.addFlashAttribute("profileError", invalid.getMessage());
            return "redirect:/signup/complete";
        }
    }

    @PostMapping("/dashboard/profile/mobile")
    public String updateMobileNumber(Authentication authentication,
                                     @RequestParam(required = false) String mobileNumber,
                                     RedirectAttributes redirect) {
        try {
            profiles.updateMobileNumber(authentication, mobileNumber);
            redirect.addFlashAttribute("profileMessage", "Mobile number updated.");
        } catch (IllegalArgumentException invalid) {
            redirect.addFlashAttribute("mobileError", invalid.getMessage());
            if (mobileNumber != null) redirect.addFlashAttribute("mobileInput", mobileNumber);
        }
        return "redirect:/dashboard";
    }

    @GetMapping("/dashboard/profile/avatar")
    @ResponseBody
    public ResponseEntity<byte[]> getAvatar(Authentication authentication) {
        return profiles.getAvatar(authentication)
                .map(avatar -> ResponseEntity.ok()
                        .cacheControl(CacheControl.noStore())
                        .header("X-Content-Type-Options", "nosniff")
                        .contentType(MediaType.parseMediaType(avatar.contentType()))
                        .body(avatar.data()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/dashboard/profile/avatar")
    public Object uploadAvatar(Authentication authentication,
                               @RequestParam("avatar") MultipartFile avatar,
                               HttpServletRequest request,
                               RedirectAttributes redirect) {
        boolean wantsJson = wantsJson(request);
        try {
            profiles.updateAvatar(authentication, avatar.getBytes());
            if (wantsJson) {
                return ResponseEntity.ok(Map.of("ok", true));
            }
            redirect.addFlashAttribute("profileMessage", "Profile photo updated.");
        } catch (IllegalArgumentException | IOException invalid) {
            String message = invalid instanceof IOException ? "Could not read uploaded photo." : invalid.getMessage();
            if (wantsJson) {
                return ResponseEntity.badRequest().body(Map.of("message", message));
            }
            redirect.addFlashAttribute("avatarError", message);
        }
        return "redirect:/dashboard";
    }

    @PostMapping("/dashboard/profile/avatar/remove")
    public String removeAvatar(Authentication authentication, RedirectAttributes redirect) {
        profiles.removeAvatar(authentication);
        redirect.addFlashAttribute("profileMessage", "Profile photo removed.");
        return "redirect:/dashboard";
    }

    @PostMapping("/dashboard/profile/upi")
    public String updateUpiId(Authentication authentication,
                              @RequestParam(required = false) String upiId,
                              RedirectAttributes redirect) {
        try {
            profiles.updateUpiId(authentication, upiId);
            redirect.addFlashAttribute("profileMessage", "UPI ID updated.");
        } catch (IllegalArgumentException invalid) {
            redirect.addFlashAttribute("upiError", invalid.getMessage());
            if (upiId != null) redirect.addFlashAttribute("upiInput", upiId);
        }
        return "redirect:/dashboard";
    }

    @GetMapping("/dashboard/profile/upi-qr")
    @ResponseBody
    public ResponseEntity<byte[]> getUpiQr(Authentication authentication) {
        return profiles.getUpiQr(authentication)
                .map(qr -> ResponseEntity.ok()
                        .cacheControl(CacheControl.noStore())
                        .header("X-Content-Type-Options", "nosniff")
                        .contentType(MediaType.parseMediaType(qr.contentType()))
                        .body(qr.data()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/dashboard/profile/upi-qr")
    public Object uploadUpiQr(Authentication authentication,
                              @RequestParam("qrCode") MultipartFile qrCode,
                              HttpServletRequest request,
                              RedirectAttributes redirect) {
        boolean wantsJson = wantsJson(request);
        try {
            profiles.updateUpiQr(authentication, qrCode.getBytes());
            if (wantsJson) {
                return ResponseEntity.ok(Map.of("ok", true));
            }
            redirect.addFlashAttribute("profileMessage", "UPI QR code updated.");
        } catch (IllegalArgumentException | IOException invalid) {
            String message = invalid instanceof IOException ? "Could not read uploaded QR code image." : invalid.getMessage();
            if (wantsJson) {
                return ResponseEntity.badRequest().body(Map.of("message", message));
            }
            redirect.addFlashAttribute("upiQrError", message);
        }
        return "redirect:/dashboard";
    }

    @PostMapping("/dashboard/profile/upi-qr/remove")
    public String removeUpiQr(Authentication authentication, RedirectAttributes redirect) {
        try {
            profiles.removeUpiQr(authentication);
            redirect.addFlashAttribute("profileMessage", "UPI QR code removed.");
        } catch (IllegalArgumentException invalid) {
            redirect.addFlashAttribute("upiQrError", invalid.getMessage());
        }
        return "redirect:/dashboard";
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public Object handleOversizedUpload(HttpServletRequest request, RedirectAttributes redirect) {
        String message = "Uploaded image must be 2 MB or smaller.";
        if (wantsJson(request)) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(Map.of("message", message));
        }
        redirect.addFlashAttribute("avatarError", message);
        return "redirect:/dashboard";
    }

    private static boolean wantsJson(HttpServletRequest request) {
        String accept = request.getHeader(HttpHeaders.ACCEPT);
        return accept != null && accept.contains(MediaType.APPLICATION_JSON_VALUE);
    }

    private void keepEnteredValues(RedirectAttributes redirect, String displayName, String email,
                                   String farmerId, String plotAddress, String vehicleNumber,
                                   String contractorName, String millName, String millLicense) {
        addIfPresent(redirect, "signupName", displayName);
        addIfPresent(redirect, "signupEmail", email);
        addIfPresent(redirect, "farmerId", farmerId);
        addIfPresent(redirect, "plotAddress", plotAddress);
        addIfPresent(redirect, "vehicleNumber", vehicleNumber);
        addIfPresent(redirect, "contractorName", contractorName);
        addIfPresent(redirect, "millName", millName);
        addIfPresent(redirect, "millLicense", millLicense);
    }

    private void addIfPresent(RedirectAttributes redirect, String name, String value) {
        if (value != null) redirect.addFlashAttribute(name, value);
    }

    private String validRole(String role) {
        try { return AppUser.Role.valueOf(role == null ? "" : role.trim().toUpperCase(Locale.ROOT)).name(); }
        catch (IllegalArgumentException invalid) { return null; }
    }
}

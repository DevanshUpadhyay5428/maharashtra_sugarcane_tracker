package com.paarth.fmgc_supply_chain_tracker;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key="
})
class LightThemeContrastTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void publicPagesDeclareColorSchemeAndExplicitBaseContentText() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<meta name=\"color-scheme\" content=\"light dark\">")))
                .andExpect(content().string(containsString("public-page bg-base-200 text-base-content")))
                .andExpect(content().string(containsString("card bg-base-100 text-base-content")));

        mockMvc.perform(get("/analytics"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("data-page=\"analytics\" class=\"bg-base-200 text-base-content\"")))
                .andExpect(content().string(containsString("card bg-base-100 text-base-content")));

        mockMvc.perform(get("/login"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("card bg-base-100 text-base-content")));
    }

    @Test
    void appCssAndThemeScriptEnforceLightModeContrastAndOnlyLightScheme() throws Exception {
        mockMvc.perform(get("/css/app.css"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("color-scheme: only light;")))
                .andExpect(content().string(containsString("--color-base-100: #ffffff;")))
                .andExpect(content().string(containsString("--color-base-content: #143624;")))
                .andExpect(content().string(containsString("--color-warning: #8f4d00;")))
                .andExpect(content().string(containsString("--color-info: #025d8f;")))
                .andExpect(content().string(containsString("body.public-page")));

        mockMvc.perform(get("/js/theme.js"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("'only light'")))
                .andExpect(content().string(containsString("root.style.colorScheme")));
    }

    @Test
    void portalPagesRenderExplicitBaseContentClasses() throws Exception {
        mockMvc.perform(get("/alerts").with(user("farmer@example.test").roles("FARMER")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("data-page=\"alerts\" class=\"bg-base-200 text-base-content\"")));

        mockMvc.perform(get("/portal/mill").with(user("mill@example.test").roles("MILL")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("data-page=\"mill\" class=\"bg-base-200 text-base-content\"")));
    }
}

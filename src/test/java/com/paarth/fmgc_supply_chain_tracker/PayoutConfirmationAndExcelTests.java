package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.entity.AppUser;
import com.paarth.fmgc_supply_chain_tracker.entity.SugarMill;
import com.paarth.fmgc_supply_chain_tracker.repository.AppUserRepository;
import com.paarth.fmgc_supply_chain_tracker.repository.SugarMillRepository;
import com.paarth.fmgc_supply_chain_tracker.service.AccountService;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayInputStream;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.demo-data=false",
        "openweather.api-key=",
        "openrouteservice.api-key=",
        "app.mill.payout-excel-path=${java.io.tmpdir}/mahacane-test-payouts.xlsx"
})
@Transactional
class PayoutConfirmationAndExcelTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AccountService accounts;

    @Autowired
    private AppUserRepository users;

    @Autowired
    private SugarMillRepository mills;

    @Autowired
    private ObjectMapper mapper;

    @Test
    void millConfirmationSavesDbExportsExcelAndShowsInFarmerPayouts() throws Exception {
        String farmerId = "F-TEST-" + UUID.randomUUID().toString().substring(0, 6);
        String farmerEmail = "farmer-" + UUID.randomUUID() + "@example.test";
        String millEmail = "mill-" + UUID.randomUUID() + "@example.test";

        accounts.register(farmerEmail, "secure-password-123", "FARMER", "Test Farmer",
                farmerId, "Karveer plot, Kolhapur", null, null, null, null);
        accounts.register(millEmail, "secure-password-123", "MILL", "Test Mill Operator",
                null, null, null, null, "Datta Mill", "MH-LIC-999");

        SugarMill mill = mills.findAll().stream().findFirst().orElseThrow();
        AppUser millUser = users.findByEmailIgnoreCase(millEmail).orElseThrow();
        millUser.setMillId(mill.getId());
        users.save(millUser);

        String payload = """
                {
                  "farmerId": "%s",
                  "farmerName": "Test Farmer",
                  "caneVariety": "Co 86032",
                  "grossWeightMt": 57.5,
                  "tareWeightMt": 9.5,
                  "trashDeductionPct": 2.5,
                  "polPct": 14.35,
                  "brixPct": 20.80,
                  "reducingSugarsPct": 0.36,
                  "dextranPpm": 135
                }
                """.formatted(farmerId);

        MvcResult savedResult = mockMvc.perform(post("/api/mill/weighbridge")
                        .with(user(millEmail).roles("MILL"))
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payoutConfirmed").value(true))
                .andExpect(jsonPath("$.farmerId").value(farmerId))
                .andExpect(jsonPath("$.confirmedAt").isNotEmpty())
                .andExpect(jsonPath("$.totalPayableInr").isNumber())
                .andReturn();

        JsonNode savedJson = mapper.readTree(savedResult.getResponse().getContentAsString());
        String batchId = savedJson.get("batchId").asText();
        double totalPayable = savedJson.get("totalPayableInr").asDouble();
        double netPayableMt = savedJson.get("netPayableMt").asDouble();
        assertTrue(totalPayable > 0);
        assertTrue(netPayableMt > 0);

        MvcResult excelResult = mockMvc.perform(get("/api/mill/weighbridge/export.xlsx")
                        .with(user(millEmail).roles("MILL")))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.containsString("mill-payouts.xlsx")))
                .andReturn();

        byte[] xlsxBytes = excelResult.getResponse().getContentAsByteArray();
        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(xlsxBytes))) {
            Sheet sheet = wb.getSheet("Confirmed Payouts");
            assertNotNull(sheet);
            Row row = sheet.getRow(1);
            assertNotNull(row);
            assertEquals(batchId, row.getCell(0).getStringCellValue());
            assertEquals(farmerId, row.getCell(5).getStringCellValue());
            assertEquals(netPayableMt, row.getCell(11).getNumericCellValue(), 0.01);
            assertEquals(totalPayable, row.getCell(16).getNumericCellValue(), 0.01);
        }

        mockMvc.perform(get("/api/farmer/payouts")
                        .with(user(farmerEmail).roles("FARMER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].batchId").value(batchId))
                .andExpect(jsonPath("$[0].farmerId").value(farmerId))
                .andExpect(jsonPath("$[0].netPayableMt").value(netPayableMt))
                .andExpect(jsonPath("$[0].totalPayableInr").value(totalPayable))
                .andExpect(jsonPath("$[0].payoutConfirmed").value(true));

        mockMvc.perform(get("/api/mill/weighbridge/export.xlsx")
                        .with(user(farmerEmail).roles("FARMER")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/farmer/payouts")
                        .with(user(millEmail).roles("MILL")))
                .andExpect(status().isForbidden());
    }
}

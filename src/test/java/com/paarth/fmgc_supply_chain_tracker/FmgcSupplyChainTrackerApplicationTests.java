package com.paarth.fmgc_supply_chain_tracker;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import com.paarth.fmgc_supply_chain_tracker.service.MillProductionService;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "app.demo-data=false")
class FmgcSupplyChainTrackerApplicationTests {

	@Autowired
	MillProductionService production;


	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void millLedgerUpsertsPerYearAndIsScopedToTheMillAccount() {
		production.saveForMill("mill-a@example.test", 2040, 100, 20, 3, 40, 5);
		production.saveForMill("mill-a@example.test", 2040, 200, 25, 4, 50, 6);
		production.saveForMill("mill-b@example.test", 2040, 300, 30, 5, 60, 7);

		assertEquals(1, production.findForMill("mill-a@example.test").size());
		assertEquals(200, production.findForMill("mill-a@example.test").getFirst().getCaneCrushedMt());
		assertEquals(1, production.findForMill("mill-b@example.test").size());
	}

}


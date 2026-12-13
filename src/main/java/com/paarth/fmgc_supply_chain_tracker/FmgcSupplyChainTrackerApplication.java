package com.paarth.fmgc_supply_chain_tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FmgcSupplyChainTrackerApplication {

	public static void main(String[] args) {
		SpringApplication.run(
				FmgcSupplyChainTrackerApplication.class,
				args);
	}
}

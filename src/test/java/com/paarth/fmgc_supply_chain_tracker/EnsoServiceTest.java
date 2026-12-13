package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.EnsoService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.hamcrest.Matchers.containsString;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class EnsoServiceTest {
    @Test
    void upstreamFailureReturnsStaleEmptySnapshotInsteadOfThrowing() {
        RestClient.Builder builder=RestClient.builder();
        MockRestServiceServer server=MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(containsString("RONI.ascii.txt"))).andRespond(withServerError());
        var repository=org.mockito.Mockito.mock(com.paarth.fmgc_supply_chain_tracker.repository.EnsoSnapshotRepository.class);
        org.mockito.Mockito.when(repository.findById(1L)).thenReturn(java.util.Optional.empty());
        EnsoService service=new EnsoService(repository,new ObjectMapper(),builder);
        var result=service.snapshot();
        org.junit.jupiter.api.Assertions.assertTrue(result.stale());
        org.junit.jupiter.api.Assertions.assertNull(result.latest());
        server.verify();
    }

    @Test
    void staleDbSnapshotRefreshesFromLiveNoaaOnSnapshotCall() throws IOException {
        String sample;
        try (var stream = getClass().getResourceAsStream("/roni-sample.ascii.txt")) {
            sample = new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        }
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(containsString("RONI.ascii.txt")))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess(sample, org.springframework.http.MediaType.TEXT_PLAIN));
        server.expect(requestTo(containsString("ensodisc.txt")))
                .andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess("Issued: Dec 2026\nSynopsis: Neutral conditions.\n\nEnd", org.springframework.http.MediaType.TEXT_PLAIN));

        ObjectMapper mapper = new ObjectMapper();
        var cached = new EnsoService.EnsoResponse("RONI", new EnsoService.Latest("DJF", 2020, 0.1, "Neutral", "Neutral"),
                List.of(), null, null, EnsoService.RONI_URL, "2020-01-01T00:00:00Z", false);
        var repository = org.mockito.Mockito.mock(com.paarth.fmgc_supply_chain_tracker.repository.EnsoSnapshotRepository.class);
        org.mockito.Mockito.when(repository.findById(1L)).thenReturn(java.util.Optional.of(
                new com.paarth.fmgc_supply_chain_tracker.entity.EnsoSnapshot(mapper.writeValueAsString(cached), "2020-01-01T00:00:00Z")));

        EnsoService service = new EnsoService(repository, mapper, builder);
        var result = service.snapshot();

        org.junit.jupiter.api.Assertions.assertFalse(result.stale());
        assertEquals(5, result.history().size());
        server.verify();
    }

    @Test
    void parsesWhitespaceRowsAndClassifiesRoniPhases() throws IOException {
        String sample;
        try (var stream = getClass().getResourceAsStream("/roni-sample.ascii.txt")) {
            sample = new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        }

        List<EnsoService.Observation> rows = EnsoService.parseRoni(sample);

        assertEquals(5, rows.size());
        assertEquals("Neutral", rows.getFirst().phase());
        assertEquals("Weak", rows.get(1).strength());
        assertEquals("Moderate", rows.get(2).strength());
        assertEquals("La Niña", rows.get(3).phase());
        assertEquals("Very Strong", rows.getLast().strength());
        assertThrows(IllegalArgumentException.class, () -> EnsoService.parseRoni("SEAS YR ANOM\ninvalid"));
    }
}

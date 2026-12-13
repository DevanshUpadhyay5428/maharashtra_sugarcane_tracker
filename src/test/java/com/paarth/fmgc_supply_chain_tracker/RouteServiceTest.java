package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.RouteService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.http.HttpMethod.POST;
import static org.hamcrest.Matchers.containsString;

class RouteServiceTest {
    @Test
    void fetchesOpenRouteServiceAgainInsteadOfReturningCachedData() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).ignoreExpectOrder(true).build();
        server.expect(org.springframework.test.web.client.ExpectedCount.twice(),
                        requestTo(containsString("/v2/directions/driving-hgv/geojson")))
                .andExpect(method(POST))
                .andExpect(header("Authorization", "test-key"))
                .andRespond(withSuccess("""
                        {"features":[{"geometry":{"type":"LineString","coordinates":[[74.24,16.69],[74.60,16.73]]},"properties":{"summary":{"distance":10000,"duration":600}}}]}
                        """, org.springframework.http.MediaType.APPLICATION_JSON));
        var service = new RouteService(builder, "test-key");

        service.getRoute(16.6912, 74.2448, 16.7325, 74.6042);
        var refreshed = service.getRoute(16.6912, 74.2448, 16.7325, 74.6042);

        assertEquals("ors", refreshed.source());
        assertTrue(!refreshed.cached());
        server.verify();
    }

    @Test
    void missingKeyReturnsUnavailableRouteWithoutNetwork() {
        var result = new RouteService(RestClient.builder(), "").getRoute(16.6912, 74.2448, 16.7325, 74.6042);
        assertEquals("unavailable", result.source());
        assertTrue(result.stale());
        assertEquals(0, result.distanceKm());
        assertTrue(result.geometry().coordinates().isEmpty());
    }

    @Test
    void usesHaversineEstimateWhenOpenRouteServiceFails() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo(containsString("/v2/directions/driving-hgv/geojson")))
                .andExpect(method(POST)).andExpect(header("Authorization", "test-key"))
                .andRespond(withServerError());

        var result = new RouteService(builder, "test-key").getRoute(16.6912, 74.2448, 16.7325, 74.6042);

        assertEquals("estimate", result.source());
        assertTrue(result.distanceKm() > 0);
        assertEquals(2, result.geometry().coordinates().size());
        assertEquals("LineString", result.geometry().type());
        server.verify();
    }
}

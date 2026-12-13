package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.service.WeatherService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.test.web.client.ExpectedCount;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.http.HttpMethod.GET;
import static org.hamcrest.Matchers.containsString;

class WeatherServiceTest {
    @Test
    void fetchesOpenWeatherAgainInsteadOfReturningCachedData() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).ignoreExpectOrder(true).build();
        server.expect(ExpectedCount.twice(), requestTo(containsString("/data/2.5/weather")))
                .andRespond(withSuccess("""
                        {"main":{"temp":28.4,"humidity":67},"wind":{"speed":4},"weather":[{"id":801,"description":"scattered clouds"}]}
                        """, MediaType.APPLICATION_JSON));
        server.expect(ExpectedCount.twice(), requestTo(containsString("/data/2.5/forecast")))
                .andRespond(withSuccess("""
                        {"list":[{"dt":1796083200,"main":{"temp":25,"temp_min":21,"temp_max":28},"weather":[{"id":800}]}]}
                        """, MediaType.APPLICATION_JSON));
        var service = new WeatherService(builder, "test-key");

        service.getWeather(16.7, 74.2);
        var refreshed = service.getWeather(16.7, 74.2);

        assertEquals(false, refreshed.cached());
        assertEquals(false, refreshed.stale());
        server.verify();
    }

    @Test
    void aggregatesThreeHourSlotsIntoFourLocalDays() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).ignoreExpectOrder(true).build();
        server.expect(requestTo(containsString("/data/2.5/weather"))).andExpect(method(GET))
                .andExpect(queryParam("appid", "test-key"))
                .andRespond(withSuccess("""
                        {"main":{"temp":28.4,"humidity":67},"wind":{"speed":4},"weather":[{"id":801,"description":"scattered clouds"}]}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo(containsString("/data/2.5/forecast"))).andExpect(method(GET))
                .andExpect(queryParam("appid", "test-key"))
                .andRespond(withSuccess("""
                        {"list":[
                          {"dt":1796083200,"main":{"temp":25,"temp_min":21,"temp_max":28},"rain":{"3h":2},"pop":0.2,"weather":[{"id":500}]},
                          {"dt":1796094000,"main":{"temp":26,"temp_min":22,"temp_max":29},"rain":{"3h":4},"pop":0.8,"weather":[{"id":501}]},
                          {"dt":1796169600,"main":{"temp":24,"temp_min":20,"temp_max":27},"rain":{"3h":0.5},"pop":0.4,"weather":[{"id":801}]},
                          {"dt":1796256000,"main":{"temp":24,"temp_min":19,"temp_max":28},"pop":0.1,"weather":[{"id":800}]},
                          {"dt":1796342400,"main":{"temp":23,"temp_min":18,"temp_max":27},"pop":0.1,"weather":[{"id":800}]},
                          {"dt":1796428800,"main":{"temp":22,"temp_min":18,"temp_max":26},"pop":0.1,"weather":[{"id":800}]}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        var result = new WeatherService(builder, "test-key").getWeather(16.7, 74.2);

        assertEquals(14.4, result.windKmh());
        assertEquals(80, result.rainProbPct());
        assertEquals(4, result.forecast().size());
        assertEquals(6.0, result.forecast().getFirst().rainMm());
        assertEquals("Damp Headlands", result.soilStatus());
        assertEquals("Damp Headlands", result.forecast().getFirst().fieldState());
        server.verify();
    }

    @Test
    void missingKeyReturnsUnavailableWeatherWithoutNetwork() {
        var result = new WeatherService(RestClient.builder(), "").getWeather(16.7, 74.2);
        assertEquals("unavailable", result.source());
        assertEquals("Weather unavailable", result.condition());
        org.junit.jupiter.api.Assertions.assertTrue(result.advisory().contains("OPENWEATHER_API_KEY"));
        org.junit.jupiter.api.Assertions.assertTrue(result.stale());
        assertEquals(false, result.cached());
        assertEquals(0, result.next24hRainMm());
    }

    @Test
    void weatherProviderUnauthorizedFallsBackCleanly() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).ignoreExpectOrder(true).build();
        server.expect(requestTo(containsString("/data/2.5/weather"))).andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withUnauthorizedRequest());
        server.expect(requestTo(containsString("/data/2.5/forecast"))).andRespond(org.springframework.test.web.client.response.MockRestResponseCreators.withUnauthorizedRequest());
        var result = new WeatherService(builder, "invalid-test-key").getWeather(16.7, 74.2);
        assertEquals("Weather unavailable", result.condition());
        org.junit.jupiter.api.Assertions.assertTrue(result.stale());
        server.verify();
    }
}

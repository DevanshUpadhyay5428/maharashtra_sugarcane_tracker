package com.paarth.fmgc_supply_chain_tracker;

import com.paarth.fmgc_supply_chain_tracker.controller.ApiErrorHandler;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ApiErrorHandlerTest {
    @Test void eventStreamDisconnectDoesNotTryToWriteJsonIntoSseResponse() {
        var request = new MockHttpServletRequest();
        request.setRequestURI("/api/events");
        var response = new ApiErrorHandler().unexpected(new IllegalStateException("client disconnected"), request);
        assertEquals(204, response.getStatusCode().value());
    }
}

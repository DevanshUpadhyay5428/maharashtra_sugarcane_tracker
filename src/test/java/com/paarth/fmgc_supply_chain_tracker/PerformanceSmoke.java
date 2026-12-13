package com.paarth.fmgc_supply_chain_tracker;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties={"spring.datasource.url=jdbc:sqlite::memory:","spring.jpa.hibernate.ddl-auto=create-drop"})
@ActiveProfiles("demo")
class PerformanceSmoke {
    private static final String PASSWORD="perf-smoke-only-not-a-real-account-secret";
    @DynamicPropertySource static void demoCredentials(DynamicPropertyRegistry r){r.add("app.demo.farmer-password",()->PASSWORD);r.add("app.demo.logistics-password",()->PASSWORD);r.add("app.demo.mill-password",()->PASSWORD);r.add("openweather.api-key",()->"");r.add("openrouteservice.api-key",()->"");}
    @LocalServerPort int port;

    @Test void localhostSmokeBenchmarkWritesMeasuredPercentiles() throws Exception {
        CookieManager cookies=new CookieManager(null,CookiePolicy.ACCEPT_ALL);
        HttpClient client=HttpClient.newBuilder().cookieHandler(cookies).followRedirects(HttpClient.Redirect.NORMAL).build();
        String base="http://localhost:"+port;
        HttpResponse<String> login=client.send(HttpRequest.newBuilder(URI.create(base+"/login")).GET().build(),HttpResponse.BodyHandlers.ofString());
        Matcher token=Pattern.compile("name=\"_csrf\"\\s+value=\"([^\"]+)\"").matcher(login.body());
        assertTrue(token.find(),"Login form must expose CSRF token for perf session");
        String form="email="+encode("demo-farmer@invalid.local")+"&password="+encode(PASSWORD)+"&_csrf="+encode(token.group(1));
        client.send(HttpRequest.newBuilder(URI.create(base+"/login")).header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(form)).build(),HttpResponse.BodyHandlers.ofString());
        assertFalse(cookies.getCookieStore().getCookies().isEmpty(),"Form login must establish a session");
        List<String> endpoints=List.of("/api/me","/api/trips","/api/alerts","/api/plots","/api/season-parameters/current","/api/pricing-policy/current","/api/enso","/api/analytics/historical");
        List<String> rows=new ArrayList<>();int failures=0;
        for(String endpoint:endpoints){List<Long> times=new ArrayList<>();for(int i=0;i<20;i++)get(client,base+endpoint);for(int i=0;i<200;i++){long start=System.nanoTime();HttpResponse<String> response=get(client,base+endpoint);times.add(System.nanoTime()-start);if(response.statusCode()<200||response.statusCode()>=300)failures++;}times.sort(Comparator.naturalOrder());rows.add("| `"+endpoint+"` | "+String.format("%.2f",ms(times.get(99)))+" | "+String.format("%.2f",ms(times.get(189)))+" | "+String.format("%.2f",ms(times.get(198)))+" | measured |\n");}
        String machine=System.getProperty("os.name")+" "+System.getProperty("os.version")+" / "+System.getProperty("os.arch")+", Java "+System.getProperty("java.version")+", "+Runtime.getRuntime().availableProcessors()+" reported processors";
        String report="# Performance smoke results\n\nRun: "+Instant.now()+"\n\nEnvironment: localhost, embedded server, SQLite in-memory database, single machine ("+machine+"). This is a smoke measurement, not a production capacity claim.\n\nTotal HTTP errors: "+failures+"\n\n| Endpoint | p50 ms | p95 ms | p99 ms | HTTP status |\n|---|---:|---:|---:|---|\n"+String.join("",rows);
        Files.writeString(Path.of("docs/PERF_RESULTS.md"),report,StandardCharsets.UTF_8);
        assertEquals(0,failures,"All measured endpoints should return 2xx");
    }
    private static HttpResponse<String> get(HttpClient client,String url)throws Exception{return client.send(HttpRequest.newBuilder(URI.create(url)).GET().build(),HttpResponse.BodyHandlers.ofString());}
    private static String encode(String value){return URLEncoder.encode(value,StandardCharsets.UTF_8);}
    private static double ms(long nanos){return nanos/1_000_000.0;}
}

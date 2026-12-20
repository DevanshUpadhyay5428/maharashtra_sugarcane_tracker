# Built application architecture

```mermaid
flowchart LR
  Browser[Thymeleaf pages + plain JavaScript] --> Sec[Spring Security 6 / form login / Google OAuth2]
  Sec --> API[Spring MVC REST APIs + SSE]
  API --> JPA[Spring Data JPA]
  JPA --> PostgreSQL[(PostgreSQL)]
  Schedule[Daily NOAA CPC ENSO ingestion] --> API
  Weather[OpenWeather] <--> API
  ORS[OpenRouteService] <--> API
  Browser --> Leaflet[Leaflet + OpenStreetMap tiles]
  Browser --> Charts[Chart.js analytics]
  API --> Schedule
```

The root `index.html` is a separate offline prototype entry point; it is not the Spring authenticated application. The Spring app is served from Thymeleaf templates and `src/main/resources/static`. The backend retains a linked-list corridor demo alongside persisted trip workflows.

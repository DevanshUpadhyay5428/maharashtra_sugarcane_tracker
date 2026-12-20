FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /build
COPY pom.xml mvnw ./
COPY .mvn .mvn
RUN chmod +x mvnw
COPY src src
RUN ./mvnw -B -DskipTests package

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* && useradd --system --uid 10001 --create-home app && mkdir -p /data && chown app:app /data
COPY --from=build /build/target/*.jar /app/app.jar
USER 10001
EXPOSE 8080
# PostgreSQL connection settings are supplied through the active profile and
# DB_URL, DB_USERNAME, and DB_PASSWORD environment variables.
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 CMD curl -fsS http://localhost:8080/api/info || exit 1
